import { requestApi } from './apiClient';

export interface RestaurantSummary {
  id: string;
  name: string;
  address_line: string;
  cuisine_types: string[];
  avg_rating: number;
  is_active: boolean;
  image_url: string;
  // Extra fields for UI optimization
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
  icon: string; // SF Symbol key name
  bg_color: string; // 10% opacity background color for visual styling
}

const MOCK_BANNERS: Banner[] = [
  {
    id: 'b1',
    title: 'Freeship Mọi Nơi',
    desc: 'Nhập mã SHIPFREE - Giảm tới 30K',
    color: '#FF4B5A',
    image_url: 'https://images.unsplash.com/photo-1511495366194-31561af5b3d7?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'
  },
  {
    id: 'b2',
    title: 'Siêu Tiệc Thứ 3',
    desc: 'Đồng giá món ngon chỉ từ 9K',
    color: '#FFA21A',
    image_url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'b3',
    title: 'Cuối Tuần Bùng Nổ',
    desc: 'Mua 1 Tặng 1 nhiều món ngon',
    color: '#10B981',
    image_url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80'
  },
];

const MOCK_CATEGORIES: Category[] = [
  { id: 'cat1', name: 'Cơm tấm', icon: 'fork.knife', bg_color: 'rgba(255, 75, 90, 0.1)' },
  { id: 'cat2', name: 'Trà sữa', icon: 'cup.and.saucer.fill', bg_color: 'rgba(255, 162, 26, 0.1)' },
  { id: 'cat3', name: 'Gà rán', icon: 'takeoutbag.and.cup.and.straw.fill', bg_color: 'rgba(16, 185, 129, 0.1)' },
  { id: 'cat4', name: 'Pizza', icon: 'pizza', bg_color: 'rgba(59, 130, 246, 0.1)' },
  { id: 'cat5', name: 'Bún, Phở', icon: 'ramen', bg_color: 'rgba(139, 92, 246, 0.1)' },
  { id: 'cat6', name: 'Đồ ăn vặt', icon: 'icecream', bg_color: 'rgba(236, 72, 153, 0.1)' },
  { id: 'cat7', name: 'Bánh mì', icon: 'bread', bg_color: 'rgba(20, 184, 166, 0.1)' },
  { id: 'cat8', name: 'Freeship', icon: 'moped.fill', bg_color: 'rgba(245, 158, 11, 0.1)' },
];

const MOCK_RESTAURANTS: RestaurantSummary[] = [
  {
    id: '1',
    name: 'Cơm Tấm Bụi Sài Gòn',
    address_line: '100 Nguyễn Thị Thập, Quận 7, TP. HCM',
    cuisine_types: ['Cơm tấm', 'Món Việt'],
    avg_rating: 4.8,
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
    distance_km: 1.2,
    delivery_time_mins: 20,
    delivery_fee: 15000,
    promo_text: 'Freeship đơn 100K'
  },
  {
    id: '2',
    name: 'Phúc Long Coffee & Tea',
    address_line: '34 Lê Lợi, Quận 1, TP. HCM',
    cuisine_types: ['Đồ uống', 'Trà sữa'],
    avg_rating: 4.7,
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?auto=format&fit=crop&w=600&q=80',
    distance_km: 0.8,
    delivery_time_mins: 15,
    delivery_fee: 10000,
    promo_text: 'Giảm 20%'
  },
  {
    id: '3',
    name: 'Gà Rán Popeyes - Nguyễn Thị Thập',
    address_line: '221 Nguyễn Thị Thập, Quận 7, TP. HCM',
    cuisine_types: ['Gà rán', 'Món Mỹ'],
    avg_rating: 4.5,
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=600&q=80',
    distance_km: 2.5,
    delivery_time_mins: 25,
    delivery_fee: 18000,
    promo_text: 'Mua 1 tặng 1'
  },
  {
    id: '4',
    name: 'Pizza Company - Quận 7',
    address_line: '456 Huỳnh Tấn Phát, Quận 7, TP. HCM',
    cuisine_types: ['Pizza', 'Món Ý'],
    avg_rating: 4.6,
    is_active: true,
    image_url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
    distance_km: 3.0,
    delivery_time_mins: 30,
    delivery_fee: 22000,
    promo_text: 'Freeship 0đ'
  },
];

export const restaurantService = {
  getBannerCarousel: async (): Promise<Banner[]> => {
    // Real path could be /api/v1/banners (or mock fallback)
    const result = await requestApi<Banner[]>('/api/v1/banners');
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(result.success && result.data ? result.data : MOCK_BANNERS);
      }, 500);
    });
  },

  getCategories: async (): Promise<Category[]> => {
    // Real path could be /api/v1/restaurants/categories
    const result = await requestApi<Category[]>('/api/v1/restaurants/categories');
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(result.success && result.data ? result.data : MOCK_CATEGORIES);
      }, 500);
    });
  },

  getRecommendedRestaurants: async (): Promise<RestaurantSummary[]> => {
    // Real path /api/v1/restaurants as defined in OpenAPI spec
    const result = await requestApi<RestaurantSummary[]>('/api/v1/restaurants');
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(result.success && result.data ? result.data : MOCK_RESTAURANTS);
      }, 500);
    });
  },
};
