import React, { useState, useEffect, useCallback } from 'react';
import { Search, CheckCircle, XCircle, Clock, Eye, Phone, Mail, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import { users as mockUsers, formatPrice } from '../../data/mockData';
import { userApi } from '../../api/userApi';
import { isDemoMode } from '../../api/axiosInstance';

const PAGE_SIZE = 20;

const STATUS_CONFIG = {
  approved: { label: 'Onaylı',    badge: 'badge-green',  icon: CheckCircle },
  pending:  { label: 'Beklemede', badge: 'badge-yellow', icon: Clock       },
  rejected: { label: 'Reddedildi',badge: 'badge-red',    icon: XCircle     },
  // Backend enum değerleri
  APPROVED: { label: 'Onaylı',    badge: 'badge-green',  icon: CheckCircle },
  PENDING:  { label: 'Beklemede', badge: 'badge-yellow', icon: Clock       },
  REJECTED: { label: 'Reddedildi',badge: 'badge-red',    icon: XCircle     },
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    if (isDemoMode()) {
      setUsers(mockUsers);
      setTotalElements(mockUsers.length);
      setTotalPages(1);
      setLoading(false);
      return;
    }
    try {
      const statusParam = filter !== 'all' ? filter.toUpperCase() : undefined;
      const res = await userApi.listUsers({ page, size: PAGE_SIZE, status: statusParam });
      const data = res.data;
      const content = data.content ?? data;
      setUsers(content);
      setTotalPages(data.totalPages ?? 1);
      setTotalElements(data.totalElements ?? content.length);
    } catch (_) {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [page, filter]);

  useEffect(() => {
    setPage(0);
  }, [filter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleApprove = async (id) => {
    setActionLoading(id + '_approve');
    if (isDemoMode()) {
      setUsers(prev => prev.map(u => u.id === id ? { ...u, status: 'approved' } : u));
      setActionLoading(null);
      return;
    }
    try {
      await userApi.approveUser(id);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, status: 'APPROVED' } : u));
    } catch (_) {} finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id) => {
    setActionLoading(id + '_reject');
    if (isDemoMode()) {
      setUsers(prev => prev.map(u => u.id === id ? { ...u, status: 'rejected' } : u));
      setActionLoading(null);
      return;
    }
    try {
      await userApi.rejectUser(id, 'Admin tarafından reddedildi');
      setUsers(prev => prev.map(u => u.id === id ? { ...u, status: 'REJECTED' } : u));
    } catch (_) {} finally {
      setActionLoading(null);
    }
  };

  // Demo modda client-side arama + filtre
  const displayedUsers = isDemoMode()
    ? users.filter(u => {
        const q = search.toLowerCase();
        const matchSearch = !q ||
          (u.name ?? '').toLowerCase().includes(q) ||
          (u.shopName ?? '').toLowerCase().includes(q) ||
          (u.city ?? '').toLowerCase().includes(q);
        const matchFilter = filter === 'all' || u.status === filter;
        return matchSearch && matchFilter;
      })
    : users;

  const counts = {
    all:      totalElements,
    pending:  users.filter(u => ['pending','PENDING'].includes(u.status)).length,
    approved: users.filter(u => ['approved','APPROVED'].includes(u.status)).length,
    rejected: users.filter(u => ['rejected','REJECTED'].includes(u.status)).length,
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Bayi Yönetimi</h1>
          <p className="text-dark-400 text-sm">{totalElements} toplam bayi</p>
        </div>
      </div>

      {/* Filtre tabları */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { key: 'all',      label: 'Tümü'       },
          { key: 'pending',  label: 'Beklemede'  },
          { key: 'approved', label: 'Onaylı'     },
          { key: 'rejected', label: 'Reddedildi' },
        ].map(({ key, label }) => (
          <button
            key={key}
            className={`shrink-0 flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
              filter === key ? 'text-dark-900' : 'border border-dark-600 text-dark-400 hover:text-dark-200'
            }`}
            style={filter === key ? { background: 'linear-gradient(135deg, #D4AF37, #E8C84A)' } : {}}
            onClick={() => setFilter(key)}
          >
            {label}
            <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${filter === key ? 'bg-dark-900/20' : 'bg-dark-700 text-dark-400'}`}>
              {counts[key] ?? 0}
            </span>
          </button>
        ))}
      </div>

      {/* Arama */}
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
        <input
          className="input-dark pl-9 h-10 text-sm"
          placeholder="Bayi veya mağaza ara..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Liste */}
      {loading ? (
        <div className="space-y-2 animate-pulse">
          {[1,2,3].map(i => <div key={i} className="h-16 bg-dark-800 rounded-2xl" />)}
        </div>
      ) : (
        <>
          <div className="space-y-2">
            {displayedUsers.map(user => {
              const sc = STATUS_CONFIG[user.status] ?? STATUS_CONFIG['pending'];
              const isApproving = actionLoading === user.id + '_approve';
              const isRejecting = actionLoading === user.id + '_reject';
              const isPending = ['pending', 'PENDING'].includes(user.status);
              const isApproved = ['approved', 'APPROVED'].includes(user.status);
              const isRejected = ['rejected', 'REJECTED'].includes(user.status);

              return (
                <div key={user.id} className="card p-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'U')}&background=D4AF37&color=0D0D0D&bold=true`}
                      alt=""
                      className="w-11 h-11 rounded-xl shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-sm text-white">{user.name}</p>
                        <span className={sc.badge}>{sc.label}</span>
                      </div>
                      <p className="text-xs text-dark-400 truncate">
                        {user.shopName}{user.shopName && user.city ? ' · ' : ''}{user.city}
                      </p>
                    </div>
                    <div className="hidden sm:block text-right shrink-0">
                      <p className="text-xs text-dark-400">{user.totalOrders ?? 0} sipariş</p>
                      {user.totalSpent > 0 && <p className="text-xs text-gold-400 font-medium">{formatPrice(user.totalSpent)}</p>}
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button className="btn-ghost p-1.5" onClick={() => setSelected(selected?.id === user.id ? null : user)}>
                        <Eye size={14} />
                      </button>
                      {isPending && (
                        <>
                          <button
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors disabled:opacity-50"
                            onClick={() => handleApprove(user.id)}
                            disabled={isApproving}
                            title="Onayla"
                          >
                            {isApproving ? <span className="w-3 h-3 rounded-full border border-green-400 border-t-transparent animate-spin" /> : <CheckCircle size={14} />}
                          </button>
                          <button
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors disabled:opacity-50"
                            onClick={() => handleReject(user.id)}
                            disabled={isRejecting}
                            title="Reddet"
                          >
                            {isRejecting ? <span className="w-3 h-3 rounded-full border border-red-400 border-t-transparent animate-spin" /> : <XCircle size={14} />}
                          </button>
                        </>
                      )}
                      {isApproved && (
                        <button
                          className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors disabled:opacity-50"
                          onClick={() => handleReject(user.id)}
                          disabled={isRejecting}
                          title="Askıya Al"
                        >
                          {isRejecting ? <span className="w-3 h-3 rounded-full border border-red-400 border-t-transparent animate-spin" /> : <XCircle size={14} />}
                        </button>
                      )}
                      {isRejected && (
                        <button
                          className="w-8 h-8 flex items-center justify-center rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors disabled:opacity-50"
                          onClick={() => handleApprove(user.id)}
                          disabled={isApproving}
                          title="Tekrar Onayla"
                        >
                          {isApproving ? <span className="w-3 h-3 rounded-full border border-green-400 border-t-transparent animate-spin" /> : <CheckCircle size={14} />}
                        </button>
                      )}
                    </div>
                  </div>

                  {selected?.id === user.id && (
                    <div className="mt-4 pt-4 border-t border-dark-700 grid grid-cols-1 sm:grid-cols-3 gap-3 animate-slide-up">
                      <div className="flex items-center gap-2 text-xs text-dark-300">
                        <Phone size={12} className="text-gold-400" />{user.phone || '—'}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-dark-300">
                        <Mail size={12} className="text-gold-400" />{user.email || '—'}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-dark-300">
                        <MapPin size={12} className="text-gold-400" />{user.city || '—'}
                      </div>
                      <div className="sm:col-span-3 grid grid-cols-3 gap-3">
                        {[
                          { label: 'Üyelik Tarihi', value: user.memberSince ? new Date(user.memberSince).toLocaleDateString('tr-TR') : (user.createdAt ? new Date(user.createdAt).toLocaleDateString('tr-TR') : '—') },
                          { label: 'Toplam Sipariş', value: user.totalOrders ?? 0 },
                          { label: 'Toplam Harcama', value: user.totalSpent > 0 ? formatPrice(user.totalSpent) : '-' },
                        ].map(({ label, value }) => (
                          <div key={label} className="bg-dark-700/50 rounded-xl p-3 text-center">
                            <p className="text-xs text-dark-400">{label}</p>
                            <p className="text-sm font-semibold text-white mt-0.5">{value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {displayedUsers.length === 0 && (
              <div className="text-center py-10 text-dark-400">Bayi bulunamadı</div>
            )}
          </div>

          {totalPages > 1 && !isDemoMode() && (
            <div className="flex items-center justify-center gap-2">
              <button
                className="p-2 rounded-lg border border-dark-600 hover:border-dark-400 disabled:opacity-30 transition-all"
                disabled={page === 0}
                onClick={() => setPage(p => p - 1)}
              >
                <ChevronLeft size={16} className="text-dark-300" />
              </button>
              <span className="text-sm text-dark-400">Sayfa {page + 1} / {totalPages}</span>
              <button
                className="p-2 rounded-lg border border-dark-600 hover:border-dark-400 disabled:opacity-30 transition-all"
                disabled={page >= totalPages - 1}
                onClick={() => setPage(p => p + 1)}
              >
                <ChevronRight size={16} className="text-dark-300" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
