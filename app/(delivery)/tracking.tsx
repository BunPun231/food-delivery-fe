import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Pressable, SafeAreaView, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors } from '../../constants/theme';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { IconSymbol } from '../../components/ui/icon-symbol';
import { orderService } from '../../services/orderService';
import { useAuthStore } from '../../store/useAuthStore';

type StatusType = 'PREPARING' | 'AT_RESTAURANT' | 'DELIVERING' | 'DELIVERED';

interface StatusStep {
  key: StatusType;
  title: string;
  desc: string;
  icon: string;
}

const STATUS_STEPS: StatusStep[] = [
  { key: 'PREPARING', title: 'Đang chuẩn bị', desc: 'Nhà hàng đang chuẩn bị món ăn của bạn', icon: '🍚' },
  { key: 'AT_RESTAURANT', title: 'Đã đến cửa hàng', desc: 'Tài xế đang nhận món ăn từ cửa hàng', icon: '🛵' },
  { key: 'DELIVERING', title: 'Đang giao hàng', desc: 'Tài xế đang trên đường giao tới bạn', icon: '⚡' },
  { key: 'DELIVERED', title: 'Đã giao xong', desc: 'Đơn hàng đã được giao thành công. Chúc ngon miệng!', icon: '🎉' },
];

export default function TrackingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const orderId = params.id || 'ord-999';
  const token = useAuthStore((state) => state.token);

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [driverName, setDriverName] = useState<string | null>(null);

  useEffect(() => {
    const fetchStatus = async () => {
      if (orderId === 'ord-999') return;
      
      const data = await orderService.getOrderStatus(orderId as string, token ?? undefined);
      if (data && data.status) {
        const status = data.status;

        if (['CREATED', 'PAYMENT_PENDING', 'PAID', 'RESTAURANT_ACCEPTED'].includes(status)) {
          setCurrentStepIndex(0);
        } else if (['READY_FOR_PICKUP', 'DRIVER_ASSIGNED'].includes(status)) {
          setCurrentStepIndex(1);
          if (status === 'DRIVER_ASSIGNED') {
            setDriverName('Tài xế đang tới');
          }
        } else if (['PICKED_UP'].includes(status)) {
          setCurrentStepIndex(2);
        } else if (['DELIVERED'].includes(status)) {
          setCurrentStepIndex(3);
          // Stop polling when delivered
          clearInterval(interval);
        }
      }
    };

    fetchStatus();
    
    // Poll every 3 seconds
    const interval = setInterval(() => {
      fetchStatus();
    }, 3000);

    return () => clearInterval(interval);
  }, [orderId]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* HEADER SECTION */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable style={styles.closeButton} onPress={() => router.replace('/(tabs)')}>
          <IconSymbol name="chevron.left" size={26} color={colors.text} style={{ marginRight: 4 }} />
          <Text style={[styles.closeButtonText, { color: colors.text }]}>Trở về Trang chủ</Text>
        </Pressable>
        <Text style={[styles.orderIdLabel, { color: colors.textSecondary }]} numberOfLines={1}>
          Mã đơn: {orderId.slice(0,8)}...
        </Text>
      </View>

      {/* TOP: PREMIUM MAP SIMULATOR VISUAL */}
      <View style={[styles.mapContainer, { backgroundColor: '#E2E8F0' }]}>
        <View style={styles.mapGraphicWrapper}>
          {/* Mock path lines and points */}
          <View style={[styles.mapMarker, styles.restaurantPoint, { backgroundColor: colors.primary }]}>
            <Text style={styles.pointEmoji}>🏪</Text>
          </View>

          <View style={[styles.roadLine, { borderColor: '#CBD5E1' }]} />

          <View style={[styles.mapMarker, styles.driverPoint, {
            backgroundColor: colors.secondary,
            left: currentStepIndex === 0 ? '30%' : currentStepIndex === 1 ? '40%' : currentStepIndex === 2 ? '65%' : '80%'
          }]}>
            <Text style={styles.pointEmoji}>🛵</Text>
            <View style={[styles.radarPulse, { borderColor: colors.secondary }]} />
          </View>

          <View style={[styles.mapMarker, styles.userPoint, { backgroundColor: colors.success }]}>
            <Text style={styles.pointEmoji}>🏠</Text>
          </View>
        </View>

        <View style={[styles.mapMetaOverlay, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <IconSymbol name="map.fill" size={16} color={colors.primary} style={{ marginRight: 8 }} />
          <Text style={[styles.mapMetaText, { color: colors.text }]}>
            {currentStepIndex === 3 ? 'Tài xế đã giao hàng' : 'Tài xế đang cách bạn khoảng 850m'}
          </Text>
        </View>
      </View>

      {/* BOTTOM: LIVE STATUS BOTTOM SHEET PANEL */}
      <View style={[styles.bottomSheet, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        {/* Driver Details Row */}
        <View style={styles.driverSection}>
          <View style={[styles.driverAvatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>TX</Text>
          </View>
          <View style={styles.driverInfo}>
            <Text style={[styles.driverName, { color: colors.text }]}>{driverName || 'Đang tìm tài xế...'}</Text>
            <View style={styles.driverRatingRow}>
              <IconSymbol name="star.fill" size={13} color={colors.secondary} />
              <Text style={[styles.ratingText, { color: colors.text, fontWeight: 'bold' }]}>4.9</Text>
              <Text style={[styles.plateText, { color: colors.textSecondary }]}>• 59-X1 234.56</Text>
            </View>
          </View>

          {/* Quick Contacts */}
          <View style={styles.contactActions}>
            <Pressable
              style={[styles.contactButton, { backgroundColor: '#F1F5F9' }]}
              onPress={() => alert('Gọi điện cho tài xế')}
            >
              <IconSymbol name="phone.fill" size={20} color={colors.primary} />
            </Pressable>
            <Pressable
              style={[styles.contactButton, { backgroundColor: '#F1F5F9', marginLeft: 8 }]}
              onPress={() => alert('Nhắn tin với tài xế')}
            >
              <IconSymbol name="message.fill" size={20} color={colors.primary} />
            </Pressable>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* Live Delivery Status Timeline */}
        <View style={styles.statusTimeline}>
          <Text style={[styles.timelineTitle, { color: colors.text }]}>Trạng thái đơn hàng</Text>
          <View style={styles.stepsContainer}>
            {STATUS_STEPS.map((step, index) => {
              const isPassed = index <= currentStepIndex;
              const isCurrent = index === currentStepIndex;
              
              return (
                <View key={step.key} style={styles.stepRow}>
                  <View style={styles.stepIndicatorCol}>
                    <View
                      style={[
                        styles.indicatorDot,
                        {
                          backgroundColor: isCurrent
                            ? colors.primary
                            : isPassed
                            ? colors.success
                            : '#E2E8F0',
                        },
                      ]}
                    >
                      {isCurrent && (
                        <View style={[styles.pulseCore, { backgroundColor: '#FFFFFF' }]} />
                      )}
                    </View>
                    {index < STATUS_STEPS.length - 1 && (
                      <View
                        style={[
                          styles.indicatorLine,
                          {
                            backgroundColor: isPassed
                              ? colors.success
                              : '#E2E8F0',
                          },
                        ]}
                      />
                    )}
                  </View>
                  <View style={styles.stepContentCol}>
                    <Text
                      style={[
                        styles.stepTitle,
                        {
                          color: isCurrent ? colors.primary : colors.text,
                          fontWeight: isCurrent || isPassed ? 'bold' : 'normal',
                        },
                      ]}
                    >
                      {step.title} {step.icon}
                    </Text>
                    <Text style={[styles.stepDesc, { color: colors.textSecondary }]}>
                      {step.desc}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {currentStepIndex === 0 && (
          <View style={styles.loaderRow}>
            <ActivityIndicator size="small" color={colors.primary} style={{ marginRight: 8 }} />
            <Text style={[styles.loaderText, { color: colors.textSecondary }]}>Đang chờ cập nhật trạng thái...</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  closeButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  orderIdLabel: {
    fontSize: 13,
    maxWidth: 120,
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapGraphicWrapper: {
    width: '90%',
    height: 120,
    position: 'relative',
    justifyContent: 'center',
  },
  roadLine: {
    borderBottomWidth: 4,
    borderStyle: 'dashed',
    width: '100%',
    position: 'absolute',
    top: 60,
    zIndex: 1,
  },
  mapMarker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    top: 42,
    zIndex: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  restaurantPoint: {
    left: '10%',
  },
  driverPoint: {
    zIndex: 3,
  },
  userPoint: {
    right: '10%',
  },
  pointEmoji: {
    fontSize: 18,
  },
  radarPulse: {
    position: 'absolute',
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1.5,
    opacity: 0.6,
  },
  mapMetaOverlay: {
    position: 'absolute',
    top: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 2,
  },
  mapMetaText: {
    fontSize: 13,
    fontWeight: '600',
  },
  bottomSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    borderTopWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 10,
  },
  driverSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  driverAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  driverInfo: {
    marginLeft: 12,
    flex: 1,
  },
  driverName: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  driverRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    marginLeft: 4,
  },
  plateText: {
    fontSize: 12,
    marginLeft: 4,
  },
  contactActions: {
    flexDirection: 'row',
  },
  contactButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    marginVertical: 20,
  },
  statusTimeline: {
    marginBottom: 8,
  },
  timelineTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  stepsContainer: {
    paddingLeft: 8,
  },
  stepRow: {
    flexDirection: 'row',
    height: 54,
  },
  stepIndicatorCol: {
    alignItems: 'center',
    marginRight: 16,
    width: 20,
  },
  indicatorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseCore: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  indicatorLine: {
    width: 2,
    flex: 1,
    marginVertical: 4,
  },
  stepContentCol: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 14,
    marginBottom: 2,
  },
  stepDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  loaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  loaderText: {
    fontSize: 12,
  },
});
