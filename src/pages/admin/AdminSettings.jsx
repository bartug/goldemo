import React from 'react';
import { Bell, Lock } from 'lucide-react';

export default function AdminSettings() {
  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold text-white">Ayarlar</h1>
        <p className="text-dark-400 text-sm">Sistem konfigürasyonu</p>
      </div>

      {/* Notification settings */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Bell size={16} className="text-gold-400" />
          <h2 className="font-semibold text-white">Bildirim Ayarları</h2>
        </div>
        <div className="space-y-3">
          {[
            { label: 'Yeni Sipariş Bildirimleri', desc: 'Her yeni sipariş için SMS ve e-posta gönder', checked: true },
            { label: 'Yeni Bayi Başvuruları', desc: 'Onay bekleyen bayiler için bildirim gönder', checked: true },
            { label: 'Stok Uyarıları', desc: 'Stok 5 adet altına düştüğünde uyar', checked: false },
            { label: 'Fiyat Değişim Bildirimleri', desc: 'Bayilere altın fiyatı değişimini bildir', checked: true },
          ].map(({ label, desc, checked }) => (
            <div key={label} className="flex items-start justify-between gap-3 py-2 border-b border-dark-700 last:border-0">
              <div>
                <p className="text-sm font-medium text-white">{label}</p>
                <p className="text-xs text-dark-400">{desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input type="checkbox" defaultChecked={checked} className="sr-only peer" />
                <div className="w-10 h-5 rounded-full peer peer-checked:after:translate-x-5 bg-dark-600
                               peer-checked:bg-gold-500 after:content-[''] after:absolute after:top-0.5
                               after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4
                               after:transition-all" />
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Security */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Lock size={16} className="text-gold-400" />
          <h2 className="font-semibold text-white">Güvenlik</h2>
        </div>
        <div className="space-y-3 text-sm text-dark-400">
          <div className="flex items-center justify-between p-3 bg-dark-700/30 rounded-xl">
            <span>SMS OTP Doğrulama</span>
            <span className="badge-green">Aktif</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-dark-700/30 rounded-xl">
            <span>Kapalı Devre Üyelik</span>
            <span className="badge-green">Aktif</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-dark-700/30 rounded-xl">
            <span>JWT Oturum Süresi</span>
            <span className="text-white font-medium">24 saat</span>
          </div>
        </div>
      </div>
    </div>
  );
}
