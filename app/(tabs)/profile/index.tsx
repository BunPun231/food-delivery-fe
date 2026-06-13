import React from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../../store/useAuthStore';
import { Colors } from '../../../constants/theme';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { IconSymbol } from '../../../components/ui/icon-symbol';

export default function ProfileScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* PROFILE HEADER */}
        {user ? (
          <View style={[styles.profileHeader, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
            <View style={[styles.avatarCircle, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarLetter}>
                {user.fullName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.userTextInfo}>
              <Text style={[styles.userName, { color: colors.text }]}>{user.fullName}</Text>
              <Text style={[styles.userPhone, { color: colors.textSecondary }]}>{user.phone}</Text>
              <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{user.email}</Text>
            </View>
          </View>
        ) : (
          <View style={[styles.profileHeader, { backgroundColor: colors.card, borderBottomColor: colors.border, alignItems: 'center' }]}>
            <View style={[styles.avatarCircle, { backgroundColor: '#94A3B8' }]}>
              <IconSymbol name="person.crop.circle.fill" size={40} color="#FFFFFF" />
            </View>
            <Text style={[styles.userName, { color: colors.text, marginTop: 12, marginBottom: 8 }]}>
              Khách vãng lai
            </Text>
            <Pressable
              style={[styles.loginButton, { backgroundColor: colors.primary }]}
              onPress={() => router.push('/(auth)/login')}
            >
              <Text style={styles.loginButtonText}>Đăng Nhập / Đăng Ký</Text>
            </Pressable>
          </View>
        )}

        {/* MENU OPTIONS */}
        <View style={styles.menuContainer}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Tài khoản của tôi</Text>

          <Pressable
            style={[styles.menuItem, { backgroundColor: colors.card, borderBottomColor: colors.border }]}
            onPress={() => (user ? router.push('/(tabs)/profile/edit-profile') : router.push('/(auth)/login'))}
          >
            <IconSymbol name="person.crop.circle.fill" size={22} color={colors.primary} style={styles.menuIcon} />
            <Text style={[styles.menuText, { color: colors.text }]}>Chỉnh sửa trang cá nhân</Text>
            <IconSymbol name="chevron.right" size={18} color={colors.icon} />
          </Pressable>

          <Pressable
            style={[styles.menuItem, { backgroundColor: colors.card, borderBottomColor: colors.border }]}
            onPress={() => (user ? router.push('/(tabs)/profile/addresses') : router.push('/(auth)/login'))}
          >
            <IconSymbol name="location.fill" size={22} color={colors.primary} style={styles.menuIcon} />
            <Text style={[styles.menuText, { color: colors.text }]}>Địa chỉ đã lưu</Text>
            <IconSymbol name="chevron.right" size={18} color={colors.icon} />
          </Pressable>

          <Pressable
            style={[styles.menuItem, { backgroundColor: colors.card, borderBottomColor: colors.border }]}
            onPress={() => alert('Chức năng đang phát triển!')}
          >
            <IconSymbol name="cart.fill" size={22} color={colors.primary} style={styles.menuIcon} />
            <Text style={[styles.menuText, { color: colors.text }]}>Phương thức thanh toán</Text>
            <IconSymbol name="chevron.right" size={18} color={colors.icon} />
          </Pressable>
        </View>

        <View style={styles.menuContainer}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Hỗ trợ</Text>

          <Pressable
            style={[styles.menuItem, { backgroundColor: colors.card, borderBottomColor: colors.border }]}
            onPress={() => alert('Trung tâm Trợ giúp: 1900 xxxx')}
          >
            <IconSymbol name="paperplane.fill" size={22} color={colors.icon} style={styles.menuIcon} />
            <Text style={[styles.menuText, { color: colors.text }]}>Trung tâm trợ giúp</Text>
            <IconSymbol name="chevron.right" size={18} color={colors.icon} />
          </Pressable>

          <Pressable
            style={[styles.menuItem, { backgroundColor: colors.card, borderBottomColor: colors.border }]}
            onPress={() => alert('Quy chế hoạt động ứng dụng đặt đồ ăn')}
          >
            <IconSymbol name="doc.text.fill" size={22} color={colors.icon} style={styles.menuIcon} />
            <Text style={[styles.menuText, { color: colors.text }]}>Chính sách & Quy định</Text>
            <IconSymbol name="chevron.right" size={18} color={colors.icon} />
          </Pressable>
        </View>

        {user && (
          <Pressable style={styles.logoutButton} onPress={handleLogout}>
            <IconSymbol name="trash" size={20} color={colors.primary} style={{ marginRight: 8 }} />
            <Text style={[styles.logoutText, { color: colors.primary }]}>Đăng Xuất</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  profileHeader: {
    flexDirection: 'row',
    padding: 24,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  avatarCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
  },
  userTextInfo: {
    marginLeft: 16,
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  userPhone: {
    fontSize: 14,
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 13,
  },
  loginButton: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 8,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  menuContainer: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 0.5,
    borderRadius: 12,
    marginBottom: 8,
  },
  menuIcon: {
    marginRight: 16,
  },
  menuText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginTop: 32,
    marginBottom: 40,
    marginHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FF4B5A',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
