import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell, ClipboardList, User, LogOut, Settings,
  ChevronDown, Menu, X, Gem, Scale
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatPrice } from '../../data/mockData';

export default function Navbar({ onMenuToggle, menuOpen }) {
  const {
    currentUser, logout, cartCount,
    notifications, markAllRead, unreadCount,
    goldSettings,
  } = useApp();
  const navigate = useNavigate();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUser, setShowUser] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleBell = () => {
    setShowNotifs(!showNotifs);
    setShowUser(false);
    if (!showNotifs && unreadCount > 0) markAllRead();
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-dark-900/95 backdrop-blur-md border-b border-dark-700">
      <div className="flex items-center justify-between h-full px-4 lg:px-6">

        {/* Sol: Logo + hamburger */}
        <div className="flex items-center gap-4">
          <button className="lg:hidden btn-ghost p-2" onClick={onMenuToggle}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => navigate(currentUser?.role === 'admin' ? '/admin' : '/marketplace')}
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                 style={{ background: 'linear-gradient(135deg, #D4AF37 0%, #E8C84A 100%)' }}>
              <Gem size={16} className="text-dark-900" />
            </div>
            <span className="font-bold text-lg tracking-tight hidden sm:block">
              <span className="gold-text">Gold</span>
              <span className="text-white">B2B</span>
            </span>
          </div>
        </div>

        {/* Orta: admin → fiyat tikeri | jeweler → etiket */}
        <div className="hidden md:flex items-center">
          {currentUser?.role === 'admin' ? (
            <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-dark-800 border border-dark-600">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-dark-300 font-medium">Altın Gram</span>
              <span className="text-sm font-bold text-gold-400">
                {formatPrice(goldSettings.gramPrice)}
              </span>
              <span className="text-xs text-dark-400 hidden lg:block">/ gr • {goldSettings.lastUpdated}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-dark-800/60 border border-dark-700">
              <Scale size={12} className="text-gold-400" />
              <span className="text-xs text-dark-400 font-medium">Gram · Milyem Bazlı Sipariş</span>
            </div>
          )}
        </div>

        {/* Sağ: aksiyonlar */}
        <div className="flex items-center gap-2">

          {/* Talep listesi (kuyumcu) */}
          {currentUser?.role === 'jeweler' && (
            <button
              className="relative btn-ghost p-2.5"
              onClick={() => navigate('/cart')}
            >
              <ClipboardList size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full text-xs font-bold
                                 flex items-center justify-center text-dark-900"
                      style={{ background: 'linear-gradient(135deg, #D4AF37, #E8C84A)' }}>
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {/* Bildirimler */}
          <div className="relative">
            <button className="relative btn-ghost p-2.5" onClick={handleBell}>
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-xs font-bold
                                 flex items-center justify-center text-white bg-red-500">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifs && (
              <div className="absolute right-0 top-12 w-80 bg-dark-800 border border-dark-600 rounded-2xl shadow-dark overflow-hidden z-50 animate-fade-in">
                <div className="p-4 border-b border-dark-700 flex items-center justify-between">
                  <h3 className="font-semibold text-sm">Bildirimler</h3>
                  {unreadCount > 0 && (
                    <button className="text-xs text-gold-400 hover:text-gold-300" onClick={markAllRead}>
                      Tümünü okundu işaretle
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-dark-500 text-sm">Bildirim yok</div>
                  ) : notifications.map(n => (
                    <div
                      key={n.id}
                      className={`p-4 border-b border-dark-700/60 hover:bg-dark-700 transition-colors ${
                        (!n.isRead && !n.read) ? 'bg-gold-500/5' : ''
                      }`}
                    >
                      {n.title && (
                        <p className="text-xs font-semibold text-gold-400 mb-0.5">{n.title}</p>
                      )}
                      <p className="text-sm text-dark-200">{n.body ?? n.message}</p>
                      <p className="text-xs text-dark-400 mt-1">{n.time ?? n.createdAt}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Kullanıcı menüsü */}
          <div className="relative">
            <button
              className="flex items-center gap-2 btn-ghost px-3 py-2"
              onClick={() => { setShowUser(!showUser); setShowNotifs(false); }}
            >
              <img
                src={currentUser?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser?.name || 'User')}&background=D4AF37&color=0D0D0D&bold=true`}
                alt=""
                className="w-7 h-7 rounded-full"
              />
              <span className="text-sm font-medium hidden sm:block max-w-[120px] truncate">
                {currentUser?.name}
              </span>
              <ChevronDown size={14} className="text-dark-400" />
            </button>

            {showUser && (
              <div className="absolute right-0 top-12 w-56 bg-dark-800 border border-dark-600 rounded-2xl shadow-dark overflow-hidden z-50 animate-fade-in">
                <div className="p-4 border-b border-dark-700">
                  <p className="font-semibold text-sm">{currentUser?.name}</p>
                  <p className="text-xs text-dark-400 mt-0.5">{currentUser?.email}</p>
                  <span className={`mt-2 inline-block text-xs font-semibold px-2 py-0.5 rounded-full ${
                    currentUser?.role === 'admin' ? 'bg-gold-500/20 text-gold-400' : 'bg-blue-500/20 text-blue-400'
                  }`}>
                    {currentUser?.role === 'admin' ? 'Admin' : 'Kuyumcu'}
                  </span>
                </div>
                <div className="p-2">
                  {currentUser?.role === 'jeweler' && (
                    <button
                      className="sidebar-link w-full text-left"
                      onClick={() => { navigate('/profile'); setShowUser(false); }}
                    >
                      <User size={16} /> Profilim
                    </button>
                  )}
                  {currentUser?.role === 'admin' && (
                    <button
                      className="sidebar-link w-full text-left"
                      onClick={() => { navigate('/admin/settings'); setShowUser(false); }}
                    >
                      <Settings size={16} /> Ayarlar
                    </button>
                  )}
                  <button
                    className="sidebar-link w-full text-left text-red-400 hover:bg-red-500/10 hover:text-red-400"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} /> Çıkış Yap
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
