import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutGrid, ClipboardList, Package,
  User, Store, Sparkles
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const links = [
  { path: '/marketplace',    icon: LayoutGrid,    label: 'Vitrin'          },
  { path: '/visual-search',  icon: Sparkles,      label: 'Görsel Arama'    },
  { path: '/orders',         icon: Package,       label: 'Siparişlerim'    },
  { path: '/profile',        icon: User,          label: 'Profilim'        },
];

export default function UserSidebar({ open, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount } = useApp();

  const go = (path) => {
    navigate(path);
    onClose?.();
  };

  return (
    <>
      {/* Overlay (mobile) */}
      {open && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed left-0 top-16 h-[calc(100vh-64px)] w-60 bg-dark-900 border-r border-dark-700
        flex flex-col z-40 transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Producer banner */}
        <div className="m-3 p-3 rounded-xl border border-gold-500/20 bg-gold-500/5">
          <div className="flex items-center gap-2">
            <Store size={14} className="text-gold-400" />
            <span className="text-xs font-semibold text-gold-400">B2B Pazar</span>
          </div>
          <p className="text-xs text-dark-300 mt-1">İstanbul üreticilerinden doğrudan sipariş</p>
        </div>

        {/* Nav links */}
        <nav className="flex-1 p-3 space-y-1">
          {links.map(({ path, icon: Icon, label }) => (
            <button
              key={path}
              className={`sidebar-link w-full ${location.pathname === path ? 'active' : ''}`}
              onClick={() => go(path)}
            >
              <Icon size={18} />
              <span className="flex-1 text-left">{label}</span>
              {path === '/cart' && cartCount > 0 && (
                <span className="badge-gold">{cartCount}</span>
              )}
            </button>
          ))}
        </nav>

        {/* Bottom info */}
        <div className="p-4 border-t border-dark-700">
          <p className="text-xs text-dark-400 text-center">GoldB2B v1.0 POC</p>
        </div>
      </aside>
    </>
  );
}
