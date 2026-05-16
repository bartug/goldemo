import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package, Users, ClipboardList, Scale,
  ArrowUpRight, AlertCircle, ShoppingBag
} from 'lucide-react';
import { products as mockProducts, orders as mockOrders, users as mockUsers, orderStatuses, formatPrice } from '../../data/mockData';
import { useApp } from '../../context/AppContext';
import { adminApi } from '../../api/adminApi';
import { isDemoMode } from '../../api/axiosInstance';

const STATUS_LABEL = {
  pending: 'Beklemede', processing: 'Hazırlanıyor', shipped: 'Kargoda',
  delivered: 'Teslim Edildi', cancelled: 'İptal',
  PENDING: 'Beklemede', PROCESSING: 'Hazırlanıyor', SHIPPED: 'Kargoda',
  DELIVERED: 'Teslim Edildi', CANCELLED: 'İptal',
};

const STATUS_COLOR = {
  pending: 'text-dark-400', processing: 'text-blue-400', shipped: 'text-gold-400',
  delivered: 'text-green-400', cancelled: 'text-red-400',
  PENDING: 'text-dark-400', PROCESSING: 'text-blue-400', SHIPPED: 'text-gold-400',
  DELIVERED: 'text-green-400', CANCELLED: 'text-red-400',
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { goldSettings: gs } = useApp();

  const [kpi, setKpi] = useState(null);
  const [alerts, setAlerts] = useState({ pendingUsers: 0, pendingOrders: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [categoryDist, setCategoryDist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode()) {
      const totalGrams = mockOrders.reduce((s, o) => s + (o.totalGrams ?? 0), 0);
      setKpi({
        totalProducts: mockProducts.length,
        activeJewelers: mockUsers.filter(u => u.status === 'approved').length,
        totalOrders: mockOrders.length,
        totalGrams: totalGrams,
      });
      setAlerts({
        pendingUsers: mockUsers.filter(u => u.status === 'pending').length,
        pendingOrders: mockOrders.filter(o => o.status === 'pending').length,
      });
      const sorted = [...mockOrders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
      setRecentOrders(sorted);
      setCategoryDist([
        { name: 'Yüzük', count: 52, pct: 27 },
        { name: 'Bilezik', count: 48, pct: 25 },
        { name: 'Kolye', count: 36, pct: 19 },
        { name: 'Küpe', count: 29, pct: 15 },
        { name: 'Set', count: 14, pct: 14 },
      ]);
      setLoading(false);
      return;
    }

    Promise.all([
      adminApi.getDashboard(),
      adminApi.getAlerts().catch(() => ({ data: {} })),
      adminApi.getRecentOrders().catch(() => ({ data: [] })),
      adminApi.getCategoryDistribution().catch(() => ({ data: [] })),
    ])
      .then(([kpiRes, alertsRes, recentRes, catRes]) => {
        setKpi(kpiRes.data);
        setAlerts({
          pendingUsers: alertsRes.data?.pendingUsers ?? 0,
          pendingOrders: alertsRes.data?.pendingOrders ?? 0,
        });
        setRecentOrders(recentRes.data?.content ?? recentRes.data ?? []);
        // Kategori dağılımı: [{category, count}] → hesapla yüzde
        const cats = catRes.data ?? [];
        const total = cats.reduce((s, c) => s + (c.count ?? 0), 0) || 1;
        setCategoryDist(cats.map(c => ({
          name: c.category ?? c.name,
          count: c.count,
          pct: Math.round((c.count / total) * 100),
        })));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = kpi ? [
    {
      icon: ShoppingBag, label: 'Toplam Ürün', value: kpi.totalProducts ?? kpi.productCount ?? 0,
      change: '', color: 'text-blue-400', bg: 'bg-blue-500/10',
      action: () => navigate('/admin/products'),
    },
    {
      icon: Users, label: 'Aktif Bayi', value: kpi.activeJewelers ?? kpi.jewelerCount ?? 0,
      change: alerts.pendingUsers > 0 ? `${alerts.pendingUsers} beklemede` : '',
      color: 'text-gold-400', bg: 'bg-gold-500/10',
      action: () => navigate('/admin/users'),
    },
    {
      icon: ClipboardList, label: 'Toplam Sipariş', value: kpi.totalOrders ?? kpi.orderCount ?? 0,
      change: alerts.pendingOrders > 0 ? `${alerts.pendingOrders} yeni` : '',
      color: 'text-green-400', bg: 'bg-green-500/10',
      action: () => navigate('/admin/orders'),
    },
    {
      icon: Scale, label: 'Toplam Sipariş Gramı', value: `${(kpi.totalGrams ?? 0).toFixed(0)}g`,
      change: 'Tüm zamanlar', color: 'text-purple-400', bg: 'bg-purple-500/10',
      action: null,
    },
  ] : [];

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-dark-700 rounded" />
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-28 bg-dark-800 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Başlık */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Dashboard</h1>
          <p className="text-dark-400 text-sm mt-0.5">GoldB2B Yönetim Paneli</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-dark-800 border border-dark-600 text-sm">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-dark-300">Altın</span>
          <span className="font-bold text-gold-400">{formatPrice(gs.gramPrice)}/gr</span>
        </div>
      </div>

      {/* KPI kartları */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(({ icon: Icon, label, value, change, color, bg, action }) => (
          <div
            key={label}
            className={`stat-card ${action ? 'cursor-pointer hover:border-gold-500/30' : ''}`}
            onClick={action}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}>
                <Icon size={18} className={color} />
              </div>
              {action && <ArrowUpRight size={14} className="text-dark-500" />}
            </div>
            <p className="text-2xl font-bold text-white mb-0.5">{value}</p>
            <p className="text-xs text-dark-400">{label}</p>
            {change && <p className={`text-xs mt-1 ${color}`}>{change}</p>}
          </div>
        ))}
      </div>

      {/* Uyarılar */}
      {(alerts.pendingUsers > 0 || alerts.pendingOrders > 0) && (
        <div className="space-y-2">
          {alerts.pendingUsers > 0 && (
            <div
              className="flex items-center gap-3 p-4 rounded-xl bg-yellow-500/5 border border-yellow-500/20 cursor-pointer hover:bg-yellow-500/10 transition-colors"
              onClick={() => navigate('/admin/users')}
            >
              <AlertCircle size={16} className="text-yellow-400 shrink-0" />
              <p className="text-sm text-yellow-300">
                <strong>{alerts.pendingUsers} yeni bayi</strong> başvurusu onay bekliyor
              </p>
              <ArrowUpRight size={14} className="text-yellow-400 ml-auto" />
            </div>
          )}
          {alerts.pendingOrders > 0 && (
            <div
              className="flex items-center gap-3 p-4 rounded-xl bg-blue-500/5 border border-blue-500/20 cursor-pointer hover:bg-blue-500/10 transition-colors"
              onClick={() => navigate('/admin/orders')}
            >
              <AlertCircle size={16} className="text-blue-400 shrink-0" />
              <p className="text-sm text-blue-300">
                <strong>{alerts.pendingOrders} sipariş</strong> işlem bekliyor
              </p>
              <ArrowUpRight size={14} className="text-blue-400 ml-auto" />
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Son siparişler */}
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="p-4 border-b border-dark-700 flex items-center justify-between">
            <h2 className="font-semibold text-white">Son Siparişler</h2>
            <button className="text-xs text-gold-400 hover:text-gold-300" onClick={() => navigate('/admin/orders')}>
              Tümünü Gör →
            </button>
          </div>
          <div className="divide-y divide-dark-700">
            {recentOrders.length === 0 ? (
              <p className="text-center text-dark-500 text-sm py-8">Henüz sipariş yok</p>
            ) : recentOrders.map(order => {
              const status = order.status;
              const label = STATUS_LABEL[status] || (orderStatuses[status]?.label ?? status);
              const color = STATUS_COLOR[status] || orderStatuses[status]?.color || 'text-dark-400';
              return (
                <div key={order.id || order.orderNumber} className="p-4 flex items-center gap-3 hover:bg-dark-700/30 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white">{order.orderNumber ?? order.id}</p>
                    <p className="text-xs text-dark-400">{order.shopName ?? order.jewelerName ?? '—'}</p>
                  </div>
                  <span className={`text-xs font-medium ${color}`}>{label}</span>
                  <p className="text-sm font-semibold text-gold-400">{(order.totalGrams ?? 0).toFixed(1)}g</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Kategori dağılımı */}
        <div className="card overflow-hidden">
          <div className="p-4 border-b border-dark-700">
            <h2 className="font-semibold text-white">Ürün Dağılımı</h2>
          </div>
          <div className="p-4 space-y-3">
            {categoryDist.length === 0 ? (
              <p className="text-center text-dark-500 text-sm py-4">Veri yok</p>
            ) : categoryDist.map(({ name, count, pct }) => (
              <div key={name}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-dark-300">{name}</span>
                  <span className="text-dark-400">{count} ürün</span>
                </div>
                <div className="h-1.5 rounded-full bg-dark-700">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #D4AF37, #E8C84A)' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
