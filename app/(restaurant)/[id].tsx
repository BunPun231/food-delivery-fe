import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, SafeAreaView, Modal, ActivityIndicator, Image } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useCartStore } from '../../store/useCartStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Colors } from '../../constants/theme';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { IconSymbol } from '../../components/ui/icon-symbol';
import { CustomAlert } from '../../components/ui/custom-alert';
import { restaurantService, RestaurantSummary } from '../../services/restaurantService';

interface MenuItem {
  id: string;
  name: string;
  desc: string;
  price: number;
  imageUrl: string;
}

export default function RestaurantDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  // Zustand State
  const addItem = useCartStore((state) => state.addItem);
  const cartItems = useCartStore((state) => state.cartItems);
  const cartRestaurantId = useCartStore((state) => state.restaurantId);
  const cartTotal = useCartStore((state) => state.getTotalPrice());
  const cartCount = useCartStore((state) => state.getItemCount());
  const clearCart = useCartStore((state) => state.clearCart);
  const token = useAuthStore((state) => state.token);

  const [restaurant, setRestaurant] = useState<RestaurantSummary | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Bottom Sheet Customization States
  const [selectedCategoryIndex, setSelectedCategoryIndex] = useState(0);
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isFavorited, setIsFavorited] = useState(false);

  // Alert dialog states
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm: () => void;
    onCancel?: () => void;
  }>({
    title: '',
    message: '',
    onConfirm: () => {},
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const restData = await restaurantService.getRestaurantById(id as string, token ?? undefined);
      if (restData) {
        setRestaurant(restData);
        // fetch menu
        const menuData = await restaurantService.getMenu(id as string, token ?? undefined);
        if (menuData && menuData.categories) {
          // map backend menu to frontend interface
          const mappedCategories = menuData.categories.map((c: any) => ({
            name: c.name,
            items: c.items.map((i: any) => ({
              id: i.id,
              name: i.name,
              desc: i.description || '',
              price: i.price,
              imageUrl: i.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
            }))
          }));
          setCategories(mappedCategories);
        }
      }
      setLoading(false);
    };
    fetchData();
  }, [id]);

  // Handle click on item
  const handleItemPress = (item: MenuItem) => {
    setCustomizingItem(item);
    setQuantity(1);
  };

  // Submit adding to Cart
  const handleAddToCart = () => {
    if (!customizingItem || !restaurant) return;

    const result = addItem(restaurant.id, restaurant.name, {
      itemId: customizingItem.id,
      name: customizingItem.name,
      price: customizingItem.price,
      imageUrl: customizingItem.imageUrl,
      quantity,
      options: [], // Options not supported by backend currently
    });

    if (result.restaurantMismatch) {
      setAlertConfig({
        title: 'Xóa giỏ hàng?',
        message: 'Bạn đang chọn món ăn tại nhà hàng mới. Có muốn xóa giỏ hàng tại nhà hàng cũ để bắt đầu đặt tại đây không?',
        confirmText: 'Đồng ý',
        cancelText: 'Hủy',
        onConfirm: () => {
          clearCart();
          addItem(restaurant.id, restaurant.name, {
            itemId: customizingItem.id,
            name: customizingItem.name,
            price: customizingItem.price,
            imageUrl: customizingItem.imageUrl,
            quantity,
            options: [],
          });
          setAlertVisible(false);
          setCustomizingItem(null);
        },
        onCancel: () => {
          setAlertVisible(false);
          setCustomizingItem(null);
        },
      });
      setAlertVisible(true);
    } else {
      setCustomizingItem(null);
    }
  };

  const getCustomizingTotalPrice = () => {
    if (!customizingItem) return 0;
    return customizingItem.price * quantity;
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!restaurant || categories.length === 0) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Không tìm thấy nhà hàng hoặc chưa có thực đơn.</Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: 20, padding: 10, backgroundColor: colors.primary, borderRadius: 8 }}>
          <Text style={{ color: '#fff' }}>Quay lại</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* HEADER BAR */}
      <View style={[styles.headerBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable style={styles.headerButton} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={26} color={colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
          {restaurant.name}
        </Text>
        <View style={styles.headerRightActions}>
          <Pressable style={styles.headerButton} onPress={() => setIsFavorited(!isFavorited)}>
            <IconSymbol
              name={isFavorited ? 'heart.fill' : 'heart'}
              size={24}
              color={isFavorited ? colors.primary : colors.text}
            />
          </Pressable>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* RESTAURANT BRAND SECTION */}
        <View style={[styles.brandCard, { backgroundColor: colors.card }]}>
          <View style={styles.brandEmojiContainer}>
            <Image source={{ uri: restaurant.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80' }} style={styles.brandImage} resizeMode="cover" />
          </View>
          <Text style={[styles.restaurantName, { color: colors.text }]}>{restaurant.name}</Text>
          <Text style={[styles.cuisineText, { color: colors.textSecondary }]}>{restaurant.cuisine_types.join(', ')}</Text>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.restaurantMetrics}>
            <View style={styles.metricItem}>
              <View style={styles.metricValueRow}>
                <IconSymbol name="star.fill" size={14} color={colors.secondary} />
                <Text style={[styles.metricValue, { color: colors.text, marginLeft: 4 }]}>
                  {restaurant.avg_rating || 5.0}
                </Text>
              </View>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
                100+ đánh giá
              </Text>
            </View>

            <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />

            <View style={styles.metricItem}>
               <Text style={[styles.metricValue, { color: colors.text }]}>{restaurant.distance_km} km</Text>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Khoảng cách</Text>
            </View>

            <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />

            <View style={styles.metricItem}>
              <Text style={[styles.metricValue, { color: colors.text }]}>{restaurant.delivery_time_mins} phút</Text>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Giao hàng</Text>
            </View>
          </View>
        </View>

        {/* MENU CATEGORY TABS */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={[styles.categoryTabs, { borderBottomColor: colors.border, backgroundColor: colors.card }]}
          contentContainerStyle={styles.categoryTabsContent}
        >
          {categories.map((cat, index) => {
            const isSelected = selectedCategoryIndex === index;
            return (
              <Pressable
                key={index}
                style={[styles.categoryTab, isSelected && { borderBottomColor: colors.primary }]}
                onPress={() => setSelectedCategoryIndex(index)}
              >
                <Text
                  style={[
                    styles.categoryTabText,
                    { color: isSelected ? colors.primary : colors.textSecondary },
                    isSelected && { fontWeight: 'bold' },
                  ]}
                >
                  {cat.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* MENU ITEMS LIST */}
        <View style={styles.menuItemsContainer}>
          {categories[selectedCategoryIndex].items.map((item: MenuItem) => (
            <Pressable
              key={item.id}
              style={[styles.menuItemCard, { backgroundColor: colors.card, borderBottomColor: colors.border }]}
              onPress={() => handleItemPress(item)}
            >
              <View style={styles.itemMeta}>
                <Text style={[styles.itemName, { color: colors.text }]}>{item.name}</Text>
                <Text style={[styles.itemDesc, { color: colors.textSecondary }]} numberOfLines={2}>
                  {item.desc}
                </Text>
                <Text style={[styles.itemPrice, { color: colors.primary }]}>
                  {item.price.toLocaleString()}đ
                </Text>
              </View>
              <View style={styles.itemImageWrapper}>
                <Image source={{ uri: item.imageUrl }} style={styles.itemImage} resizeMode="cover" />
                <View style={[styles.addButtonCircle, { backgroundColor: colors.primary }]}>
                  <IconSymbol name="plus" size={16} color="#FFFFFF" />
                </View>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {/* PERSISTENT FLOATING CART BAR */}
      {cartItems.length > 0 && cartRestaurantId === restaurant.id && (
        <View style={[styles.cartBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
          <View style={styles.cartBarInfo}>
            <View style={[styles.cartBarBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.cartBarBadgeText}>{cartCount}</Text>
            </View>
            <View style={{ marginLeft: 12 }}>
              <Text style={[styles.cartBarLabel, { color: colors.text }]}>Xem giỏ hàng</Text>
              <Text style={[styles.cartBarPrice, { color: colors.primary }]}>
                {cartTotal.toLocaleString()}đ
              </Text>
            </View>
          </View>
          <Pressable
            style={[styles.checkoutButton, { backgroundColor: colors.primary }]}
            onPress={() => router.push('/(cart)/cart' as any)}
          >
            <Text style={styles.checkoutButtonText}>Giao hàng</Text>
          </Pressable>
        </View>
      )}

      {/* CUSTOM BOTTOM SHEET DIALOG FOR DISH OPTIONS */}
      <Modal visible={customizingItem !== null} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          {customizingItem && (
            <View style={[styles.modalSheet, { backgroundColor: colors.card }]}>
              <View style={styles.modalSheetHeader}>
                <Text style={[styles.modalSheetTitle, { color: colors.text }]}>Tùy chỉnh món ăn</Text>
                <Pressable onPress={() => setCustomizingItem(null)} style={styles.closeSheetButton}>
                  <Text style={{ color: colors.primary, fontWeight: 'bold', fontSize: 16 }}>Đóng</Text>
                </Pressable>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetScroll}>
                {/* Dish Header Info */}
                <View style={styles.sheetDishHeader}>
                  <Image source={{ uri: customizingItem.imageUrl }} style={styles.sheetDishImage} resizeMode="cover" />
                  <View style={{ flex: 1, marginLeft: 16 }}>
                    <Text style={[styles.sheetDishName, { color: colors.text }]}>{customizingItem.name}</Text>
                    <Text style={[styles.sheetDishDesc, { color: colors.textSecondary }]}>
                      {customizingItem.desc}
                    </Text>
                    <Text style={[styles.sheetDishPrice, { color: colors.primary }]}>
                      {customizingItem.price.toLocaleString()}đ
                    </Text>
                  </View>
                </View>

                <View style={styles.optionSection}>
                  <Text style={[styles.sectionHeading, { color: colors.text, marginTop: 10 }]}>Ghi chú thêm</Text>
                  <Text style={[styles.itemDesc, { color: colors.textSecondary, marginBottom: 20 }]}>Bạn có thể điền ghi chú ở phần Thanh toán. Hiện tại backend không hỗ trợ chọn Size/Topping.</Text>
                </View>
              </ScrollView>

              {/* SHEET FOOTER */}
              <View style={[styles.sheetFooter, { borderTopColor: colors.border, backgroundColor: colors.card }]}>
                {/* Quantity Controls */}
                <View style={styles.quantityContainer}>
                  <Pressable
                    style={[styles.qtyButton, { borderColor: colors.border }]}
                    onPress={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <IconSymbol name="minus" size={16} color={colors.text} />
                  </Pressable>
                  <Text style={[styles.qtyText, { color: colors.text }]}>{quantity}</Text>
                  <Pressable
                    style={[styles.qtyButton, { borderColor: colors.border }]}
                    onPress={() => setQuantity(quantity + 1)}
                  >
                    <IconSymbol name="plus" size={16} color={colors.text} />
                  </Pressable>
                </View>

                {/* Add to Cart button */}
                <Pressable
                  style={[styles.sheetAddBtn, { backgroundColor: colors.primary }]}
                  onPress={handleAddToCart}
                >
                  <Text style={styles.sheetAddBtnText}>
                    Thêm vào giỏ • {getCustomizingTotalPrice().toLocaleString()}đ
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
        <CustomAlert
          visible={alertVisible}
          title={alertConfig.title}
          message={alertConfig.message}
          confirmText={alertConfig.confirmText}
          cancelText={alertConfig.cancelText}
          onConfirm={alertConfig.onConfirm}
          onCancel={alertConfig.onCancel}
        />
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 12,
  },
  headerRightActions: {
    flexDirection: 'row',
  },
  scrollContent: {
    paddingBottom: 120,
  },
  brandCard: {
    alignItems: 'center',
    padding: 24,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 2,
  },
  brandEmojiContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  brandImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  restaurantName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'center',
  },
  cuisineText: {
    fontSize: 13,
    marginBottom: 16,
  },
  divider: {
    width: '100%',
    height: 1,
    marginBottom: 16,
  },
  restaurantMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
  },
  metricValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  metricLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  metricDivider: {
    width: 1,
    height: '70%',
    alignSelf: 'center',
  },
  categoryTabs: {
    marginTop: 20,
    borderBottomWidth: 1,
  },
  categoryTabsContent: {
    paddingHorizontal: 16,
  },
  categoryTab: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  categoryTabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  menuItemsContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  menuItemCard: {
    flexDirection: 'row',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  itemMeta: {
    flex: 1,
    paddingRight: 16,
    justifyContent: 'center',
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemDesc: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 8,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: '700',
  },
  itemImageWrapper: {
    position: 'relative',
  },
  itemImage: {
    width: 90,
    height: 90,
    borderRadius: 12,
  },
  addButtonCircle: {
    position: 'absolute',
    bottom: -8,
    right: -8,
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  cartBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
    borderTopWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 10,
  },
  cartBarInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cartBarBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBarBadgeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  cartBarLabel: {
    fontSize: 12,
    opacity: 0.8,
  },
  cartBarPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 2,
  },
  checkoutButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
  },
  checkoutButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  modalSheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  modalSheetTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  closeSheetButton: {
    position: 'absolute',
    right: 16,
    padding: 8,
  },
  sheetScroll: {
    padding: 20,
    paddingBottom: 40,
  },
  sheetDishHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  sheetDishImage: {
    width: 80,
    height: 80,
    borderRadius: 16,
  },
  sheetDishName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  sheetDishDesc: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 6,
  },
  sheetDishPrice: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  optionSection: {
    marginBottom: 24,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  sheetFooter: {
    flexDirection: 'row',
    padding: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
    alignItems: 'center',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  qtyButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 16,
  },
  sheetAddBtn: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetAddBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
