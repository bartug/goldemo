import api from './axiosInstance';

export const notificationApi = {
  /** Bildirim listesi */
  getNotifications: ({ page = 0, size = 20 } = {}) =>
    api.get('/api/notifications', { params: { page, size } }),

  /** Tüm bildirimleri okundu işaretle */
  markAllRead: () =>
    api.patch('/api/notifications/read-all'),

  /** Tek bildirimi okundu işaretle */
  markRead: (id) =>
    api.patch(`/api/notifications/${id}/read`),
};
