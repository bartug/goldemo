import api from './axiosInstance';

export const orderApi = {
  /** Kuyumcunun kendi siparişleri */
  getMyOrders: ({ page = 0, size = 10, status } = {}) => {
    const params = { page, size };
    if (status) params.status = status;
    return api.get('/api/orders/my', { params });
  },

  /** Tek sipariş detayı */
  getOrder: (id) =>
    api.get(`/api/orders/${id}`),

  /** Yeni sipariş oluştur */
  createOrder: ({ items, notes }) =>
    api.post('/api/orders', { items, notes }),

  /** Admin — tüm siparişler */
  getAllOrders: ({ page = 0, size = 10, status } = {}) => {
    const params = { page, size };
    if (status) params.status = status;
    return api.get('/api/orders', { params });
  },

  /** Admin — sipariş durumu güncelle */
  updateOrderStatus: (id, status) =>
    api.patch(`/api/orders/${id}/status`, { status }),
};
