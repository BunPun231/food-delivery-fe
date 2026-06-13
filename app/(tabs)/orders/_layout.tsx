import { Stack } from 'expo-router';

export default function OrdersLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen 
        name="[id]" 
        options={{ 
          title: 'Chi tiết hóa đơn',
          headerBackTitle: 'Quay lại',
          headerShown: true 
        }} 
      />
    </Stack>
  );
}
