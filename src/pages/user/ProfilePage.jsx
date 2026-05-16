import React, { useState, useEffect } from 'react';
import {
  User, Mail, Phone, MapPin, Building2, Calendar,
  ShoppingBag, Scale, Edit2, Save, X, Layers, Eye, EyeOff
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { userApi } from '../../api/userApi';
import { orders as mockOrders } from '../../data/mockData';
import { isDemoMode } from '../../api/axiosInstance';

export default function ProfilePage() {
  const { currentUser, sensitiveVisible, setSensitiveVisible } = useApp();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: currentUser?.name ?? '',
    shopName: currentUser?.shopName ?? '',
    phone: currentUser?.phone ?? '',
    city: currentUser?.city ?? '',
    email: currentUser?.email ?? '',
  });

  const [stats, setStats] = useState({
    totalOrders: 0,
    totalGrams: 0,
    totalIscilik: 0,
    memberSince: '',
  });

  // ── Profil ve istatistikleri yükle ─────────────────────────────────────
  useEffect(() => {
    if (isDemoMode()) {
      const myOrders = mockOrders.filter(o => o.userId === 1);
      setStats({
        totalOrders: myOrders.length,
        totalGrams: myOrders.reduce((s, o) => s + (o.totalGrams ?? 0), 0),
        totalIscilik: myOrders.reduce((s, o) => s + (o.totalIscilikGrams ?? 0), 0),
        memberSince: 'Mar 2025',
      });
      return;
    }

    setLoading(true);
    Promise.all([
      userApi.getMe(),
      userApi.getMyStats().catch(() => ({ data: {} })),
    ])
      .then(([meRes, statsRes]) => {
        const u = meRes.data;
        setForm({
          name: u.name ?? '',
          shopName: u.shopName ?? '',
          phone: u.phone ?? '',
          city: u.city ?? '',
          email: u.email ?? '',
        });
        const s = statsRes.data;
        setStats({
          totalOrders: s.totalOrders ?? 0,
          totalGrams: s.totalGrams ?? 0,
          totalIscilik: s.totalIscilik ?? 0,
          memberSince: u.createdAt
            ? new Date(u.createdAt).toLocaleDateString('tr-TR', { month: 'short', year: 'numeric' })
            : '',
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // ── Profil güncelle ──────────────────────────────────────────────────────
  const handleSave = async () => {
    setError('');
    if (isDemoMode()) {
      setEditing(false);
      return;
    }
    setSaveLoading(true);
    try {
      await userApi.updateMe(form);
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Kaydedilemedi. Lütfen tekrar deneyin.');
    } finally {
      setSaveLoading(false);
    }
  };

  const statCards = [
    { icon: ShoppingBag, label: 'Toplam Sipariş', value: stats.totalOrders,                      sensitive: false, color: 'text-blue-400'   },
    { icon: Scale,        label: 'Toplam Gram',     value: `${stats.totalGrams.toFixed(0)} g`,     sensitive: true,  color: 'text-gold-400'   },
    { icon: Layers,       label: 'Toplam İşçilik',  value: `${stats.totalIscilik.toFixed(1)} g`,  sensitive: true,  color: 'text-green-400'  },
    { icon: Calendar,     label: 'Üye Since',        value: stats.memberSince || '—',              sensitive: false, color: 'text-purple-400' },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-xl font-bold text-white">Profilim</h1>

      {/* Profil kartı */}
      <div className="card p-6">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src={currentUser?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(form.name || 'User')}&background=D4AF37&color=0D0D0D&bold=true`}
                alt=""
                className="w-16 h-16 rounded-2xl"
              />
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-green-500 border-2 border-dark-800" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{form.name || '—'}</h2>
              <p className="text-dark-400 text-sm">{form.shopName || ''}</p>
              <span className="badge-gold mt-1 inline-block">Onaylı Bayi</span>
            </div>
          </div>
          <button
            className="btn-ghost p-2"
            onClick={() => { setEditing(!editing); setError(''); }}
          >
            {editing ? <X size={16} /> : <Edit2 size={16} />}
          </button>
        </div>

        {loading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3].map(i => <div key={i} className="h-10 bg-dark-700 rounded-xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { icon: User,      label: 'Ad Soyad',    key: 'name'     },
              { icon: Building2, label: 'İşyeri Adı',  key: 'shopName' },
              { icon: Phone,     label: 'Telefon',      key: 'phone'    },
              { icon: MapPin,    label: 'Şehir / İlçe', key: 'city'     },
              { icon: Mail,      label: 'E-posta',      key: 'email'    },
            ].map(({ icon: Icon, label, key }) => (
              <div key={key} className={key === 'email' ? 'sm:col-span-2' : ''}>
                <label className="text-xs font-medium text-dark-400 mb-1.5 flex items-center gap-1.5">
                  <Icon size={12} /> {label}
                </label>
                {editing ? (
                  <input
                    className="input-dark text-sm"
                    value={form[key]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  />
                ) : (
                  <p className="text-sm text-white bg-dark-700/50 rounded-xl px-4 py-3">{form[key] || '—'}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {error && (
          <p className="text-red-400 text-xs mt-3 text-center">{error}</p>
        )}

        {editing && (
          <div className="flex gap-3 mt-4">
            <button className="btn-gold flex-1" onClick={handleSave} disabled={saveLoading}>
              {saveLoading ? (
                <span className="w-4 h-4 rounded-full border-2 border-dark-900 border-t-transparent animate-spin" />
              ) : (
                <><Save size={14} /> Kaydet</>
              )}
            </button>
            <button className="btn-ghost border border-dark-600 flex-1" onClick={() => setEditing(false)}>
              İptal
            </button>
          </div>
        )}
      </div>

      {/* İstatistikler */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-dark-400 uppercase tracking-wider">İstatistikler</p>
          <button
            onClick={() => setSensitiveVisible(!sensitiveVisible)}
            className="flex items-center gap-1.5 text-xs text-dark-400 hover:text-white transition-colors px-2.5 py-1 rounded-lg border border-dark-700 hover:border-dark-500"
          >
            {sensitiveVisible ? <EyeOff size={12} /> : <Eye size={12} />}
            {sensitiveVisible ? 'Gizle' : 'Değerleri Göster'}
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {statCards.map(({ icon: Icon, label, value, sensitive, color }) => (
            <div key={label} className="stat-card text-center">
              <Icon size={20} className={`${color} mx-auto mb-2`} />
              <p className={`text-lg font-bold ${color} ${sensitive && !sensitiveVisible ? 'tracking-widest' : ''}`}>
                {sensitive && !sensitiveVisible ? '•••' : value}
              </p>
              <p className="text-xs text-dark-400 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Üyelik bilgileri */}
      <div className="card p-5">
        <h3 className="font-semibold text-white mb-3">Üyelik Bilgileri</h3>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-dark-400">Hesap Durumu</span>
            <span className="badge-green">Aktif</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-dark-400">Üyelik Tarihi</span>
            <span className="text-white">{stats.memberSince || '—'}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-dark-400">Bayi Tipi</span>
            <span className="text-gold-400 font-medium">Standart Bayi</span>
          </div>
        </div>
      </div>

      {/* Görüntüleme tercihleri */}
      <div className="card p-5">
        <h3 className="font-semibold text-white mb-4">Görüntüleme Tercihleri</h3>
        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm text-white">Gram & İşçilik Görünümü</p>
            <p className="text-xs text-dark-400 mt-0.5">
              Sipariş ve profil sayfalarında hassas değerleri göster
            </p>
          </div>
          <button
            onClick={() => setSensitiveVisible(!sensitiveVisible)}
            className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${
              sensitiveVisible ? 'bg-gold-500' : 'bg-dark-700 border border-dark-600'
            }`}
          >
            <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${
              sensitiveVisible ? 'translate-x-5' : 'translate-x-0'
            }`} />
          </button>
        </div>
        <p className="text-xs text-dark-500 mt-2 flex items-center gap-1.5">
          {sensitiveVisible
            ? <><Eye size={11} className="text-gold-500" /> Açık — değerler tüm sayfalarda görünüyor</>
            : <><EyeOff size={11} /> Gizli — değerler ••• ile maskeleniyor</>
          }
        </p>
      </div>
    </div>
  );
}
