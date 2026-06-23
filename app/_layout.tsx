import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments, useRootNavigationState } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuthStore } from '../store/useAuthStore';

export const unstable_settings = {
  // Ensure that reload on sub-routes returns to the tabs screen properly
  initialRouteName: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const token = useAuthStore((state) => state.token);
  const segments = useSegments();
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();

  useEffect(() => {
    // Wait for navigation state to be initialized
    if (!rootNavigationState?.key) return;

    const timer = setTimeout(() => {
      const inAuthGroup = segments[0] === '(auth)';
      const inProtectedGroup = !inAuthGroup; // Everything outside (auth) requires login

      if (!token && inProtectedGroup) {
        // Not logged in and trying to access a protected route → redirect to login
        router.replace('/(auth)/login');
      } else if (token && inAuthGroup) {
        // Already logged in but on auth screen → redirect to home
        router.replace('/(tabs)');
      }
    }, 50); // Small delay to allow Zustand persist rehydration

    return () => clearTimeout(timer);
  }, [token, segments, rootNavigationState?.key]);

  return (
    <ThemeProvider value={DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(restaurant)" options={{ headerShown: false }} />
        <Stack.Screen name="(cart)" options={{ headerShown: false }} />
        <Stack.Screen name="(delivery)" options={{ headerShown: false }} />
        <Stack.Screen name="search" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen 
          name="modal" 
          options={{ 
            presentation: 'modal', 
            headerShown: true, 
            title: 'Chọn địa chỉ giao hàng',
            headerStyle: {
              backgroundColor: '#FFFFFF',
            },
            headerTintColor: '#1E293B',
          }} 
        />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
