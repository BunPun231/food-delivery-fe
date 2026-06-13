import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, TextInput, Modal, SafeAreaView, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore, Address } from '../../../store/useAuthStore';
import { Colors } from '../../../constants/theme';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { IconSymbol } from '../../../components/ui/icon-symbol';

export default function AddressesScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { addresses, addAddress, removeAddress, selectedAddress, setSelectedAddress } = useAuthStore();

  const [modalVisible, setModalVisible] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newAddressLine, setNewAddressLine] = useState('');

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
      isDefault: addresses.length === 0, // Set default if it's the first address
    };

    addAddress(newAddr);
    setSelectedAddress(newAddr); // Select newly added address immediately
    setNewLabel('');
    setNewAddressLine('');
    setModalVisible(false);
    router.back(); // Automatically go back
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Danh sách địa chỉ của bạn</Text>
        
        {addresses.map((item) => {
          const isSelected = selectedAddress?.id === item.id;
          return (
            <View
              key={item.id}
              style={[
                styles.addressCard,
                {
                  backgroundColor: colors.card,
                  borderColor: isSelected ? colors.primary : colors.border,
                },
              ]}
            >
              <Pressable 
                style={styles.addressSelectArea} 
                onPress={() => {
                  setSelectedAddress(item);
                  router.back(); // Automatically go back to previous screen
                }}
              >
                <View style={[styles.iconCircle, { backgroundColor: isSelected ? 'rgba(255, 75, 90, 0.15)' : 'rgba(100, 116, 139, 0.1)' }]}>
                  <IconSymbol
                    name={item.label === 'Nhà riêng' ? 'house.fill' : 'building.2.fill'}
                    size={22}
                    color={isSelected ? colors.primary : colors.icon}
                  />
                </View>
                <View style={styles.addressInfo}>
                  <Text style={[styles.addressLabel, { color: colors.text }]}>
                    {item.label} {item.isDefault && <Text style={{ color: colors.primary, fontSize: 11 }}>(Mặc định)</Text>}
                  </Text>
                  <Text style={[styles.addressLineText, { color: colors.textSecondary }]} numberOfLines={2}>
                    {item.addressLine}
                  </Text>
                </View>
              </Pressable>

              <Pressable style={styles.deleteButton} onPress={() => removeAddress(item.id)}>
                <IconSymbol name="trash" size={20} color={colors.primary} />
              </Pressable>
            </View>
          );
        })}
      </ScrollView>

      {/* FOOTER BUTTON */}
      <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.card }]}>
        <Pressable style={[styles.addButton, { backgroundColor: colors.primary }]} onPress={() => setModalVisible(true)}>
          <IconSymbol name="plus" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
          <Text style={styles.addButtonText}>Thêm địa chỉ mới</Text>
        </Pressable>
      </View>

      {/* ADD ADDRESS MODAL */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.modalBackdrop}>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={{ width: '100%' }}
            >
              <View style={[styles.modalContainer, { backgroundColor: colors.card }]}>
                <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, { color: colors.text }]}>Thêm địa chỉ mới</Text>
                  <Pressable onPress={() => setModalVisible(false)}>
                    <Text style={{ color: colors.primary, fontWeight: 'bold' }}>Hủy</Text>
                  </Pressable>
                </View>

                <View style={styles.modalForm}>
                  <Text style={[styles.inputLabel, { color: colors.text }]}>Nhãn địa chỉ (ví dụ: Nhà riêng, Công ty...)</Text>
                  <TextInput
                    style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                    placeholder="Nhà riêng, Cơ quan..."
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    marginBottom: 12,
  },
  addressSelectArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  addressInfo: {
    flex: 1,
    paddingRight: 8,
  },
  addressLabel: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  addressLineText: {
    fontSize: 13,
    lineHeight: 18,
  },
  deleteButton: {
    padding: 8,
    marginLeft: 4,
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
    flexDirection: 'row',
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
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
