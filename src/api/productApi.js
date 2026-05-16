import api from './axiosInstance';

export const productApi = {
  /** Sayfalı ürün listesi + filtreler */
  getProducts: ({ page = 0, size = 12, category, search, sort, status } = {}) => {
    const params = { page, size };
    if (category && category !== 'Tümü') params.category = category;
    if (search) params.search = search;
    if (sort) params.sort = sort;
    if (status) params.status = status;
    return api.get('/api/products', { params });
  },

  /** Tek ürün detayı */
  getProduct: (id) =>
    api.get(`/api/products/${id}`),

  /** Benzer ürünler */
  getRelated: (id) =>
    api.get(`/api/products/${id}/related`),

  /** Kategoriler (dinamik) */
  getCategories: () =>
    api.get('/api/products/categories'),

  /** Ürün oluştur (admin) — multipart form */
  createProduct: (formData) =>
    api.post('/api/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  /** Ürün güncelle (admin) — multipart form */
  updateProduct: (id, formData) =>
    api.put(`/api/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  /** Durum değiştir — ACTIVE / INACTIVE / DRAFT */
  updateStatus: (id, status) =>
    api.patch(`/api/products/${id}/status`, { status }),

  /** WhatsApp'tan gelen DRAFT ürünü onayla */
  approveProduct: (id) =>
    api.patch(`/api/products/${id}/status`, { status: 'ACTIVE' }),

  /** Ürün sil (soft delete) */
  deleteProduct: (id) =>
    api.delete(`/api/products/${id}`),

  /** Görsel arama — multipart image upload */
  visualSearch: (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    return api.post('/api/products/visual-search', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
