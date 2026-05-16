import api from './axiosInstance';

export const userApi = {
  /** Oturum açmış kullanıcı profili */
  getMe: () =>
    api.get('/api/users/me'),

  /** Profil güncelle */
  updateMe: (data) =>
    api.put('/api/users/me', data),

  /** Kuyumcu istatistikleri */
  getMyStats: () =>
    api.get('/api/users/me/stats'),

  /** FCM push token kayıt/güncelle */
  updateFcmToken: (fcmToken) =>
    api.patch('/api/notifications/fcm-token', { fcmToken }),

  // ── Admin ──────────────────────────────────────────────

  /** Kullanıcı listesi (admin) */
  listUsers: ({ page = 0, size = 20, status } = {}) => {
    const params = { page, size };
    if (status) params.status = status;
    return api.get('/api/admin/users', { params });
  },

  /** Bayi onaylama */
  approveUser: (id) =>
    api.patch(`/api/admin/users/${id}/approve`),

  /** Bayi reddetme */
  rejectUser: (id, reason) =>
    api.patch(`/api/admin/users/${id}/reject`, { reason }),
};
