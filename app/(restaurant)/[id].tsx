import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, SafeAreaView, Modal, FlatList, Image } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useCartStore, CartOption } from '../../store/useCartStore';
import { Colors } from '../../constants/theme';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { IconSymbol } from '../../components/ui/icon-symbol';
import { CustomAlert } from '../../components/ui/custom-alert';

interface MenuItem {
  id: string;
  name: string;
  desc: string;
  price: number;
  imageUrl: string;
  sizes: { name: string; price: number }[];
  toppings: { name: string; price: number }[];
}

interface RestaurantDetails {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  reviews: string;
  time: string;
  distance: string;
  deliveryFee: number;
  image: string;
  categories: { name: string; items: MenuItem[] }[];
}

const MOCK_RESTAURANTS_DATA: Record<string, RestaurantDetails> = {
  '1': {
    id: '1',
    name: 'Cơm Tấm Bụi Sài Gòn',
    cuisine: 'Món Việt, Cơm tấm',
    rating: 4.8,
    reviews: '500+ đánh giá',
    time: '20 phút',
    distance: '1.2 km',
    deliveryFee: 15000,
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
    categories: [
      {
        name: 'Món Nổi Bật',
        items: [
          {
            id: 'ct-1',
            name: 'Cơm tấm sườn bì chả đặc biệt',
            desc: 'Cơm gạo tấm dẻo thơm ăn kèm sườn nướng mỡ hành đậm đà, bì thơm và chả trứng chuẩn vị.',
            price: 55000,
            imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
            sizes: [
              { name: 'Thường', price: 0 },
              { name: 'Nhiều Cơm', price: 5000 },
            ],
            toppings: [
              { name: 'Thêm Sườn nướng', price: 25000 },
              { name: 'Thêm Trứng ốp la', price: 8000 },
              { name: 'Thêm Chả trứng', price: 10000 },
            ],
          },
          {
            id: 'ct-2',
            name: 'Cơm tấm sườn ốp la',
            desc: 'Cơm tấm kèm sườn cốt lết nướng mật ong và trứng ốp la lòng đào.',
            price: 48000,
            imageUrl: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=600&q=80',
            sizes: [
              { name: 'Thường', price: 0 },
              { name: 'Nhiều Cơm', price: 5000 },
            ],
            toppings: [
              { name: 'Thêm Bì chả', price: 12000 },
              { name: 'Thêm Trứng ốp la', price: 8000 },
            ],
          },
        ],
      },
      {
        name: 'Món Canh Ăn Kèm',
        items: [
          {
            id: 'ct-3',
            name: 'Canh khổ qua nhồi thịt',
            desc: 'Khổ qua đắng thanh mát nhồi thịt heo băm nhuyễn hầm sườn non.',
            price: 15000,
            imageUrl: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=600&q=80',
            sizes: [],
            toppings: [],
          },
        ],
      },
    ],
  },
  '2': {
    id: '2',
    name: 'Phúc Long Coffee & Tea',
    cuisine: 'Đồ uống, Trà sữa',
    rating: 4.7,
    reviews: '1000+ đánh giá',
    time: '15 phút',
    distance: '0.8 km',
    deliveryFee: 10000,
    image: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?auto=format&fit=crop&w=600&q=80',
    categories: [
      {
        name: 'Món Nổi Bật',
        items: [
          {
            id: 'pl-1',
            name: 'Trà sữa Phúc Long',
            desc: 'Trà đen Phúc Long đậm vị đặc trưng kết hợp với sữa béo ngậy truyền thống.',
            price: 45000,
            imageUrl: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?auto=format&fit=crop&w=600&q=80',
            sizes: [
              { name: 'Vừa (M)', price: 0 },
              { name: 'Lớn (L)', price: 10000 },
            ],
            toppings: [
              { name: 'Trân châu hoàng kim', price: 8000 },
              { name: 'Thạch sương sáo', price: 6000 },
              { name: 'Kem sữa béo (Cheese)', price: 12000 },
            ],
          },
          {
            id: 'pl-2',
            name: 'Trà lài đác thơm',
            desc: 'Trà lài thanh mát hòa quyện cùng hạt đác giòn sần sật và thơm ngọt lịm.',
            price: 50000,
            imageUrl: 'https://images.unsplash.com/photo-1497515114629-f71d768fd07c?auto=format&fit=crop&w=600&q=80',
            sizes: [
              { name: 'Vừa (M)', price: 0 },
              { name: 'Lớn (L)', price: 10000 },
            ],
            toppings: [
              { name: 'Hạt đác thêm', price: 10000 },
              { name: 'Trân châu tuyết', price: 8000 },
            ],
          },
        ],
      },
      {
        name: 'Cà Phê Truyền Thống',
        items: [
          {
            id: 'pl-3',
            name: 'Cà phê sữa đá Phúc Long',
            desc: 'Cà phê đậm đặc pha phin truyền thống thơm nồng kết hợp sữa đặc ngọt béo.',
            price: 35000,
            imageUrl: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80',
            sizes: [
              { name: 'Vừa (M)', price: 0 },
              { name: 'Lớn (L)', price: 8000 },
            ],
            toppings: [],
          },
        ],
      },
    ],
  },
  '3': {
    id: '3',
    name: 'Gà Rán Popeyes - Nguyễn Thị Thập',
    cuisine: 'Gà rán, Món Mỹ',
    rating: 4.5,
    reviews: '350+ đánh giá',
    time: '25 phút',
    distance: '2.5 km',
    deliveryFee: 18000,
    image: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=600&q=80',
    categories: [
      {
        name: 'Gà Giòn Cay',
        items: [
          {
            id: 'pop-1',
            name: 'Combo 2 Miếng Gà Rán Giòn',
            desc: '2 miếng gà giòn cay nóng hổi tẩm ướp đậm đà, da siêu giòn tan.',
            price: 68000,
            imageUrl: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=600&q=80',
            sizes: [
              { name: 'Thường', price: 0 },
              { name: 'Combo thêm Pepsi', price: 15000 },
            ],
            toppings: [
              { name: 'Thêm Sốt phô mai', price: 10000 },
            ],
          },
        ],
      },
      {
        name: 'Ăn Kèm & Nước',
        items: [
          {
            id: 'pop-2',
            name: 'Khoai tây chiên cỡ lớn',
            desc: 'Khoai tây cắt múi dày chiên vàng ươm rắc gia vị Cajun đặc sản.',
            price: 28000,
            imageUrl: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80',
            sizes: [],
            toppings: [],
          },
        ],
      },
    ],
  },
  '4': {
    id: '4',
    name: 'Pizza Company - Quận 7',
    cuisine: 'Pizza, Món Ý',
    rating: 4.6,
    reviews: '800+ đánh giá',
    time: '30 phút',
    distance: '3.0 km',
    deliveryFee: 22000,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
    categories: [
      {
        name: 'Pizza Hải Sản',
        items: [
          {
            id: 'piz-1',
            name: 'Pizza Hải Sản Pesto Xanh',
            desc: 'Hải sản gồm tôm mực tươi ngon kết hợp lớp sốt húng tây xanh mát ngậy.',
            price: 189000,
            imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
            sizes: [
              { name: 'Cỡ vừa (9 inch)', price: 0 },
              { name: 'Cỡ lớn (12 inch)', price: 90000 },
            ],
            toppings: [
              { name: 'Thêm Phô mai Mozzarella', price: 29000 },
              { name: 'Đế viền Phô mai', price: 49000 },
            ],
          },
        ],
      },
      {
        name: 'Khai Vị',
        items: [
          {
            id: 'piz-2',
            name: 'Bánh mì bơ tỏi giòn rụm',
            desc: 'Bánh mì nướng bơ tỏi thơm nức nở truyền thống nước Ý.',
            price: 49000,
            imageUrl: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=600&q=80',
            sizes: [],
            toppings: [],
          },
        ],
      },
    ],
  },
};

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

  // Get data of current restaurant, default to Phúc Long (ID: '2') if not found
  const restaurant = MOCK_RESTAURANTS_DATA[id as string] || MOCK_RESTAURANTS_DATA['2'];

  // Bottom Sheet Customization States
  const [selectedCategoryIndex, setSelectedCategoryIndex] = useState(0);
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [selectedSize, setSelectedSize] = useState<{ name: string; price: number } | null>(null);
  const [selectedToppings, setSelectedToppings] = useState<{ name: string; price: number }[]>([]);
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

  // Handle click on item
  const handleItemPress = (item: MenuItem) => {
    setCustomizingItem(item);
    setSelectedSize(item.sizes[0] || null);
    setSelectedToppings([]);
    setQuantity(1);
  };

  // Toggle Topping selection
  const handleToggleTopping = (topping: { name: string; price: number }) => {
    const isSelected = selectedToppings.some((t) => t.name === topping.name);
    if (isSelected) {
      setSelectedToppings(selectedToppings.filter((t) => t.name !== topping.name));
    } else {
      setSelectedToppings([...selectedToppings, topping]);
    }
  };

  // Submit adding to Cart
  const handleAddToCart = () => {
    if (!customizingItem) return;

    const options: CartOption[] = [];
    if (selectedSize && selectedSize.price > 0) {
      options.push({
        categoryName: 'Size',
        optionName: selectedSize.name,
        price: selectedSize.price,
      });
    }

    selectedToppings.forEach((top) => {
      options.push({
        categoryName: 'Topping',
        optionName: top.name,
        price: top.price,
      });
    });

    const result = addItem(restaurant.id, restaurant.name, {
      itemId: customizingItem.id,
      name: customizingItem.name,
      price: customizingItem.price,
      imageUrl: customizingItem.imageUrl,
      quantity,
      options,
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
            options,
          });
          setAlertVisible(false);
          setCustomizingItem(null);
        },
        onCancel: () => {
          setAlertVisible(false);
          setCustomizingItem(null); // Close customizing sheet as well to prevent freeze
        },
      });
      setAlertVisible(true);
    } else {
      setCustomizingItem(null);
    }
  };

  const getCustomizingTotalPrice = () => {
    if (!customizingItem) return 0;
    const base = customizingItem.price;
    const sizeCost = selectedSize ? selectedSize.price : 0;
    const toppingCost = selectedToppings.reduce((sum, t) => sum + t.price, 0);
    return (base + sizeCost + toppingCost) * quantity;
  };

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
            <Image source={{ uri: restaurant.image }} style={styles.brandImage} resizeMode="cover" />
          </View>
          <Text style={[styles.restaurantName, { color: colors.text }]}>{restaurant.name}</Text>
          <Text style={[styles.cuisineText, { color: colors.textSecondary }]}>{restaurant.cuisine}</Text>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.restaurantMetrics}>
            <View style={styles.metricItem}>
              <View style={styles.metricValueRow}>
                <IconSymbol name="star.fill" size={14} color={colors.secondary} />
                <Text style={[styles.metricValue, { color: colors.text, marginLeft: 4 }]}>
                  {restaurant.rating}
                </Text>
              </View>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
                {restaurant.reviews}
              </Text>
            </View>

            <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />

            <View style={styles.metricItem}>
              <Text style={[styles.metricValue, { color: colors.text }]}>{restaurant.distance}</Text>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Khoảng cách</Text>
            </View>

            <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />

            <View style={styles.metricItem}>
              <Text style={[styles.metricValue, { color: colors.text }]}>{restaurant.time}</Text>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Giao hàng</Text>
            </View>
          </View>
        </View>

        {/* PROMO TICKER */}
        <View style={[styles.promoTicker, { backgroundColor: 'rgba(255, 75, 90, 0.08)' }]}>
          <IconSymbol name="checkmark.circle.fill" size={16} color={colors.primary} style={{ marginRight: 8 }} />
          <Text style={[styles.promoTickerText, { color: colors.primary }]}>
            Freeship đơn từ 100K. Nhập mã CORALFREE nhận ngay ưu đãi.
          </Text>
        </View>

        {/* MENU CATEGORY TABS */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={[styles.categoryTabs, { borderBottomColor: colors.border, backgroundColor: colors.card }]}
          contentContainerStyle={styles.categoryTabsContent}
        >
          {restaurant.categories.map((cat, index) => {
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
          {restaurant.categories[selectedCategoryIndex].items.map((item) => (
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
            onPress={() => router.push('/(cart)' as any)}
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

                {/* SIZES SECTION */}
                {customizingItem.sizes.length > 0 && (
                  <View style={styles.optionSection}>
                    <Text style={[styles.sectionHeading, { color: colors.text }]}>Kích cỡ (Size)</Text>
                    {customizingItem.sizes.map((size) => {
                      const isSelected = selectedSize?.name === size.name;
                      return (
                        <Pressable
                          key={size.name}
                          style={[styles.optionRow, { borderBottomColor: colors.border }]}
                          onPress={() => setSelectedSize(size)}
                        >
                          <View style={styles.optionLeft}>
                            <View
                              style={[
                                styles.radioCircle,
                                { borderColor: isSelected ? colors.primary : colors.border },
                              ]}
                            >
                              {isSelected && (
                                <View style={[styles.radioChecked, { backgroundColor: colors.primary }]} />
                              )}
                            </View>
                            <Text style={[styles.optionNameText, { color: colors.text }]}>{size.name}</Text>
                          </View>
                          {size.price > 0 && (
                            <Text style={[styles.optionPriceText, { color: colors.textSecondary }]}>
                              +{size.price.toLocaleString()}đ
                            </Text>
                          )}
                        </Pressable>
                      );
                    })}
                  </View>
                )}

                {/* TOPPINGS SECTION */}
                {customizingItem.toppings.length > 0 && (
                  <View style={styles.optionSection}>
                    <Text style={[styles.sectionHeading, { color: colors.text }]}>Topping chọn thêm</Text>
                    {customizingItem.toppings.map((top) => {
                      const isSelected = selectedToppings.some((t) => t.name === top.name);
                      return (
                        <Pressable
                          key={top.name}
                          style={[styles.optionRow, { borderBottomColor: colors.border }]}
                          onPress={() => handleToggleTopping(top)}
                        >
                          <View style={styles.optionLeft}>
                            <View
                              style={[
                                styles.checkboxBox,
                                {
                                  borderColor: isSelected ? colors.primary : colors.border,
                                  backgroundColor: isSelected ? colors.primary : 'transparent',
                                },
                              ]}
                            >
                              {isSelected && (
                                <IconSymbol name="checkmark.circle.fill" size={14} color="#FFFFFF" />
                              )}
                            </View>
                            <Text style={[styles.optionNameText, { color: colors.text }]}>{top.name}</Text>
                          </View>
                          <Text style={[styles.optionPriceText, { color: colors.textSecondary }]}>
                            +{top.price.toLocaleString()}đ
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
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
  brandEmoji: {
    fontSize: 42,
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
  promoTicker: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  promoTickerText: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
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
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
    marginRight: 12,
  },
  categoryTabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  menuItemsContainer: {
    paddingHorizontal: 16,
    marginTop: 12,
  },
  menuItemCard: {
    flexDirection: 'row',
    paddingVertical: 16,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  itemMeta: {
    flex: 1,
    paddingRight: 16,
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
    fontWeight: 'bold',
  },
  itemImageWrapper: {
    width: 88,
    height: 88,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  itemEmoji: {
    fontSize: 42,
  },
  itemImage: {
    width: 88,
    height: 88,
    borderRadius: 12,
  },
  addButtonCircle: {
    position: 'absolute',
    bottom: -6,
    right: -6,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cartBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 76,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderTopWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 10,
  },
  cartBarInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cartBarBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBarBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  cartBarLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  cartBarPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 2,
  },
  checkoutButton: {
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 24,
  },
  checkoutButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
  },
  modalSheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(100, 116, 139, 0.1)',
  },
  modalSheetTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeSheetButton: {
    padding: 4,
  },
  sheetScroll: {
    padding: 20,
  },
  sheetDishHeader: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  sheetDishEmoji: {
    fontSize: 60,
    backgroundColor: '#F1F5F9',
    width: 90,
    height: 90,
    borderRadius: 16,
    textAlign: 'center',
    lineHeight: 90,
  },
  sheetDishImage: {
    width: 90,
    height: 90,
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
    marginBottom: 8,
  },
  sheetDishPrice: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  optionSection: {
    marginBottom: 24,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 0.5,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  radioChecked: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  checkboxBox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  optionNameText: {
    fontSize: 14,
    fontWeight: '500',
  },
  optionPriceText: {
    fontSize: 14,
  },
  sheetFooter: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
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
