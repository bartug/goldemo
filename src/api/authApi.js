import api from './axiosInstance';

export const authApi = {
  /** OTP gönder (email) */
  sendOtp: (email) =>
    api.post('/api/auth/send-otp', { email }),

  /** OTP doğrula → accessToken + refreshToken */
  verifyOtp: (email, otp) =>
    api.post('/api/auth/verify', { email, otp }),

  /** Refresh token → yeni access token */
  refreshToken: (refreshToken) =>
    api.post('/api/auth/refresh', { refreshToken }),

  /** Çıkış → refresh token'ı geçersiz kıl */
  logout: (refreshToken) =>
    api.post('/api/auth/logout', { refreshToken }),

  /** Sağlık kontrolü */
  health: () =>
    api.get('/api/auth/health'),
};
