import { requestApi } from './apiClient';

export interface OrderItemInput {
  item_id: string;
  quantity: number;
}

export interface DeliveryAddressInput {
  address_line: string;
  lat: number;
  lng: number;
}

export interface CreateOrderRequest {
  restaurant_id: string;
  items: OrderItemInput[];
  delivery_address: DeliveryAddressInput;
  special_instructions?: string;
}

export const orderService = {
  createOrder: async (payload: CreateOrderRequest, token: string): Promise<string | null> => {
    const result = await requestApi<any>('/api/v1/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
      token,
    });

    if (result.success && result.data?.orderId) {
      return result.data.orderId;
    }
    console.warn('[orderService] createOrder failed:', result.error);
    return null;
  },

  getOrderStatus: async (orderId: string, token?: string): Promise<any> => {
    const result = await requestApi<any>(`/api/v1/orders/${orderId}`, {
      token,
    });
    if (result.success && result.data) {
      return result.data;
    }
    return null;
  },
};
