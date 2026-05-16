import React, { useState, useEffect, useCallback } from 'react';
import { Search, ChevronDown, ChevronUp, Package, Truck, CheckCircle, Clock, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { orders as mockOrders, orderStatuses, products as mockProducts, formatPrice } from '../../data/mockData';
import { orderApi } from '../../api/orderApi';
import { isDemoMode } from '../../api/axiosInstance';

const PAGE_SIZE = 10;

// Mock status config + API status config (uppercase)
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

const STATUS_FLOW = {
  pending:    { next: 'PROCESSING', nextLabel: 'Hazırlamaya Başla', nextIcon: Package },
  processing: { next: 'SHIPPED',    nextLabel: 'Kargoya Ver',        nextIcon: Truck },
  shipped:    { next: 'DELIVERED',  nextLabel: 'Teslim Edildi',      nextIcon: CheckCircle },
  PENDING:    { next: 'PROCESSING', nextLabel: 'Hazırlamaya Başla', nextIcon: Package },
  PROCESSING: { next: 'SHIPPED',    nextLabel: 'Kargoya Ver',        nextIcon: Truck },
  SHIPPED:    { next: 'DELIVERED',  nextLabel: 'Teslim Edildi',      nextIcon: CheckCircle },
};

const FILTER_TABS = [
  { key: 'all',        label: 'Tümü'        },
  { key: 'PENDING',    label: 'Beklemede'   },
  { key: 'PROCESSING', label: 'Hazırlanıyor'},
  { key: 'SHIPPED',    label: 'Kargoda'     },
  { key: 'DELIVERED',  label: 'Teslim'      },
  { key: 'CANCELLED',  label: 'İptal'       },
];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [expanded, setExpanded] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    if (isDemoMode()) {
      let list = [...mockOrders];
      if (filterStatus !== 'all') {
        list = list.filter(o => o.status?.toUpperCase() === filterStatus.toUpperCase());
      }
      setOrders(list);
      setTotalElements(mockOrders.length);
      setTotalPages(1);
      setLoading(false);
      return;
    }
    try {
      const statusParam = filterStatus !== 'all' ? filterStatus : undefined;
      const res = await orderApi.getAllOrders({ page, size: PAGE_SIZE, status: statusParam });
      const data = res.data;
      const content = data.content ?? data;
      setOrders(content);
      setTotalPages(data.totalPages ?? 1);
      setTotalElements(data.totalElements ?? content.length);
    } catch (_) {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [page, filterStatus]);

  useEffect(() => { setPage(0); }, [filterStatus]);
  useEffect(() => { loadOrders(); }, [loadOrders]);

  const handleUpdateStatus = async (orderId, newStatus) => {
    setActionLoading(orderId + '_' + newStatus);
    if (isDemoMode()) {
      setOrders(prev => prev.map(o =>
        (o.id === orderId || o.orderNumber === orderId)
          ? { ...o, status: newStatus.toLowerCase(), updatedAt: new Date().toISOString() }
          : o
      ));
      setActionLoading(null);
      return;
    }
    try {
      await orderApi.updateOrderStatus(orderId, newStatus);
      setOrders(prev => prev.map(o =>
        o.id === orderId ? { ...o, status: newStatus, updatedAt: new Date().toISOString() } : o
      ));
    } catch (_) {} finally {
      setActionLoading(null);
    }
  };

  // Demo modda client-side arama
  const displayedOrders = isDemoMode()
    ? orders.filter(o => {
        const q = search.toLowerCase();
        return !q ||
          (o.id ?? '').toString().toLowerCase().includes(q) ||
          (o.shopName ?? '').toLowerCase().includes(q) ||
          (o.orderNumber ?? '').toLowerCase().includes(q);
      })
    : orders;

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Sipariş Yönetimi</h1>
          <p className="text-dark-400 text-sm">{totalElements} toplam sipariş</p>
        </div>
      </div>

      {/* Filtre tabları */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTER_TABS.map(({ key, label }) => (
          <button
            key={key}
            className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${filterStatus === key ? 'text-dark-900' : 'border border-dark-600 text-dark-400 hover:text-dark-200'}`}
            style={filterStatus === key ? { background: 'linear-gradient(135deg, #D4AF37, #E8C84A)' } : {}}
            onClick={() => setFilterStatus(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Arama */}
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
        <input
          className="input-dark pl-9 h-10 text-sm"
          placeholder="Sipariş no veya mağaza ara..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Sipariş listesi */}
      {loading ? (
        <div className="space-y-2 animate-pulse">
          {[1,2,3].map(i => <div key={i} className="h-16 bg-dark-800 rounded-2xl" />)}
        </div>
      ) : (
        <>
          <div className="space-y-2">
            {displayedOrders.map(order => {
              const orderId = order.id ?? order.orderNumber;
              const status = order.status;
              const label = STATUS_LABEL[status] ?? orderStatuses[status]?.label ?? status;
              const color = STATUS_COLOR[status] ?? orderStatuses[status]?.color ?? 'text-dark-400';
              const flow = STATUS_FLOW[status];
              const NextIcon = flow?.nextIcon;
              const isExpanded = expanded === orderId;
              const items = order.items ?? order.orderItems ?? [];
              const isActive = !['delivered','DELIVERED','cancelled','CANCELLED'].includes(status);
              const isLoading = actionLoading?.startsWith(String(orderId));

              return (
                <div key={orderId} className="card overflow-hidden">
                  <button
                    className="w-full p-4 flex items-center gap-3 hover:bg-dark-700/20 transition-colors text-left"
                    onClick={() => setExpanded(isExpanded ? null : orderId)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-white">{order.orderNumber ?? order.id}</span>
                        <span className={`text-xs font-medium ${color}`}>{label}</span>
                      </div>
                      <p className="text-xs text-dark-400 mt-0.5">
                        {order.shopName ?? order.jewelerName ?? '—'} · {order.createdAt ? new Date(order.createdAt).toLocaleDateString('tr-TR') : ''}
                      </p>
                    </div>
                    <div className="hidden sm:block text-right shrink-0">
                      <p className="font-bold text-gold-400">{(order.totalGrams ?? 0).toFixed(1)}g</p>
                    </div>
                    {isExpanded ? <ChevronUp size={15} className="text-dark-400 shrink-0" /> : <ChevronDown size={15} className="text-dark-400 shrink-0" />}
                  </button>

                  {isExpanded && (
                    <div className="border-t border-dark-700 p-4 space-y-4 bg-dark-800/40 animate-slide-up">
                      {/* Ürünler */}
                      {items.length > 0 && (
                        <div className="space-y-2">
                          {items.map((item, i) => {
                            const snap = item.snapshotJson ?? item.snapshot ?? {};
                            const name = item.name ?? snap.name ?? item.productName ?? '—';
                            const weight = item.weightGrams ?? item.weight ?? snap.weightGrams ?? 0;
                            const qty = item.quantity ?? 1;

                            let imgSrc = null;
                            if (item.productId) {
                              const mockP = mockProducts.find(p => p.id === item.productId);
                              imgSrc = mockP?.images?.[0];
                            }

                            return (
                              <div key={i} className="flex items-center gap-3 bg-dark-700/40 rounded-xl p-3">
                                {imgSrc && <img src={imgSrc} alt="" className="w-10 h-10 rounded-lg object-cover" />}
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-white truncate">{name}</p>
                                  <p className="text-xs text-dark-400">{qty} adet · {weight}g</p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {order.notes && (
                        <div className="text-xs text-dark-400 bg-dark-700/30 rounded-lg p-3">
                          <span className="text-dark-300 font-medium">Bayi Notu: </span>{order.notes}
                        </div>
                      )}

                      {/* Aksiyon butonları */}
                      <div className="flex gap-2 flex-wrap">
                        {flow?.next && (
                          <button
                            className="btn-gold text-xs py-2 px-4 disabled:opacity-50"
                            onClick={() => handleUpdateStatus(orderId, flow.next)}
                            disabled={isLoading}
                          >
                            {isLoading ? (
                              <span className="w-3 h-3 rounded-full border border-dark-900 border-t-transparent animate-spin" />
                            ) : (
                              NextIcon && <NextIcon size={13} />
                            )}
                            {flow.nextLabel}
                          </button>
                        )}
                        {isActive && (
                          <button
                            className="text-xs py-2 px-4 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50"
                            onClick={() => handleUpdateStatus(orderId, 'CANCELLED')}
                            disabled={isLoading}
                          >
                            <X size={13} className="inline mr-1" /> İptal Et
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {displayedOrders.length === 0 && (
              <div className="text-center py-10 text-dark-400">Sipariş bulunamadı</div>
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
