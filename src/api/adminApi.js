import api from './axiosInstance';

export const adminApi = {
  /** Ana KPI'lar */
  getDashboard: () =>
    api.get('/api/admin/dashboard'),

  /** Uyarılar (bekleyen bayi, bekleyen sipariş) */
  getAlerts: () =>
    api.get('/api/admin/dashboard/alerts'),

  /** Son siparişler */
  getRecentOrders: () =>
    api.get('/api/admin/dashboard/recent-orders'),

  /** Kategori dağılımı (grafik) */
  getCategoryDistribution: () =>
    api.get('/api/admin/dashboard/category-distribution'),
};
