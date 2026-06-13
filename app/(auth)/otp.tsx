import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, Pressable, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuthStore } from '../../store/useAuthStore';
import { Colors } from '../../constants/theme';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { IconSymbol } from '../../components/ui/icon-symbol';

export default function OtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const login = useAuthStore((state) => state.login);

  const [otpCode, setOtpCode] = useState('');
  const [timer, setTimer] = useState(60);

  useEffect(() => {
    let interval: any;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleVerify = () => {
    if (otpCode.length < 4) {
      alert('Vui lòng nhập đầy đủ mã OTP (4 chữ số giả lập)!');
      return;
    }

    // Mock successful OTP verification, log user in
    const phone = (params.phone as string) || '0987654321';
    const name = (params.fullName as string) || 'Bun Pun';
    const email = (params.email as string) || 'bunpun@example.com';

    login(
      {
        id: 'user-123',
        fullName: name,
        email: email,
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
        style={{ flex: 1, paddingHorizontal: 24 }}
      >
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={28} color={colors.text} />
        </Pressable>

        <View style={styles.headerContainer}>
          <Text style={[styles.title, { color: colors.text }]}>Xác thực OTP</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Vui lòng nhập mã OTP gồm 4 chữ số được gửi tới số điện thoại của bạn.
          </Text>
        </View>

        <View style={styles.otpInputContainer}>
          <TextInput
            style={[
              styles.hiddenInput,
              {
                color: colors.text,
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
            placeholder="Nhập 4 số"
            placeholderTextColor={colors.icon}
            value={otpCode}
            onChangeText={(text) => setOtpCode(text.replace(/[^0-9]/g, '').slice(0, 4))}
            keyboardType="number-pad"
            maxLength={4}
          />
          <View style={styles.otpBoxesWrapper}>
            {[0, 1, 2, 3].map((index) => {
              const char = otpCode[index] || '';
              return (
                <View
                  key={index}
                  style={[
                    styles.otpBox,
                    {
                      backgroundColor: colors.card,
                      borderColor: char ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.otpText, { color: colors.text }]}>{char}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.actionContainer}>
          <Pressable
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={handleVerify}
          >
            <Text style={styles.buttonText}>Xác Minh</Text>
          </Pressable>

          <View style={styles.resendContainer}>
            {timer > 0 ? (
              <Text style={[styles.timerText, { color: colors.textSecondary }]}>
                Gửi lại mã sau {timer}s
              </Text>
            ) : (
              <Pressable onPress={() => setTimer(60)}>
                <Text style={[styles.resendLink, { color: colors.primary }]}>Gửi lại mã OTP</Text>
              </Pressable>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButton: {
    alignSelf: 'flex-start',
    padding: 8,
    marginTop: 12,
    marginBottom: 20,
    marginLeft: -8,
  },
  headerContainer: {
    marginBottom: 36,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  otpInputContainer: {
    alignItems: 'center',
    marginBottom: 36,
  },
  hiddenInput: {
    width: '100%',
    height: 52,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  otpBoxesWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '80%',
  },
  otpBox: {
    width: 52,
    height: 52,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpText: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  actionContainer: {
    marginTop: 10,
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
  resendContainer: {
    alignItems: 'center',
    marginTop: 24,
  },
  timerText: {
    fontSize: 14,
  },
  resendLink: {
    fontSize: 14,
    fontWeight: 'bold',
  },
});
