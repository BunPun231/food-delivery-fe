import { requestApi } from './apiClient';

export interface RestaurantSummary {
  id: string;
  name: string;
  address_line: string;
  cuisine_types: string[];
  avg_rating: number;
  is_active: boolean;
  image_url: string;
  // Extra fields for UI display
  distance_km?: number;
  delivery_time_mins?: number;
  delivery_fee?: number;
  promo_text?: string;
}

export interface Banner {
  id: string;
  title: string;
  desc: string;
  color: string;
  image_url: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  bg_color: string;
}

const MOCK_BANNERS: Banner[] = [
  {
    id: 'b1',
    title: 'Freeship Mọi Nơi',
    desc: 'Nhập mã SHIPFREE - Giảm tới 30K',
    color: '#FF4B5A',
    image_url: 'https://images.unsplash.com/photo-1511495366194-31561af5b3d7?q=80&w=1170&auto=format&fit=crop'
  },
  {
    id: 'b2',
    title: 'Siêu Tiệc Thứ 3',
    desc: 'Đồng giá món ngon chỉ từ 9K',
    color: '#FFA21A',
    image_url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80'
  },
];

const MOCK_CATEGORIES: Category[] = [
  { id: 'cat1', name: 'Cơm tấm', icon: 'fork.knife', bg_color: 'rgba(255, 75, 90, 0.1)' },
  { id: 'cat2', name: 'Trà sữa', icon: 'cup.and.saucer.fill', bg_color: 'rgba(255, 162, 26, 0.1)' },
  { id: 'cat3', name: 'Gà rán', icon: 'takeoutbag.and.cup.and.straw.fill', bg_color: 'rgba(16, 185, 129, 0.1)' },
  { id: 'cat4', name: 'Pizza', icon: 'pizza', bg_color: 'rgba(59, 130, 246, 0.1)' },
];

export const restaurantService = {
  getBannerCarousel: async (): Promise<Banner[]> => {
    return MOCK_BANNERS;
  },

  getCategories: async (): Promise<Category[]> => {
    return MOCK_CATEGORIES;
  },

  /**
   * Fetch paginated restaurant list.
   * Requires auth token - Kong Gateway enforces JWT validation.
   */
  getRecommendedRestaurants: async (page = 0, size = 10, token?: string): Promise<RestaurantSummary[]> => {
    const result = await requestApi<RestaurantSummary[]>(
      `/api/v1/restaurants?page=${page}&size=${size}`,
      { token }
    );
    if (result.success && result.data) {
      return result.data.map((r: any) => ({
        ...r,
        distance_km: r.distance_km ?? 1.5,
        delivery_time_mins: r.delivery_time_mins ?? 20,
        delivery_fee: r.delivery_fee ?? 15000,
        promo_text: 'Freeship đơn 100K',
      }));
    }
    console.warn('[restaurantService] getRecommendedRestaurants failed:', result.error, result.statusCode);
    return [];
  },

  getRestaurantById: async (id: string, token?: string): Promise<RestaurantSummary | null> => {
    const result = await requestApi<RestaurantSummary>(`/api/v1/restaurants/${id}`, { token });
    if (result.success && result.data) {
      return {
        ...result.data,
        distance_km: 1.5,
        delivery_time_mins: 20,
        delivery_fee: 15000,
        promo_text: 'Freeship đơn 100K',
      };
    }
    return null;
  },

  getMenu: async (id: string, token?: string): Promise<any> => {
    const result = await requestApi<any>(`/api/v1/restaurants/${id}/menu`, { token });
    if (result.success && result.data) {
      return result.data;
    }
    return null;
  },
};
