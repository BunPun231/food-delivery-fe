import React from 'react';
import { StyleSheet, Text, View, FlatList, Pressable, SafeAreaView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/theme';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { IconSymbol } from '../../components/ui/icon-symbol';

interface FavoriteRestaurant {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  time: string;
  distance: string;
  promo: string;
  image: string;
}

const FAVORITES: FavoriteRestaurant[] = [
  { id: '1', name: 'Cơm Tấm Bụi Sài Gòn', cuisine: 'Món Việt, Cơm tấm', rating: 4.8, time: '20 mins', distance: '1.2 km', promo: 'Freeship', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80' },
  { id: '2', name: 'Phúc Long Coffee & Tea', cuisine: 'Đồ uống, Trà sữa', rating: 4.7, time: '15 mins', distance: '0.8 km', promo: 'Giảm 20%', image: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?auto=format&fit=crop&w=600&q=80' },
];

export default function FavoritesScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const renderItem = ({ item }: { item: FavoriteRestaurant }) => (
    <Pressable
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push({ pathname: '/(restaurant)/[id]', params: { id: item.id } } as any)}
    >
      <Image source={{ uri: item.image }} style={styles.cardImage} resizeMode="cover" />
      <View style={styles.cardInfo}>
        <View style={styles.titleRow}>
          <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>
            {item.name}
          </Text>
          <Pressable onPress={() => alert('Đã bỏ yêu thích!')} style={styles.heartButton}>
            <IconSymbol name="heart.fill" size={20} color={colors.primary} />
          </Pressable>
        </View>

        <Text style={[styles.cardCuisine, { color: colors.textSecondary }]}>{item.cuisine}</Text>

        <View style={styles.metaRow}>
          <IconSymbol name="star.fill" size={14} color={colors.secondary} />
          <Text style={[styles.metaText, { color: colors.text, fontWeight: 'bold' }]}>{item.rating}</Text>
          <Text style={[styles.metaText, { color: colors.textSecondary }]}>• {item.time} • {item.distance}</Text>
        </View>

        <View style={[styles.promoBadge, { backgroundColor: 'rgba(255, 75, 90, 0.1)' }]}>
          <Text style={[styles.promoText, { color: colors.primary }]}>{item.promo}</Text>
        </View>
      </View>
    </Pressable>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Đã lưu yêu thích</Text>
      </View>

      <FlatList
        data={FAVORITES}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <IconSymbol name="heart" size={64} color={colors.icon} style={styles.emptyIcon} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Chưa có nhà hàng yêu thích nào được lưu.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  listContent: {
    padding: 16,
  },
  card: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 2,
  },
  cardImage: {
    width: 70,
    height: 70,
    borderRadius: 12,
    marginRight: 16,
  },
  cardEmoji: {
    fontSize: 42,
    marginRight: 16,
    padding: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
  },
  cardInfo: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 8,
  },
  heartButton: {
    padding: 4,
  },
  cardCuisine: {
    fontSize: 12,
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  metaText: {
    fontSize: 12,
    marginLeft: 4,
  },
  promoBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  promoText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  emptyIcon: {
    marginBottom: 16,
    opacity: 0.5,
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
  },
});
