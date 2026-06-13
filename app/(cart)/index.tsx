import React from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, SafeAreaView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useCartStore } from '../../store/useCartStore';
import { Colors } from '../../constants/theme';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { IconSymbol } from '../../components/ui/icon-symbol';

export default function CartScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  // Zustand states
  const { cartItems, restaurantName, updateQuantity, removeItem, getTotalPrice, clearCart } = useCartStore();

  const handleCheckout = () => {
    router.push('/(cart)/checkout');
  };

  const getSubtotal = () => {
    return getTotalPrice();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* CUSTOM HEADER BAR */}
      <View style={[styles.headerBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={26} color={colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Giỏ hàng của tôi</Text>
        <View style={{ width: 40 }} />
      </View>

      {cartItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <IconSymbol name="cart.fill" size={80} color={colors.icon} style={{ opacity: 0.5, marginBottom: 20 }} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>Giỏ hàng trống</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Hãy quay lại trang chủ và chọn thêm nhiều món ăn ngon nhé!
          </Text>
          <Pressable
            style={[styles.homeBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.replace('/(tabs)')}
          >
            <Text style={styles.homeBtnText}>Quay lại trang chủ</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* RESTAURANT HEADER SUMMARY */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.restaurantHeader}>
            <Text style={[styles.restaurantNameLabel, { color: colors.text }]} numberOfLines={1}>
              {restaurantName}
            </Text>
            <Pressable onPress={clearCart}>
              <Text style={[styles.clearCartText, { color: colors.primary }]}>Xóa tất cả</Text>
            </Pressable>
          </View>
        </View>

        {/* ITEMS LIST */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Danh sách món ăn</Text>

          {cartItems.map((item) => {
            const optionsCost = item.options.reduce((sum, opt) => sum + opt.price, 0);
            const itemUnitCost = item.price + optionsCost;
            const itemTotalCost = itemUnitCost * item.quantity;

            return (
              <View key={item.id} style={[styles.itemRow, { borderBottomColor: colors.border }]}>
                {item.imageUrl && item.imageUrl.startsWith('http') ? (
                  <Image source={{ uri: item.imageUrl }} style={styles.itemImageStyle} />
                ) : (
                  <Text style={styles.itemEmoji}>{item.imageUrl}</Text>
                )}
                <View style={styles.itemMeta}>
                  <Text style={[styles.itemName, { color: colors.text }]} numberOfLines={1}>
                    {item.name}
                  </Text>
                  {item.options.map((opt, idx) => (
                    <Text key={idx} style={[styles.optionText, { color: colors.textSecondary }]}>
                      + {opt.optionName} (+{opt.price.toLocaleString()}đ)
                    </Text>
                  ))}
                  <Text style={[styles.itemUnitCostText, { color: colors.primary }]}>
                    {itemUnitCost.toLocaleString()}đ
                  </Text>
                </View>

                <View style={styles.actionColumn}>
                  <Text style={[styles.itemTotalCostText, { color: colors.text }]}>
                    {itemTotalCost.toLocaleString()}đ
                  </Text>
                  
                  <View style={styles.quantityControls}>
                    <Pressable
                      style={[styles.qtyBtn, { borderColor: colors.border }]}
                      onPress={() => updateQuantity(item.id, item.quantity - 1)}
                    >
                      <IconSymbol name="minus" size={14} color={colors.text} />
                    </Pressable>
                    <Text style={[styles.qtyText, { color: colors.text }]}>{item.quantity}</Text>
                    <Pressable
                      style={[styles.qtyBtn, { borderColor: colors.border }]}
                      onPress={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      <IconSymbol name="plus" size={14} color={colors.text} />
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {/* PROMO CODE BOX */}
        <Pressable style={[styles.card, styles.promoRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.promoLeft}>
            <IconSymbol name="checkmark.circle.fill" size={22} color={colors.primary} style={{ marginRight: 12 }} />
            <Text style={[styles.promoLabel, { color: colors.text }]}>Chọn mã khuyến mãi (Promo Code)</Text>
          </View>
          <IconSymbol name="chevron.right" size={18} color={colors.icon} />
        </Pressable>

        {/* BILL DETAILS */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Chi tiết đơn hàng</Text>
          <View style={styles.billRow}>
            <Text style={[styles.billLabel, { color: colors.textSecondary }]}>Tạm tính</Text>
            <Text style={[styles.billValue, { color: colors.text }]}>
              {getSubtotal().toLocaleString()}đ
            </Text>
          </View>
          <View style={styles.billRow}>
            <Text style={[styles.billLabel, { color: colors.textSecondary }]}>Phí giao hàng (dự kiến)</Text>
            <Text style={[styles.billValue, { color: colors.text }]}>15.000đ</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.billRow}>
            <Text style={[styles.billTotalLabel, { color: colors.text }]}>Tổng cộng</Text>
            <Text style={[styles.billTotalValue, { color: colors.primary }]}>
              {(getSubtotal() + 15000).toLocaleString()}đ
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* STICKY FOOTER ACTION BAR */}
      <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.card }]}>
        <View style={styles.footerPriceContainer}>
          <Text style={[styles.footerPriceLabel, { color: colors.textSecondary }]}>Tổng thanh toán</Text>
          <Text style={[styles.footerPriceValue, { color: colors.primary }]}>
            {(getSubtotal() + 15000).toLocaleString()}đ
          </Text>
        </View>
        <Pressable style={[styles.checkoutBtn, { backgroundColor: colors.primary }]} onPress={handleCheckout}>
          <Text style={styles.checkoutBtnText}>Xác nhận đặt hàng</Text>
        </Pressable>
      </View>
        </>
      )}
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
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
    marginRight: 24,
  },
  backButton: {
    padding: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 80,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 110,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 20,
    marginBottom: 32,
  },
  homeBtn: {
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 28,
  },
  homeBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  card: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 2,
  },
  restaurantHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  restaurantNameLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 16,
  },
  clearCartText: {
    fontSize: 14,
    fontWeight: '600',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 0.5,
  },
  itemEmoji: {
    fontSize: 32,
    marginRight: 12,
    backgroundColor: '#F1F5F9',
    width: 48,
    height: 48,
    borderRadius: 8,
    textAlign: 'center',
    lineHeight: 48,
  },
  itemImageStyle: {
    width: 48,
    height: 48,
    borderRadius: 8,
    marginRight: 12,
  },
  itemMeta: {
    flex: 1,
    paddingRight: 8,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  optionText: {
    fontSize: 11,
    marginBottom: 2,
  },
  itemUnitCostText: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 2,
  },
  actionColumn: {
    alignItems: 'flex-end',
  },
  itemTotalCostText: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qtyBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontSize: 14,
    fontWeight: 'bold',
    marginHorizontal: 8,
  },
  promoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  promoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  promoLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  billLabel: {
    fontSize: 13,
  },
  billValue: {
    fontSize: 13,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  billTotalLabel: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  billTotalValue: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderTopWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 10,
  },
  footerPriceContainer: {
    flexDirection: 'column',
  },
  footerPriceLabel: {
    fontSize: 12,
  },
  footerPriceValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  checkoutBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  checkoutBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
