import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { goldSettings as defaultGoldSettings } from '../data/mockData';
import { authApi } from '../api/authApi';
import { notificationApi } from '../api/notificationApi';
import { clearAuth, isDemoMode } from '../api/axiosInstance';

const AppContext = createContext(null);

// localStorage'dan başlangıç kullanıcısını yükle
function loadUserFromStorage() {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AppProvider({ children }) {
  // ── Auth ──────────────────────────────────────────────────────────────────
  const [currentUser, setCurrentUser] = useState(loadUserFromStorage);

  /** Demo login (frontend only — geliştirme modu) */
  const loginDemo = useCallback((role) => {
    const demoUser =
      role === 'admin'
        ? {
            id: 0,
            name: 'Admin Kullanıcı',
            email: 'admin@goldb2b.com',
            role: 'admin',
            avatar:
              'https://ui-avatars.com/api/?name=Admin&background=D4AF37&color=0D0D0D&bold=true',
          }
        : {
            id: 1,
            name: 'Mehmet Yılmaz',
            shopName: 'Yılmaz Kuyumculuk',
            city: 'İzmir / Konak',
            email: 'mehmet@yilmazkuyumculuk.com',
            role: 'jeweler',
            avatar:
              'https://ui-avatars.com/api/?name=Mehmet+Yilmaz&background=D4AF37&color=0D0D0D&bold=true',
          };

    localStorage.setItem('demoMode', 'true');
    localStorage.setItem('user', JSON.stringify(demoUser));
    setCurrentUser(demoUser);
  }, []);

  /**
   * OTP doğrulandıktan sonra backend'den dönen token + user ile oturum aç.
   * LoginPage tarafından çağrılır.
   */
  const loginWithTokens = useCallback((accessToken, refreshToken, user) => {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.removeItem('demoMode');
    setCurrentUser(user);
    setCart([]); // önceki sepeti temizle
  }, []);

  /** Eski API uyumluluğu için — demo login shortcut (login sayfası kullanır) */
  const login = useCallback(
    (role) => loginDemo(role),
    [loginDemo]
  );

  const logout = useCallback(async () => {
    if (!isDemoMode()) {
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) await authApi.logout(refreshToken);
      } catch (_) {
        // sessizce geç
      }
    }
    clearAuth();
    localStorage.removeItem('demoMode');
    setCurrentUser(null);
    setCart([]);
    setNotifications([]);
  }, []);

  // ── Cart ──────────────────────────────────────────────────────────────────
  const [cart, setCart] = useState([]);

  const addToCart = useCallback((product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      return [...prev, { product, quantity }];
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  }, []);

  const updateCartQty = useCallback(
    (productId, quantity) => {
      if (quantity <= 0) {
        removeFromCart(productId);
        return;
      }
      setCart((prev) =>
        prev.map((i) =>
          i.product.id === productId ? { ...i, quantity } : i
        )
      );
    },
    [removeFromCart]
  );

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  // ── Gold Settings ─────────────────────────────────────────────────────────
  const [goldSettings, setGoldSettings] = useState(defaultGoldSettings);

  const updateGoldPrice = useCallback((price) => {
    setGoldSettings((prev) => ({
      ...prev,
      gramPrice: price,
      lastUpdated: new Date().toLocaleString('tr-TR'),
    }));
  }, []);

  // ── Sensitive Data Visibility ─────────────────────────────────────────────
  const [sensitiveVisible, setSensitiveVisible] = useState(false);

  // ── Notifications ─────────────────────────────────────────────────────────
  const [notifications, setNotifications] = useState([]);

  /** Oturum açıkken bildirimleri yükle */
  const loadNotifications = useCallback(async () => {
    if (!currentUser || isDemoMode()) {
      // Demo modda mock bildirimler
      setNotifications([
        {
          id: 1,
          type: 'ORDER_STATUS',
          title: 'Sipariş Güncellendi',
          body: 'ORD-2026-003 siparişiniz hazırlanıyor.',
          time: '2 saat önce',
          isRead: false,
        },
        {
          id: 2,
          type: 'PRODUCT_NEW',
          title: 'Yeni Ürün',
          body: 'Narlı Telkari Bilezik stoku güncellendi.',
          time: '5 saat önce',
          isRead: false,
        },
        {
          id: 3,
          type: 'APPROVAL',
          title: 'Sistem',
          body: 'Altın gram fiyatı güncellendi.',
          time: '1 gün önce',
          isRead: true,
        },
      ]);
      return;
    }
    try {
      const res = await notificationApi.getNotifications();
      const items = res.data?.content || res.data || [];
      setNotifications(
        items.map((n) => ({
          ...n,
          time: new Date(n.createdAt).toLocaleString('tr-TR'),
        }))
      );
    } catch (_) {
      // sessizce geç
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) loadNotifications();
    else setNotifications([]);
  }, [currentUser, loadNotifications]);

  const markAllRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    if (!isDemoMode()) {
      try {
        await notificationApi.markAllRead();
      } catch (_) {}
    }
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead && !n.read).length;

  return (
    <AppContext.Provider
      value={{
        currentUser,
        login,
        loginDemo,
        loginWithTokens,
        logout,
        isDemoMode: isDemoMode(),
        cart,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        cartCount,
        goldSettings,
        updateGoldPrice,
        sensitiveVisible,
        setSensitiveVisible,
        notifications,
        loadNotifications,
        markAllRead,
        unreadCount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
