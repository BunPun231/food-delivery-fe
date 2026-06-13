import React, { useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, Modal, TextInput, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore, Address } from '../store/useAuthStore';
import { Colors } from '../constants/theme';
import { useColorScheme } from '../hooks/use-color-scheme';
import { IconSymbol } from '../components/ui/icon-symbol';

export default function ModalScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { addresses, selectedAddress, setSelectedAddress, addAddress } = useAuthStore();

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newAddressLine, setNewAddressLine] = useState('');

  const handleSelectAddress = (address: any) => {
    setSelectedAddress(address);
    router.back();
  };

  const handleAddAddress = () => {
    if (!newLabel || !newAddressLine) {
      alert('Vui lòng điền đầy đủ nhãn và địa chỉ chi tiết!');
      return;
    }

    const newAddr: Address = {
      id: `addr-${Date.now()}`,
      label: newLabel,
      addressLine: newAddressLine,
      lat: 10.7624,
      lng: 106.6812,
      isDefault: false,
    };

    addAddress(newAddr);
    setSelectedAddress(newAddr); // Auto-select the newly added address
    setNewLabel('');
    setNewAddressLine('');
    setAddModalVisible(false);
    router.back(); // Automatically go back to checkout / home immediately
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* CUSTOM HEADER CLOSE BUTTON */}
      <View style={[styles.headerBar, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Chọn địa chỉ giao hàng</Text>
        <Pressable onPress={() => router.back()} style={styles.closeButton}>
          <Text style={{ color: colors.primary, fontWeight: 'bold', fontSize: 16 }}>Đóng</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Vui lòng chọn địa chỉ nhận đồ ăn của bạn để chúng tôi tính toán chi phí chính xác nhất.
        </Text>

        {addresses.map((address) => {
          const isSelected = selectedAddress?.id === address.id;
          return (
            <Pressable
              key={address.id}
              style={[
                styles.addressCard,
                {
                  backgroundColor: colors.card,
                  borderColor: isSelected ? colors.primary : colors.border,
                },
              ]}
              onPress={() => handleSelectAddress(address)}
            >
              <View style={[styles.iconContainer, { backgroundColor: isSelected ? 'rgba(255, 75, 90, 0.15)' : 'rgba(100, 116, 139, 0.1)' }]}>
                <IconSymbol
                  name={address.label === 'Nhà riêng' ? 'house.fill' : 'building.2.fill'}
                  size={22}
                  color={isSelected ? colors.primary : colors.icon}
                />
              </View>
              <View style={styles.addressInfo}>
                <Text style={[styles.addressLabel, { color: colors.text }]}>
                  {address.label}
                </Text>
                <Text style={[styles.addressText, { color: colors.textSecondary }]} numberOfLines={2}>
                  {address.addressLine}
                </Text>
              </View>
              {isSelected && (
                <View style={styles.checkIcon}>
                  <IconSymbol name="checkmark.circle.fill" size={22} color={colors.primary} />
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.card }]}>
        <Pressable
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => setAddModalVisible(true)}
        >
          <Text style={styles.addButtonText}>Thêm địa chỉ mới</Text>
        </Pressable>
      </View>

      {/* ADD ADDRESS MODAL */}
      <Modal visible={addModalVisible} animationType="slide" transparent>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.modalBackdrop}>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={{ width: '100%' }}
            >
              <View style={[styles.modalContainer, { backgroundColor: colors.card }]}>
                <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, { color: colors.text }]}>Thêm địa chỉ mới</Text>
                  <Pressable onPress={() => setAddModalVisible(false)}>
                    <Text style={{ color: colors.primary, fontWeight: 'bold' }}>Hủy</Text>
                  </Pressable>
                </View>

                <View style={styles.modalForm}>
                  <Text style={[styles.inputLabel, { color: colors.text }]}>Nhãn địa chỉ (ví dụ: Nhà riêng, Công ty...)</Text>
                  <TextInput
                    style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                    placeholder="Nhà riêng, Công ty, Trường học..."
                    placeholderTextColor={colors.icon}
                    value={newLabel}
                    onChangeText={setNewLabel}
                  />

                  <Text style={[styles.inputLabel, { color: colors.text, marginTop: 16 }]}>Địa chỉ chi tiết</Text>
                  <TextInput
                    style={[styles.input, { color: colors.text, borderColor: colors.border, height: 80 }]}
                    placeholder="Số nhà, tên đường, phường, quận..."
                    placeholderTextColor={colors.icon}
                    value={newAddressLine}
                    onChangeText={setNewAddressLine}
                    multiline
                  />

                  <Pressable style={[styles.saveButton, { backgroundColor: colors.primary }]} onPress={handleAddAddress}>
                    <Text style={styles.saveButtonText}>Lưu Địa Chỉ</Text>
                  </Pressable>
                </View>
              </View>
            </KeyboardAvoidingView>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 4,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 24,
    lineHeight: 20,
  },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    marginBottom: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  addressInfo: {
    flex: 1,
    paddingRight: 8,
  },
  addressLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  addressText: {
    fontSize: 13,
    lineHeight: 18,
  },
  checkIcon: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopWidth: 1,
  },
  addButton: {
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalForm: {
    marginTop: 8,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    height: 44,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  saveButton: {
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
