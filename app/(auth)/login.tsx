import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Pressable, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/useAuthStore';
import { Colors } from '../../constants/theme';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { IconSymbol } from '../../components/ui/icon-symbol';
import { API_BASE_URL } from '../../services/apiClient';

export default function LoginScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const login = useAuthStore((state) => state.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async () => {
    if (email.trim() === '' || password.trim() === '') {
      setErrorMsg('Vui lòng nhập đầy đủ email và mật khẩu!');
      return;
    }
    setIsLoading(true);
    setErrorMsg('');
    try {
      console.log('[Login] Attempting to login with:', email.trim());
      const url = `${API_BASE_URL}/api/v1/auth/login`;
      console.log('[Login] API URL:', url);
      
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      
      console.log('[Login] Response status:', res.status);
      const text = await res.text();
      console.log('[Login] Response body:', text);
      
      let json;
      try {
        json = JSON.parse(text);
      } catch (e) {
        console.error('[Login] JSON parse error', e);
        throw new Error('Invalid JSON from server');
      }

      if (!res.ok || !json.success) {
        console.warn('[Login] Login failed by server:', json);
        const msg = json?.error?.message ?? 'Email hoặc mật khẩu không đúng.';
        setErrorMsg(msg);
        alert('Lỗi đăng nhập: ' + msg);
        return;
      }
      
      console.log('[Login] Login success, parsing token...');
      const { access_token, user_id } = json.data;
      
      // Decode JWT to get role safely
      const parts = access_token.split('.');
      let payload: any = {};
      try {
        payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      } catch (e) {
        console.error('[Login] Token decode error', e);
      }
      
      login(
        {
          id: user_id ?? payload.sub ?? 'unknown',
          fullName: payload.name ?? email.split('@')[0],
          email: payload.email ?? email,
          phone: '',
          role: payload.role ?? 'CUSTOMER',
        } as any,
        access_token
      );
      console.log('[Login] User stored in Zustand, redirecting...');
      router.replace('/(tabs)');
    } catch (err: any) {
      console.error('[Login] Exception caught:', err);
      setErrorMsg('Không thể kết nối đến máy chủ. ' + err?.message);
      alert('Lỗi mạng hoặc server: ' + err?.message);
    } finally {
      setIsLoading(false);
    }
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
            <Text style={[styles.inputLabel, { color: colors.text }]}>Email</Text>
            <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <IconSymbol name="person.crop.circle.fill" size={20} color={colors.icon} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="Nhập email của bạn"
                placeholderTextColor={colors.icon}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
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

            {errorMsg !== '' && (
              <Text style={{ color: '#EF4444', fontSize: 13, marginBottom: 12, textAlign: 'center' }}>
                {errorMsg}
              </Text>
            )}

            <Pressable style={[styles.button, { backgroundColor: isLoading ? colors.border : colors.primary }]} onPress={handleLogin} disabled={isLoading}>
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Đăng Nhập</Text>
              )}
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
