import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Pressable, ScrollView, SafeAreaView, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors } from '../../constants/theme';
import { IconSymbol } from '../../components/ui/icon-symbol';
import { CustomAlert } from '../../components/ui/custom-alert';

export default function PaymentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const colors = Colors.light;

  const orderId = (params.id as string) || 'ord-000';
  const amount = Number(params.amount) || 0;
  const method = (params.method as string) || 'MOMO';

  // Input states for Credit Card
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  // Payment states
  const [processing, setProcessing] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  const handleProcessPayment = () => {
    if (method === 'CARD') {
      if (!cardNumber || !cardHolder || !expiry || !cvv) {
        setAlertMessage('Vui lòng điền đầy đủ thông tin thẻ tín dụng!');
        setAlertVisible(true);
        return;
      }
    }

    setProcessing(true);
    
    // Simulate payment verification delay of 2 seconds
    setTimeout(() => {
      setProcessing(false);
      // Redirect to delivery tracking
      router.replace({
        pathname: '/(delivery)/tracking',
        params: { id: orderId }
      } as any);
    }, 2000);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* CUSTOM HEADER BAR */}
      <View style={[styles.headerBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={26} color={colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Thanh toán trực tuyến</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* ORDER BRIEF INFO */}
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>Mã đơn hàng: {orderId}</Text>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Số tiền thanh toán</Text>
            <Text style={[styles.amountText, { color: colors.primary }]}>{amount.toLocaleString()}đ</Text>
          </View>

          {/* DYNAMIC FORM BASED ON METHOD */}
          {method === 'MOMO' ? (
            /* QR TRANSFER / WALLET MODE */
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.sectionHeading, { color: colors.text }]}>Quét mã QR để chuyển khoản</Text>
              
              <View style={styles.qrContainer}>
                {/* Mock QR graphic using styled boxes */}
                <View style={styles.qrBox}>
                  <View style={[styles.qrCorner, styles.qrTopLeft]} />
                  <View style={[styles.qrCorner, styles.qrTopRight]} />
                  <View style={[styles.qrCorner, styles.qrBottomLeft]} />
                  <View style={styles.qrInsideDot} />
                  <Text style={styles.qrText}>QR PAY</Text>
                </View>
                <Text style={[styles.qrInstruction, { color: colors.textSecondary }]}>
                  Chụp màn hình mã QR này và quét bằng App Ngân hàng hoặc Ví Momo / ZaloPay
                </Text>
              </View>

              <View style={styles.detailsTable}>
                <View style={[styles.tableRow, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.tableLabel, { color: colors.textSecondary }]}>Ngân hàng / Ví</Text>
                  <Text style={[styles.tableValue, { color: colors.text }]}>Momo / ZaloPay / BVBank</Text>
                </View>
                <View style={[styles.tableRow, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.tableLabel, { color: colors.textSecondary }]}>Số tài khoản / SĐT</Text>
                  <Text style={[styles.tableValue, { color: colors.text, fontWeight: 'bold' }]}>0987 654 321</Text>
                </View>
                <View style={[styles.tableRow, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.tableLabel, { color: colors.textSecondary }]}>Chủ tài khoản</Text>
                  <Text style={[styles.tableValue, { color: colors.text }]}>CONG TY FOOD DELIVERY</Text>
                </View>
                <View style={styles.tableRow}>
                  <Text style={[styles.tableLabel, { color: colors.textSecondary }]}>Nội dung chuyển khoản</Text>
                  <Text style={[styles.tableValue, { color: colors.primary, fontWeight: 'bold' }]}>FD {orderId}</Text>
                </View>
              </View>
            </View>
          ) : (
            /* CREDIT CARD MODE */
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.sectionHeading, { color: colors.text, marginBottom: 16 }]}>Thông tin thẻ thanh toán</Text>
              
              <Text style={[styles.inputLabel, { color: colors.text }]}>Số thẻ *</Text>
              <View style={[styles.inputWrapper, { backgroundColor: colors.background, borderColor: colors.border }]}>
                <IconSymbol name="checkmark.circle.fill" size={20} color={colors.icon} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="xxxx xxxx xxxx xxxx"
                  placeholderTextColor={colors.icon}
                  value={cardNumber}
                  onChangeText={setCardNumber}
                  keyboardType="number-pad"
                />
              </View>

              <Text style={[styles.inputLabel, { color: colors.text }]}>Tên trên thẻ *</Text>
              <View style={[styles.inputWrapper, { backgroundColor: colors.background, borderColor: colors.border }]}>
                <IconSymbol name="person.crop.circle.fill" size={20} color={colors.icon} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="NGUYEN VAN A"
                  placeholderTextColor={colors.icon}
                  value={cardHolder}
                  onChangeText={(text) => setCardHolder(text.toUpperCase())}
                />
              </View>

              <View style={styles.rowInputs}>
                <View style={{ flex: 1, marginRight: 12 }}>
                  <Text style={[styles.inputLabel, { color: colors.text }]}>Hạn sử dụng *</Text>
                  <View style={[styles.inputWrapper, { backgroundColor: colors.background, borderColor: colors.border }]}>
                    <TextInput
                      style={[styles.input, { color: colors.text }]}
                      placeholder="MM/YY"
                      placeholderTextColor={colors.icon}
                      value={expiry}
                      onChangeText={setExpiry}
                      maxLength={5}
                    />
                  </View>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={[styles.inputLabel, { color: colors.text }]}>Mã CVV *</Text>
                  <View style={[styles.inputWrapper, { backgroundColor: colors.background, borderColor: colors.border }]}>
                    <TextInput
                      style={[styles.input, { color: colors.text }]}
                      placeholder="123"
                      placeholderTextColor={colors.icon}
                      value={cvv}
                      onChangeText={setCvv}
                      keyboardType="number-pad"
                      secureTextEntry
                      maxLength={3}
                    />
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* ACTION BUTTON */}
          <Pressable
            style={[styles.payButton, { backgroundColor: colors.primary }]}
            onPress={handleProcessPayment}
            disabled={processing}
          >
            {processing ? (
              <View style={styles.loaderRow}>
                <ActivityIndicator size="small" color="#FFFFFF" style={{ marginRight: 8 }} />
                <Text style={styles.payButtonText}>Đang xử lý giao dịch...</Text>
              </View>
            ) : (
              <Text style={styles.payButtonText}>
                {method === 'MOMO' ? 'Xác nhận đã chuyển khoản' : 'Thanh Toán Ngay'}
              </Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <CustomAlert
        visible={alertVisible}
        title="Thông báo"
        message={alertMessage}
        confirmText="Đồng ý"
        onConfirm={() => setAlertVisible(false)}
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
    paddingBottom: 40,
  },
  card: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  cardSubtitle: {
    fontSize: 12,
    marginBottom: 4,
    textTransform: 'uppercase',
    fontWeight: 'bold',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  amountText: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  qrContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  qrBox: {
    width: 180,
    height: 180,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#1E293B',
    borderRadius: 12,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrCorner: {
    width: 30,
    height: 30,
    borderWidth: 4,
    borderColor: '#1E293B',
    position: 'absolute',
  },
  qrTopLeft: {
    top: 10,
    left: 10,
  },
  qrTopRight: {
    top: 10,
    right: 10,
  },
  qrBottomLeft: {
    bottom: 10,
    left: 10,
  },
  qrInsideDot: {
    width: 20,
    height: 20,
    backgroundColor: '#FF4B5A',
    position: 'absolute',
    top: 80,
    left: 80,
  },
  qrText: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1,
    color: '#1E293B',
    marginTop: 40,
  },
  qrInstruction: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 18,
    paddingHorizontal: 16,
  },
  detailsTable: {
    marginTop: 10,
  },
  tableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  tableLabel: {
    fontSize: 13,
  },
  tableValue: {
    fontSize: 13,
    fontWeight: '500',
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    height: 48,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 14,
  },
  rowInputs: {
    flexDirection: 'row',
  },
  payButton: {
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  payButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
