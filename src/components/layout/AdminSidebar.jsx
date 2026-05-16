import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Package, Users, ClipboardList,
  Settings, Shield
} from 'lucide-react';

const links = [
  { path: '/admin',           icon: LayoutDashboard, label: 'Dashboard'        },
  { path: '/admin/products',  icon: Package,         label: 'Ürün Yönetimi'    },
  { path: '/admin/users',     icon: Users,           label: 'Bayi Yönetimi'    },
  { path: '/admin/orders',    icon: ClipboardList,   label: 'Sipariş Yönetimi' },
  { path: '/admin/settings',  icon: Settings,        label: 'Ayarlar'          },
];

export default function AdminSidebar({ open, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();

  const go = (path) => {
    navigate(path);
    onClose?.();
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`
        fixed left-0 top-16 h-[calc(100vh-64px)] w-60 bg-dark-900 border-r border-dark-700
        flex flex-col z-40 transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Admin badge */}
        <div className="m-3 p-3 rounded-xl border border-gold-500/30 bg-gold-500/5">
          <div className="flex items-center gap-2">
            <Shield size={14} className="text-gold-400" />
            <span className="text-xs font-semibold text-gold-400">Admin Paneli</span>
          </div>
          <p className="text-xs text-dark-400 mt-0.5">GoldB2B Yönetim Sistemi</p>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {links.map(({ path, icon: Icon, label }) => (
            <button
              key={path}
              className={`sidebar-link w-full ${location.pathname === path ? 'active' : ''}`}
              onClick={() => go(path)}
            >
              <Icon size={18} />
              <span className="text-left">{label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-dark-700">
          <p className="text-xs text-dark-400 text-center">GoldB2B Admin v1.0</p>
        </div>
      </aside>
    </>
  );
}
