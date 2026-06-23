import React from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, SafeAreaView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useCartStore } from '../../../store/useCartStore';
import { Colors } from '../../../constants/theme';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { IconSymbol } from '../../../components/ui/icon-symbol';

export default function OrderDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const addItem = useCartStore((state) => state.addItem);

  // Mock details for order-123
  const orderDetails = {
    id: id || 'ord-123',
    restaurantId: '2',
    restaurantName: 'Phúc Long Coffee & Tea',
    date: '12 Tháng 6, 2026 14:30',
    statusText: 'Đã giao thành công',
    address: '123 Đường Nguyễn Văn Cừ, Quận 5, TP. Hồ Chí Minh',
    items: [
      { id: 'item-1', name: 'Trà sữa Phúc Long', qty: 1, price: 45000, options: [{ categoryName: 'Size', optionName: 'Lớn', price: 10000 }] },
      { id: 'item-2', name: 'Trà lài đác thơm', qty: 1, price: 50000, options: [] },
    ],
    subtotal: 105000,
    deliveryFee: 15000,
    discount: 25000,
    total: 95000,
    paymentMethod: 'Ví điện tử ZaloPay',
  };

  const handleReorder = () => {
    // Add all items back into cart
    orderDetails.items.forEach((item) => {
      addItem(orderDetails.restaurantId, orderDetails.restaurantName, {
        itemId: item.id,
        name: item.name,
        price: item.price,
        imageUrl: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?auto=format&fit=crop&w=600&q=80',
        quantity: item.qty,
        options: item.options,
      });
    });
    // Redirect to cart
    router.push('/(cart)/cart' as any);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* STATUS BAR CARD */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.statusHeader}>
            <View style={[styles.statusDot, { backgroundColor: colors.success }]} />
            <Text style={[styles.statusText, { color: colors.success }]}>{orderDetails.statusText}</Text>
          </View>
          <Text style={[styles.restaurantName, { color: colors.text }]}>{orderDetails.restaurantName}</Text>
          <Text style={[styles.orderTime, { color: colors.textSecondary }]}>Đặt lúc: {orderDetails.date}</Text>
          <Text style={[styles.orderId, { color: colors.textSecondary }]}>Mã đơn: {orderDetails.id}</Text>
        </View>

        {/* DELIVERY INFO */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Địa chỉ giao hàng</Text>
          <View style={styles.addressRow}>
            <IconSymbol name="location.fill" size={20} color={colors.primary} style={styles.addressIcon} />
            <Text style={[styles.addressText, { color: colors.text }]}>{orderDetails.address}</Text>
          </View>
        </View>

        {/* BILL DETAILS */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Tóm tắt món ăn</Text>

          {orderDetails.items.map((item, index) => {
            const optionsCost = item.options.reduce((sum, opt) => sum + opt.price, 0);
            const itemTotal = (item.price + optionsCost) * item.qty;

            return (
              <View key={index} style={[styles.itemRow, { borderBottomColor: colors.border }]}>
                <View style={styles.itemQtyContainer}>
                  <Text style={[styles.itemQtyText, { color: colors.primary }]}>{item.qty}x</Text>
                </View>
                <View style={styles.itemDetails}>
                  <Text style={[styles.itemName, { color: colors.text }]}>{item.name}</Text>
                  {item.options.map((opt, oIdx) => (
                    <Text key={oIdx} style={[styles.itemOptionText, { color: colors.textSecondary }]}>
                      + {opt.optionName} (+{opt.price.toLocaleString()}đ)
                    </Text>
                  ))}
                </View>
                <Text style={[styles.itemPriceText, { color: colors.text }]}>
                  {itemTotal.toLocaleString()}đ
                </Text>
              </View>
            );
          })}

          <View style={styles.priceBreakdownContainer}>
            <View style={styles.priceRow}>
              <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>Tạm tính</Text>
              <Text style={[styles.priceValue, { color: colors.text }]}>
                {orderDetails.subtotal.toLocaleString()}đ
              </Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>Phí giao hàng</Text>
              <Text style={[styles.priceValue, { color: colors.text }]}>
                {orderDetails.deliveryFee.toLocaleString()}đ
              </Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={[styles.priceLabel, { color: colors.primary }]}>Khuyến mãi</Text>
              <Text style={[styles.priceValue, { color: colors.primary }]}>
                -{orderDetails.discount.toLocaleString()}đ
              </Text>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <View style={styles.priceRow}>
              <Text style={[styles.totalLabel, { color: colors.text }]}>Tổng cộng</Text>
              <Text style={[styles.totalValue, { color: colors.primary }]}>
                {orderDetails.total.toLocaleString()}đ
              </Text>
            </View>
          </View>
        </View>

        {/* PAYMENT METHOD */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Phương thức thanh toán</Text>
          <View style={styles.paymentRow}>
            <IconSymbol name="checkmark.circle.fill" size={20} color={colors.success} style={styles.paymentIcon} />
            <Text style={[styles.paymentText, { color: colors.text }]}>{orderDetails.paymentMethod}</Text>
          </View>
        </View>
      </ScrollView>

      {/* FOOTER BUTTON */}
      <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.card }]}>
        <Pressable style={[styles.reorderButton, { backgroundColor: colors.primary }]} onPress={handleReorder}>
          <Text style={styles.reorderButtonText}>Đặt lại đơn này</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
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
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  orderTime: {
    fontSize: 12,
    marginBottom: 4,
  },
  orderId: {
    fontSize: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addressIcon: {
    marginRight: 12,
  },
  addressText: {
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  itemQtyContainer: {
    marginRight: 10,
    marginTop: 2,
  },
  itemQtyText: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemOptionText: {
    fontSize: 12,
  },
  itemPriceText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 10,
  },
  priceBreakdownContainer: {
    marginTop: 16,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 13,
  },
  priceValue: {
    fontSize: 13,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentIcon: {
    marginRight: 12,
  },
  paymentText: {
    fontSize: 14,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopWidth: 1,
  },
  reorderButton: {
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reorderButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
