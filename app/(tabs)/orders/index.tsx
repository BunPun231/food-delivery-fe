import React, { useState } from 'react';
import { StyleSheet, Text, View, FlatList, Pressable, SafeAreaView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../../constants/theme';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { IconSymbol } from '../../../components/ui/icon-symbol';

interface OrderItem {
  id: string;
  restaurantName: string;
  date: string;
  price: string;
  status: 'DELIVERED' | 'PREPARING' | 'PICKED_UP' | 'CANCELLED';
  statusText: string;
  itemsSummary: string;
  image: string;
}

const MOCK_ORDERS: OrderItem[] = [
  {
    id: 'ord-999',
    restaurantName: 'Cơm Tấm Bụi Sài Gòn',
    date: 'Hôm nay, 19:15',
    price: '65.000đ',
    status: 'PREPARING',
    statusText: 'Cửa hàng đang chuẩn bị món',
    itemsSummary: '1x Cơm tấm sườn bì chả, 1x Trà đá',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'ord-123',
    restaurantName: 'Phúc Long Coffee & Tea',
    date: '12 Tháng 6, 14:30',
    price: '95.000đ',
    status: 'DELIVERED',
    statusText: 'Đã giao thành công',
    itemsSummary: '1x Trà sữa Phúc Long, 1x Trà lài đác thơm',
    image: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'ord-122',
    restaurantName: 'Gà Rán Popeyes - Nguyễn Thị Thập',
    date: '10 Tháng 6, 18:20',
    price: '145.000đ',
    status: 'DELIVERED',
    statusText: 'Đã giao thành công',
    itemsSummary: '2x Gà rán giòn cay, 1x Khoai tây chiên, 1x Coca Cola',
    image: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'ord-121',
    restaurantName: 'Pizza Company - Quận 7',
    date: '08 Tháng 6, 12:15',
    price: '242.000đ',
    status: 'CANCELLED',
    statusText: 'Đơn hàng đã hủy',
    itemsSummary: '1x Pizza Hải Sản Pesto, 1x Bánh mì bơ tỏi',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
  },
];

export default function OrdersListScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'HISTORY'>('ACTIVE');

  const activeOrders = MOCK_ORDERS.filter((o) => o.status === 'PREPARING' || o.status === 'PICKED_UP');
  const historyOrders = MOCK_ORDERS.filter((o) => o.status === 'DELIVERED' || o.status === 'CANCELLED');

  const handleOrderPress = (order: OrderItem) => {
    if (order.status === 'PREPARING' || order.status === 'PICKED_UP') {
      router.push({ pathname: '/(delivery)/tracking', params: { id: order.id } } as any);
    } else {
      router.push({ pathname: '/(tabs)/orders/[id]', params: { id: order.id } } as any);
    }
  };

  const renderOrder = ({ item }: { item: OrderItem }) => {
    const isActive = item.status === 'PREPARING' || item.status === 'PICKED_UP';
    return (
      <Pressable
        style={[styles.orderCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => handleOrderPress(item)}
      >
        <Image source={{ uri: item.image }} style={styles.cardImage} resizeMode="cover" />
        <View style={styles.cardInfo}>
          <View style={styles.cardHeaderRow}>
            <Text style={[styles.restaurantName, { color: colors.text }]} numberOfLines={1}>
              {item.restaurantName}
            </Text>
            <Text style={[styles.orderPrice, { color: colors.text, fontWeight: 'bold' }]}>
              {item.price}
            </Text>
          </View>

          <Text style={[styles.itemsSummary, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.itemsSummary}
          </Text>

          <Text style={[styles.orderDate, { color: colors.textSecondary }]}>{item.date}</Text>

          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor:
                    item.status === 'CANCELLED'
                      ? colors.warning
                      : isActive
                      ? colors.primary
                      : colors.success,
                },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                {
                  color:
                    item.status === 'CANCELLED'
                      ? colors.warning
                      : isActive
                      ? colors.primary
                      : colors.success,
                  fontWeight: '600',
                },
              ]}
            >
              {item.statusText}
            </Text>
          </View>
        </View>
        <IconSymbol name="chevron.right" size={20} color={colors.icon} />
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Đơn hàng của tôi</Text>
      </View>

      {/* SEGMENTED TAB SELECTOR */}
      <View style={[styles.tabSelectorContainer, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable
          style={[styles.tabButton, activeTab === 'ACTIVE' && { borderBottomColor: colors.primary }]}
          onPress={() => setActiveTab('ACTIVE')}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'ACTIVE' ? colors.primary : colors.textSecondary },
              activeTab === 'ACTIVE' && styles.activeTabText,
            ]}
          >
            Đang giao ({activeOrders.length})
          </Text>
        </Pressable>
        <Pressable
          style={[styles.tabButton, activeTab === 'HISTORY' && { borderBottomColor: colors.primary }]}
          onPress={() => setActiveTab('HISTORY')}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'HISTORY' ? colors.primary : colors.textSecondary },
              activeTab === 'HISTORY' && styles.activeTabText,
            ]}
          >
            Lịch sử ({historyOrders.length})
          </Text>
        </Pressable>
      </View>

      <FlatList
        data={activeTab === 'ACTIVE' ? activeOrders : historyOrders}
        keyExtractor={(item) => item.id}
        renderItem={renderOrder}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <IconSymbol name="doc.text.fill" size={64} color={colors.icon} style={styles.emptyIcon} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {activeTab === 'ACTIVE' ? 'Không có đơn hàng nào đang giao.' : 'Bạn chưa đặt đơn hàng nào.'}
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
  tabSelectorContainer: {
    flexDirection: 'row',
    height: 48,
    borderBottomWidth: 1,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  activeTabText: {
    fontWeight: 'bold',
  },
  listContent: {
    padding: 16,
  },
  orderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 2,
  },
  cardImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
    marginRight: 14,
  },
  cardEmoji: {
    fontSize: 36,
    marginRight: 14,
    padding: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
  },
  cardInfo: {
    flex: 1,
    paddingRight: 8,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  restaurantName: {
    fontSize: 15,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 8,
  },
  orderPrice: {
    fontSize: 15,
  },
  itemsSummary: {
    fontSize: 13,
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 11,
    marginBottom: 8,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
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
