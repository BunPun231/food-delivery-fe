import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, SafeAreaView, Dimensions, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/useAuthStore';
import { useCartStore } from '../../store/useCartStore';
import { Colors } from '../../constants/theme';
import { IconSymbol } from '../../components/ui/icon-symbol';
import { restaurantService, RestaurantSummary, Banner, Category } from '../../services/restaurantService';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  
  // Use Light Theme colors
  const colors = Colors.light;

  // Zustand State
  const selectedAddress = useAuthStore((state) => state.selectedAddress);
  const token = useAuthStore((state) => state.token);
  const cartItemCount = useCartStore((state) => state.getItemCount());

  // Service States
  const [banners, setBanners] = useState<Banner[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [restaurants, setRestaurants] = useState<RestaurantSummary[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch data asynchronously from service
  useEffect(() => {
    console.log('[HomeScreen] useEffect mounted');
    
    // Force stop loading after 3 seconds no matter what
    const fallbackTimer = setTimeout(() => {
      console.log('[HomeScreen] FALLBACK TIMER triggered! Forcing setLoading(false)');
      setLoading(false);
    }, 3000);

    const fetchData = async () => {
      try {
        console.log('[HomeScreen] fetchData started');
        setLoading(true);
        const [bannerData, categoryData, restaurantData] = await Promise.all([
          restaurantService.getBannerCarousel(),
          restaurantService.getCategories(),
          restaurantService.getRecommendedRestaurants(0, 10, token ?? undefined),
        ]);
        console.log('[HomeScreen] fetchData Promise.all resolved', {
          bannersCount: bannerData?.length,
          categoriesCount: categoryData?.length,
          restaurantsCount: restaurantData?.length
        });
        setBanners(bannerData);
        setCategories(categoryData);
        setRestaurants(restaurantData);
      } catch (error) {
        console.error('[HomeScreen] Lỗi khi tải dữ liệu trang chủ:', error);
      } finally {
        console.log('[HomeScreen] fetchData finally reached, setting loading=false');
        setLoading(false);
        clearTimeout(fallbackTimer);
      }
    };
    fetchData();

    return () => clearTimeout(fallbackTimer);
  }, []);


  if (loading) {
    return (
      <SafeAreaView style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Đang tải món ngon cho bạn...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* HEADER SECTION */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.headerTop}>
          <Pressable style={styles.locationContainer} onPress={() => router.push('/modal' as any)}>
            <IconSymbol name="location.fill" size={20} color={colors.primary} />
            <View style={styles.locationTextContainer}>
              <Text style={[styles.deliverTo, { color: colors.textSecondary }]}>Giao đến</Text>
              <Text style={[styles.locationLabel, { color: colors.text }]} numberOfLines={1}>
                {selectedAddress ? `${selectedAddress.label} (${selectedAddress.addressLine})` : 'Chọn địa chỉ giao hàng...'}
              </Text>
            </View>
            <IconSymbol name="chevron.right" size={16} color={colors.icon} />
          </Pressable>

          <Pressable 
            style={[styles.cartButton, { backgroundColor: '#F1F5F9' }]}
            onPress={() => router.push('/(cart)/cart' as any)}
          >
            <IconSymbol name="cart.fill" size={20} color={colors.primary} />
            {cartItemCount > 0 && (
              <View style={[styles.cartBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.cartBadgeText}>{cartItemCount}</Text>
              </View>
            )}
          </Pressable>
        </View>

        <Pressable 
          style={[styles.searchBar, { backgroundColor: '#F1F5F9' }]}
          onPress={() => router.push('/search' as any)}
        >
          <IconSymbol name="magnifyingglass" size={18} color={colors.icon} />
          <Text style={[styles.searchPlaceholder, { color: colors.textSecondary }]}>Thèm món gì hôm nay thế?</Text>
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* PROMO BANNER CAROUSEL - FULL IMAGE BACKGROUND WITH OVERLAY TEXT */}
        <ScrollView 
          horizontal 
          pagingEnabled 
          showsHorizontalScrollIndicator={false} 
          style={styles.bannerContainer}
          contentContainerStyle={{ paddingRight: 32 }}
        >
          {banners.map((banner) => (
            <View key={banner.id} style={styles.bannerCard}>
              <Image source={{ uri: banner.image_url }} style={styles.bannerImage} resizeMode="cover" />
              <View style={styles.bannerOverlay} />
              
              <View style={styles.bannerInfo}>
                <Text style={styles.bannerTitle} numberOfLines={2}>{banner.title}</Text>
                <Text style={styles.bannerDesc} numberOfLines={1}>{banner.desc}</Text>
              </View>
              
              <View style={[styles.bannerDiscountBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.discountText}>PROMO</Text>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* CATEGORIES GRID - 4 COLUMNS WITH MODERN VECTOR ICONS */}
        <View style={styles.categoriesContainer}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Danh mục món ăn</Text>
          <View style={styles.categoriesGrid}>
            {categories.map((cat) => (
              <Pressable 
                key={cat.id} 
                style={styles.categoryItem}
                onPress={() => router.push({ pathname: '/search', params: { q: cat.name } } as any)}
              >
                <View style={[styles.categoryIconCircle, { backgroundColor: cat.bg_color }]}>
                  <IconSymbol name={cat.icon as any} size={24} color={colors.primary} />
                </View>
                <Text style={[styles.categoryName, { color: colors.text }]} numberOfLines={1}>{cat.name}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* PROMOTION CAMPAIGN (Ưu đãi ngon nhất hôm nay) */}
        <View style={styles.promoCampaignContainer}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Ưu đãi ngon nhất hôm nay</Text>
            <Pressable onPress={() => router.push('/search' as any)}>
              <Text style={[styles.seeAllText, { color: colors.primary }]}>Xem tất cả</Text>
            </Pressable>
          </View>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalRestaurants} contentContainerStyle={{ paddingRight: 32 }}>
            {restaurants.map((res) => (
              <Pressable
                key={res.id}
                style={[styles.horizontalCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => router.push({ pathname: '/(restaurant)/[id]', params: { id: res.id } } as any)}
              >
                <View style={styles.cardImageContainer}>
                  <Image source={{ uri: res.image_url }} style={styles.restaurantImageStyle} resizeMode="cover" />
                  {res.promo_text && (
                    <View style={[styles.promoBadge, { backgroundColor: colors.primary }]}>
                      <Text style={styles.promoBadgeText}>{res.promo_text}</Text>
                    </View>
                  )}
                </View>
                <View style={styles.horizontalCardInfo}>
                  <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>{res.name}</Text>
                  <View style={styles.metaRow}>
                    <IconSymbol name="star.fill" size={13} color={colors.secondary} />
                    <Text style={[styles.cardMetaText, { color: colors.text, fontWeight: '700' }]}>{res.avg_rating}</Text>
                    <Text style={[styles.cardMetaText, { color: colors.textSecondary }]}>• {res.delivery_time_mins} phút • {res.distance_km} km</Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* NEARBY RESTAURANTS (Nhà hàng gần đây) */}
        <View style={styles.nearbyContainer}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Nhà hàng gần đây</Text>
          {restaurants.map((res) => (
            <Pressable
              key={res.id}
              style={[styles.verticalCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push({ pathname: '/(restaurant)/[id]', params: { id: res.id } } as any)}
            >
              <Image source={{ uri: res.image_url }} style={styles.verticalCardImage} resizeMode="cover" />
              <View style={styles.verticalCardInfo}>
                <View style={styles.verticalTitleRow}>
                  <Text style={[styles.verticalTitle, { color: colors.text }]} numberOfLines={1}>{res.name}</Text>
                  {res.promo_text && (
                    <View style={[styles.promoBadgeSmall, { backgroundColor: colors.primary }]}>
                      <Text style={styles.promoBadgeSmallText}>{res.promo_text}</Text>
                    </View>
                  )}
                </View>
                
                <Text style={[styles.tagRow, { color: colors.textSecondary }]} numberOfLines={1}>
                  {res.cuisine_types.join(' • ')}
                </Text>

                <View style={styles.verticalMetaRow}>
                  <IconSymbol name="star.fill" size={14} color={colors.secondary} />
                  <Text style={[styles.verticalMetaText, { color: colors.text, fontWeight: '700' }]}>{res.avg_rating}</Text>
                  <Text style={[styles.verticalMetaText, { color: colors.textSecondary }]}>• {res.delivery_time_mins} phút • {res.distance_km} km</Text>
                  <Text style={[styles.verticalMetaText, { color: colors.textSecondary }]}>• Ship {(res.delivery_fee ?? 0).toLocaleString()}đ</Text>
                </View>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '500',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  locationContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  locationTextContainer: {
    flex: 1,
    marginHorizontal: 8,
  },
  deliverTo: {
    fontSize: 10,
    textTransform: 'uppercase',
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  locationLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  cartButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  searchPlaceholder: {
    marginLeft: 8,
    fontSize: 14,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  bannerContainer: {
    marginVertical: 16,
    paddingLeft: 16,
  },
  bannerCard: {
    width: width - 48,
    height: 140,
    borderRadius: 16,
    marginRight: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  bannerImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  bannerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.35)', // Soft dark overlay for text readability
  },
  bannerInfo: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 80,
    zIndex: 2,
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
    lineHeight: 22,
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  bannerDesc: {
    color: '#FFFFFF',
    fontSize: 12,
    opacity: 0.95,
  },
  bannerDiscountBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    zIndex: 2,
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  categoriesContainer: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    letterSpacing: -0.2,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryItem: {
    width: (width - 32) / 4 - 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  categoryIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  categoryEmoji: {
    fontSize: 26,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  promoCampaignContainer: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  horizontalRestaurants: {
    paddingLeft: 16,
  },
  horizontalCard: {
    width: 240,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 12,
    overflow: 'hidden',
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardImageContainer: {
    height: 120,
    backgroundColor: '#F1F5F9',
    position: 'relative',
  },
  restaurantImageStyle: {
    width: '100%',
    height: '100%',
  },
  promoBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  promoBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  horizontalCardInfo: {
    padding: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardMetaText: {
    fontSize: 12,
    marginLeft: 4,
  },
  nearbyContainer: {
    paddingHorizontal: 16,
  },
  verticalCard: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 14,
    alignItems: 'center',
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  verticalCardImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 12,
    backgroundColor: '#F1F5F9',
  },
  verticalCardInfo: {
    flex: 1,
  },
  verticalTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  verticalTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 8,
  },
  promoBadgeSmall: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
  },
  promoBadgeSmallText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  tagRow: {
    fontSize: 12,
    marginBottom: 6,
  },
  verticalMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  verticalMetaText: {
    fontSize: 11,
    marginLeft: 3,
  },
});
