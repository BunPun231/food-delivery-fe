import { Stack } from 'expo-router';

export default function ProfileLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen 
        name="addresses" 
        options={{ 
          title: 'Địa chỉ đã lưu',
          headerBackTitle: 'Quay lại',
          headerShown: true 
        }} 
      />
      <Stack.Screen 
        name="edit-profile" 
        options={{ 
          title: 'Chỉnh sửa trang cá nhân',
          headerBackTitle: 'Quay lại',
          headerShown: true 
        }} 
      />
    </Stack>
  );
}
