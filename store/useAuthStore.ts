import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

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

const DEFAULT_ADDRESSES: Address[] = [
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
];

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      addresses: DEFAULT_ADDRESSES,
      selectedAddress: DEFAULT_ADDRESSES[0],

      login: (user, token) => set({ user, token }),
      logout: () => set({ user: null, token: null }),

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
            if (a.id === id) return { ...a, ...updated };
            if (updated.isDefault) return { ...a, isDefault: false };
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
    }),
    {
      name: 'food-delivery-auth',
      // Use sessionStorage so token survives hot-reload but clears on browser close
      storage: createJSONStorage(() =>
        typeof window !== 'undefined'
          ? window.sessionStorage
          : ({
              getItem: () => null,
              setItem: () => {},
              removeItem: () => {},
            } as any)
      ),
      // Only persist user and token (not the whole state for security)
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        addresses: state.addresses,
        selectedAddress: state.selectedAddress,
      }),
    }
  )
);
