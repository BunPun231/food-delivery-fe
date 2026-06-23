import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, SafeAreaView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/useAuthStore';
import { useCartStore } from '../../store/useCartStore';
import { Colors } from '../../constants/theme';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { IconSymbol } from '../../components/ui/icon-symbol';
import { CustomAlert } from '../../components/ui/custom-alert';
import { orderService } from '../../services/orderService';

export default function CheckoutScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  // Zustand states
  const selectedAddress = useAuthStore((state) => state.selectedAddress);
  const token = useAuthStore((state) => state.token);
  const { cartItems, restaurantId, getTotalPrice, clearCart } = useCartStore();

  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'MOMO' | 'CARD'>('COD');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  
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

  const getSubtotal = () => {
    return getTotalPrice();
  };

  const handlePlaceOrder = async () => {
    if (!restaurantId || cartItems.length === 0) {
      setAlertConfig({
        title: 'Giỏ hàng trống',
        message: 'Vui lòng chọn món ăn trước khi đặt hàng!',
        confirmText: 'Đồng ý',
        onConfirm: () => {
          setAlertVisible(false);
          router.replace('/');
        },
      });
      setAlertVisible(true);
      return;
    }

    // Default mock coordinate if no address selected for now
    const addressData = selectedAddress || {
      addressLine: "100 Nguyễn Thị Thập, Quận 7",
      lat: 10.738012,
      lng: 106.702315
    };

    setIsPlacingOrder(true);

    try {
      const orderId = await orderService.createOrder({
        restaurant_id: restaurantId,
        items: cartItems.map(i => ({
          item_id: i.itemId,
          quantity: i.quantity
        })),
        delivery_address: {
          address_line: addressData.addressLine,
          lat: addressData.lat || 10.738012,
          lng: addressData.lng || 106.702315
        },
      }, token ?? '');

      if (!orderId) {
        throw new Error('Không thể tạo đơn hàng. Server trả về null.');
      }

      const totalAmount = Math.max(0, getSubtotal() + 15000 - 20000);

      if (paymentMethod === 'COD') {
        setAlertConfig({
          title: 'Đặt hàng thành công',
          message: 'Đơn hàng của bạn đã được ghi nhận. Bạn sẽ thanh toán bằng tiền mặt khi nhận hàng.',
          confirmText: 'Theo dõi đơn',
          onConfirm: () => {
            setAlertVisible(false);
            clearCart();
            router.replace({
              pathname: '/(delivery)/tracking',
              params: { id: orderId }
            } as any);
          },
        });
        setAlertVisible(true);
      } else {
        // Electronic payment flow
        setAlertConfig({
          title: 'Xác nhận thanh toán',
          message: 'Bạn sẽ được chuyển sang giao diện thanh toán an toàn để hoàn tất đơn hàng.',
          confirmText: 'Thanh toán',
          cancelText: 'Quay lại',
          onConfirm: () => {
            setAlertVisible(false);
            clearCart();
            router.replace({
              pathname: '/(cart)/payment',
              params: { 
                id: orderId,
                amount: totalAmount.toString(),
                method: paymentMethod
              }
            } as any);
          },
          onCancel: () => setAlertVisible(false),
        });
        setAlertVisible(true);
      }
    } catch (err: any) {
      setAlertConfig({
        title: 'Lỗi',
        message: err.message || 'Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại.',
        confirmText: 'Đóng',
        onConfirm: () => setAlertVisible(false),
      });
      setAlertVisible(true);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* CUSTOM HEADER BAR */}
      <View style={[styles.headerBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={26} color={colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Xác nhận đặt hàng</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* DELIVERY ADDRESS */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Địa chỉ giao hàng</Text>
            <Pressable onPress={() => router.push('/modal')}>
              <Text style={[styles.editLinkText, { color: colors.primary }]}>Thay đổi</Text>
            </Pressable>
          </View>
          {selectedAddress ? (
            <View style={styles.addressContainer}>
              <IconSymbol name="location.fill" size={20} color={colors.primary} style={{ marginRight: 12 }} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.addressLabelText, { color: colors.text }]}>{selectedAddress.label}</Text>
                <Text style={[styles.addressText, { color: colors.textSecondary }]} numberOfLines={2}>
                  {selectedAddress.addressLine}
                </Text>
              </View>
            </View>
          ) : (
            <Pressable style={styles.addressContainer} onPress={() => router.push('/modal')}>
              <Text style={{ color: colors.primary, fontWeight: '600' }}>Chọn địa chỉ nhận hàng (Bấm để thêm)...</Text>
            </Pressable>
          )}
        </View>

        {/* PAYMENT METHODS */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text, marginBottom: 16 }]}>Phương thức thanh toán</Text>

          {/* COD */}
          <Pressable
            style={[styles.paymentOption, { borderBottomColor: colors.border }]}
            onPress={() => setPaymentMethod('COD')}
          >
            <View style={styles.paymentLeft}>
              <IconSymbol name="checkmark.circle.fill" size={22} color={paymentMethod === 'COD' ? colors.primary : colors.icon} style={{ marginRight: 12 }} />
              <Text style={[styles.paymentMethodName, { color: colors.text }]}>Tiền mặt khi nhận hàng (COD)</Text>
            </View>
            <View style={[styles.radioOutline, { borderColor: paymentMethod === 'COD' ? colors.primary : colors.border }]}>
              {paymentMethod === 'COD' && <View style={[styles.radioDot, { backgroundColor: colors.primary }]} />}
            </View>
          </Pressable>

          {/* MOMO */}
          <Pressable
            style={[styles.paymentOption, { borderBottomColor: colors.border }]}
            onPress={() => setPaymentMethod('MOMO')}
          >
            <View style={styles.paymentLeft}>
              <IconSymbol name="checkmark.circle.fill" size={22} color={paymentMethod === 'MOMO' ? colors.primary : colors.icon} style={{ marginRight: 12 }} />
              <Text style={[styles.paymentMethodName, { color: colors.text }]}>Ví điện tử MoMo / ZaloPay</Text>
            </View>
            <View style={[styles.radioOutline, { borderColor: paymentMethod === 'MOMO' ? colors.primary : colors.border }]}>
              {paymentMethod === 'MOMO' && <View style={[styles.radioDot, { backgroundColor: colors.primary }]} />}
            </View>
          </Pressable>

          {/* CARD */}
          <Pressable
            style={styles.paymentOption}
            onPress={() => setPaymentMethod('CARD')}
          >
            <View style={styles.paymentLeft}>
              <IconSymbol name="checkmark.circle.fill" size={22} color={paymentMethod === 'CARD' ? colors.primary : colors.icon} style={{ marginRight: 12 }} />
              <Text style={[styles.paymentMethodName, { color: colors.text }]}>Thẻ tín dụng / Ghi nợ (Visa/Master)</Text>
            </View>
            <View style={[styles.radioOutline, { borderColor: paymentMethod === 'CARD' ? colors.primary : colors.border }]}>
              {paymentMethod === 'CARD' && <View style={[styles.radioDot, { backgroundColor: colors.primary }]} />}
            </View>
          </Pressable>
        </View>

        {/* ORDER SUMMARY */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text, marginBottom: 16 }]}>Chi tiết thanh toán</Text>
          <View style={styles.paymentRow}>
            <Text style={[styles.paymentLabel, { color: colors.textSecondary }]}>Tổng giá món</Text>
            <Text style={[styles.paymentValue, { color: colors.text }]}>
              {getSubtotal().toLocaleString()}đ
            </Text>
          </View>
          <View style={styles.paymentRow}>
            <Text style={[styles.paymentLabel, { color: colors.textSecondary }]}>Phí giao hàng</Text>
            <Text style={[styles.paymentValue, { color: colors.text }]}>15.000đ</Text>
          </View>
          <View style={styles.paymentRow}>
            <Text style={[styles.paymentLabel, { color: colors.primary }]}>Khuyến mãi thành viên</Text>
            <Text style={[styles.paymentValue, { color: colors.primary }]}>-20.000đ</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.paymentRow}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>Tổng thanh toán</Text>
            <Text style={[styles.totalValue, { color: colors.primary }]}>
              {Math.max(0, getSubtotal() + 15000 - 20000).toLocaleString()}đ
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* FOOTER ACTION BAR */}
      <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.card }]}>
        <View style={styles.footerPriceContainer}>
          <Text style={[styles.footerPriceLabel, { color: colors.textSecondary }]}>Tổng cộng</Text>
          <Text style={[styles.footerPriceValue, { color: colors.primary }]}>
            {Math.max(0, getSubtotal() + 15000 - 20000).toLocaleString()}đ
          </Text>
        </View>
        <Pressable 
          style={[styles.placeOrderBtn, { backgroundColor: isPlacingOrder ? colors.border : colors.primary }]} 
          onPress={handlePlaceOrder}
          disabled={isPlacingOrder}
        >
          {isPlacingOrder ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.placeOrderBtnText}>Đặt Đơn Ngay</Text>
          )}
        </Pressable>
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
  scrollContent: {
    padding: 16,
    paddingBottom: 110,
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  editLinkText: {
    fontSize: 13,
    fontWeight: '600',
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addressLabelText: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  addressText: {
    fontSize: 13,
    lineHeight: 18,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 0.5,
  },
  paymentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentMethodName: {
    fontSize: 14,
    fontWeight: '500',
  },
  radioOutline: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  paymentLabel: {
    fontSize: 13,
  },
  paymentValue: {
    fontSize: 13,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  totalValue: {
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
  placeOrderBtn: {
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 24,
  },
  placeOrderBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
