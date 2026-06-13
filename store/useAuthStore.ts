import { create } from 'zustand';

export interface Address {
  id: string;
  label: string;
  addressLine: string;
  lat: number;
  lng: number;
  isDefault: boolean;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'CUSTOMER' | 'DRIVER' | 'RESTAURANT_OWNER' | 'ADMIN';
}

interface AuthState {
  user: User | null;
  token: string | null;
  addresses: Address[];
  selectedAddress: Address | null;
  login: (user: User, token: string) => void;
  logout: () => void;
  setAddresses: (addresses: Address[]) => void;
  addAddress: (address: Address) => void;
  updateAddress: (id: string, updated: Partial<Address>) => void;
  removeAddress: (id: string) => void;
  setSelectedAddress: (address: Address) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  addresses: [
    {
      id: 'addr-1',
      label: 'Nhà riêng',
      addressLine: '123 Đường Nguyễn Văn Cừ, Quận 5, TP. Hồ Chí Minh',
      lat: 10.7624,
      lng: 106.6812,
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'Văn phòng',
      addressLine: 'Tòa nhà Bitexco, 2 Hải Triều, Bến Nghé, Quận 1, TP. Hồ Chí Minh',
      lat: 10.7716,
      lng: 106.7044,
      isDefault: false,
    },
    {
      id: 'addr-3',
      label: 'Khu ký túc xá',
      addressLine: 'Đường Tạ Quang Bửu, Khu phố 6, Linh Trung, Thủ Đức, TP. Hồ Chí Minh',
      lat: 10.8782,
      lng: 106.8062,
      isDefault: false,
    },
    {
      id: 'addr-4',
      label: 'Chung cư Sunrise City',
      addressLine: '23 Nguyễn Hữu Thọ, Tân Hưng, Quận 7, TP. Hồ Chí Minh',
      lat: 10.7412,
      lng: 106.7015,
      isDefault: false,
    },
  ],
  selectedAddress: {
    id: 'addr-1',
    label: 'Nhà riêng',
    addressLine: '123 Đường Nguyễn Văn Cừ, Quận 5, TP. Hồ Chí Minh',
    lat: 10.7624,
    lng: 106.6812,
    isDefault: true,
  },
  login: (user, token) => set({ user, token }),
  logout: () => set({ user: null, token: null, addresses: [], selectedAddress: null }),
  setAddresses: (addresses) => {
    const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0] || null;
    set({ addresses, selectedAddress: defaultAddr });
  },
  addAddress: (address) =>
    set((state) => {
      const newAddresses = address.isDefault
        ? state.addresses.map((a) => ({ ...a, isDefault: false })).concat(address)
        : state.addresses.concat(address);
      const newSelected = address.isDefault ? address : state.selectedAddress;
      return { addresses: newAddresses, selectedAddress: newSelected || address };
    }),
  updateAddress: (id, updated) =>
    set((state) => {
      const newAddresses = state.addresses.map((a) => {
        if (a.id === id) {
          return { ...a, ...updated };
        }
        if (updated.isDefault) {
          return { ...a, isDefault: false };
        }
        return a;
      });
      const updatedItem = newAddresses.find((a) => a.id === id) || null;
      return {
        addresses: newAddresses,
        selectedAddress: updatedItem?.isDefault ? updatedItem : state.selectedAddress,
      };
    }),
  removeAddress: (id) =>
    set((state) => {
      const newAddresses = state.addresses.filter((a) => a.id !== id);
      const wasSelected = state.selectedAddress?.id === id;
      const newSelected = wasSelected
        ? newAddresses.find((a) => a.isDefault) || newAddresses[0] || null
        : state.selectedAddress;
      return { addresses: newAddresses, selectedAddress: newSelected };
    }),
  setSelectedAddress: (address) => set({ selectedAddress: address }),
}));
