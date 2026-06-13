import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, Pressable, FlatList, SafeAreaView, Image } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors } from '../constants/theme';
import { useColorScheme } from '../hooks/use-color-scheme';
import { IconSymbol } from '../components/ui/icon-symbol';

interface RestaurantItem {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  distance: string;
  deliveryFee: string;
  image: string;
}

const MOCK_RESTAURANTS: RestaurantItem[] = [
  { id: '1', name: 'Cơm Tấm Bụi Sài Gòn', cuisine: 'Món Việt, Cơm tấm', rating: 4.8, distance: '1.2 km', deliveryFee: '15.000đ', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80' },
  { id: '2', name: 'Phúc Long Coffee & Tea', cuisine: 'Đồ uống, Trà sữa', rating: 4.7, distance: '0.8 km', deliveryFee: '10.000đ', image: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?auto=format&fit=crop&w=600&q=80' },
  { id: '3', name: 'Gà Rán Popeyes - Nguyễn Thị Thập', cuisine: 'Gà rán, Fast food', rating: 4.5, distance: '2.5 km', deliveryFee: '18.000đ', image: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=600&q=80' },
  { id: '4', name: 'Pizza Company - Quận 7', cuisine: 'Món Ý, Pizza', rating: 4.6, distance: '3.0 km', deliveryFee: '22.000đ', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80' },
];

const POPULAR_SEARCHES = ['Trà sữa', 'Cơm tấm', 'Gà rán', 'Bún chả', 'Cà phê', 'Bánh mì'];

export default function SearchScreen() {
  const router = useRouter();
  const { q } = useLocalSearchParams<{ q?: string }>();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<RestaurantItem[]>([]);

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    if (text.trim().length > 0) {
      const filtered = MOCK_RESTAURANTS.filter(
        (r) =>
          r.name.toLowerCase().includes(text.toLowerCase()) ||
          r.cuisine.toLowerCase().includes(text.toLowerCase())
      );
      setSearchResults(filtered);
    } else {
      setSearchResults([]);
    }
  };

  useEffect(() => {
    if (q) {
      handleSearch(q);
    }
  }, [q]);

  const handleTagPress = (tag: string) => {
    handleSearch(tag);
  };

  const renderRestaurant = ({ item }: { item: RestaurantItem }) => (
    <Pressable
      style={[styles.resultCard, { backgroundColor: colors.card, borderBottomColor: colors.border }]}
      onPress={() => router.push({ pathname: '/(restaurant)/[id]', params: { id: item.id } } as any)}
    >
      <Image source={{ uri: item.image }} style={styles.restaurantImage} resizeMode="cover" />
      <View style={styles.restaurantInfo}>
        <Text style={[styles.restaurantName, { color: colors.text }]}>{item.name}</Text>
        <Text style={[styles.restaurantCuisine, { color: colors.textSecondary }]}>{item.cuisine}</Text>
        <View style={styles.metadataContainer}>
          <IconSymbol name="star.fill" size={14} color={colors.secondary} />
          <Text style={[styles.metaText, { color: colors.text, fontWeight: 'bold' }]}>{item.rating}</Text>
          <Text style={[styles.metaDivider, { color: colors.border }]}>|</Text>
          <Text style={[styles.metaText, { color: colors.textSecondary }]}>{item.distance}</Text>
          <Text style={[styles.metaDivider, { color: colors.border }]}>|</Text>
          <Text style={[styles.metaText, { color: colors.textSecondary }]}>Ship {item.deliveryFee}</Text>
        </View>
      </View>
      <IconSymbol name="chevron.right" size={20} color={colors.icon} />
    </Pressable>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={28} color={colors.text} />
        </Pressable>
        <View style={[styles.searchBar, { backgroundColor: '#F1F5F9' }]}>
          <IconSymbol name="magnifyingglass" size={20} color={colors.icon} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Thèm món gì hôm nay thế?"
            placeholderTextColor={colors.icon}
            value={searchQuery}
            onChangeText={handleSearch}
            autoFocus
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => handleSearch('')}>
              <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Xóa</Text>
            </Pressable>
          )}
        </View>
      </View>

      {searchQuery.trim().length === 0 ? (
        <View style={styles.content}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Tìm kiếm phổ biến</Text>
          <View style={styles.tagContainer}>
            {POPULAR_SEARCHES.map((tag) => (
              <Pressable
                key={tag}
                style={[styles.tag, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => handleTagPress(tag)}
              >
                <Text style={[styles.tagText, { color: colors.text }]}>{tag}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.recentContainer}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Gợi ý cho bạn</Text>
            {MOCK_RESTAURANTS.slice(0, 2).map((item) => (
              <Pressable
                key={item.id}
                style={styles.suggestionItem}
                onPress={() => handleTagPress(item.name)}
              >
                <IconSymbol name="magnifyingglass" size={16} color={colors.icon} style={styles.suggestIcon} />
                <Text style={[styles.suggestionText, { color: colors.text }]}>{item.name}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : (
        <FlatList
          data={searchResults}
          keyExtractor={(item) => item.id}
          renderItem={renderRestaurant}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Không tìm thấy kết quả phù hợp cho "{searchQuery}"
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    marginRight: 12,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 40,
    borderRadius: 20,
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    marginLeft: 8,
    fontSize: 15,
  },
  content: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 24,
  },
  tag: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 14,
  },
  recentContainer: {
    marginTop: 10,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(100, 116, 139, 0.1)',
  },
  suggestIcon: {
    marginRight: 12,
  },
  suggestionText: {
    fontSize: 15,
  },
  listContainer: {
    paddingVertical: 8,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  restaurantEmoji: {
    fontSize: 32,
    marginRight: 16,
  },
  restaurantImage: {
    width: 50,
    height: 50,
    borderRadius: 12,
    marginRight: 16,
  },
  restaurantInfo: {
    flex: 1,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  restaurantCuisine: {
    fontSize: 13,
    marginBottom: 6,
  },
  metadataContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    marginLeft: 4,
  },
  metaDivider: {
    fontSize: 12,
    marginHorizontal: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
  },
});
