import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Pressable, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/useAuthStore';
import { Colors } from '../../constants/theme';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { IconSymbol } from '../../components/ui/icon-symbol';

export default function LoginScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const login = useAuthStore((state) => state.login);

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    if (phone.trim() === '' || password.trim() === '') {
      alert('Vui lòng nhập đầy đủ thông tin!');
      return;
    }
    // Simulate API Login
    login(
      {
        id: 'user-123',
        fullName: 'Bun Pun',
        email: 'bunpun@example.com',
        phone: phone,
        role: 'CUSTOMER',
      },
      'mock-jwt-token'
    );
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Pressable 
            style={styles.skipButton} 
            onPress={() => {
              login(
                {
                  id: 'guest-123',
                  fullName: 'Khách hàng',
                  email: 'khach@example.com',
                  phone: '0999999999',
                  role: 'CUSTOMER',
                },
                'guest-token'
              );
              router.replace('/(tabs)');
            }}
          >
            <Text style={[styles.skipText, { color: colors.textSecondary }]}>Bỏ qua</Text>
          </Pressable>

          <View style={styles.headerContainer}>
            <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
              <IconSymbol name="house.fill" size={32} color="#FFFFFF" />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>Đăng Nhập</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Chào mừng bạn! Đăng nhập để thưởng thức vô vàn món ngon ưu đãi.
            </Text>
          </View>

          <View style={styles.formContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Số điện thoại / Email</Text>
            <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <IconSymbol name="person.crop.circle.fill" size={20} color={colors.icon} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="Nhập số điện thoại hoặc email"
                placeholderTextColor={colors.icon}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>

            <Text style={[styles.inputLabel, { color: colors.text }]}>Mật khẩu</Text>
            <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <IconSymbol name="chevron.right" size={20} color={colors.icon} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="Nhập mật khẩu của bạn"
                placeholderTextColor={colors.icon}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            <Pressable style={styles.forgotContainer} onPress={() => router.push('/(auth)/otp')}>
              <Text style={[styles.forgotText, { color: colors.primary }]}>Quên mật khẩu?</Text>
            </Pressable>

            <Pressable style={[styles.button, { backgroundColor: colors.primary }]} onPress={handleLogin}>
              <Text style={styles.buttonText}>Đăng Nhập</Text>
            </Pressable>
          </View>

          <View style={styles.footerContainer}>
            <Text style={[styles.footerText, { color: colors.textSecondary }]}>Chưa có tài khoản? </Text>
            <Pressable onPress={() => router.push('/(auth)/register')}>
              <Text style={[styles.registerText, { color: colors.primary }]}>Đăng ký ngay</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 40,
    justifyContent: 'center',
  },
  skipButton: {
    alignSelf: 'flex-end',
    padding: 8,
    marginBottom: 20,
  },
  skipText: {
    fontSize: 15,
    fontWeight: '600',
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 36,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#FF4B5A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 16,
  },
  formContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    height: 52,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 15,
  },
  forgotContainer: {
    alignSelf: 'flex-end',
    marginBottom: 28,
  },
  forgotText: {
    fontSize: 14,
    fontWeight: '600',
  },
  button: {
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    fontSize: 14,
  },
  registerText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
});
