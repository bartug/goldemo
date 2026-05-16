import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package, Truck, CheckCircle, Clock, X,
  ChevronDown, ChevronUp, Scale, Layers, ChevronLeft, ChevronRight
} from 'lucide-react';
import { orders as mockOrders, orderStatuses, products as mockProducts } from '../../data/mockData';
import { orderApi } from '../../api/orderApi';
import { isDemoMode } from '../../api/axiosInstance';

const PAGE_SIZE = 10;

const STATUS_ICONS = {
  pending:    <Clock size={14} />,
  processing: <Package size={14} />,
  shipped:    <Truck size={14} />,
  delivered:  <CheckCircle size={14} />,
  cancelled:  <X size={14} />,
  // Backend enum değerleri
  PENDING:    <Clock size={14} />,
  PROCESSING: <Package size={14} />,
  SHIPPED:    <Truck size={14} />,
  DELIVERED:  <CheckCircle size={14} />,
  CANCELLED:  <X size={14} />,
};

const STATUS_STYLES = {
  pending:    'bg-dark-700 text-dark-400',
  processing: 'bg-blue-500/10 text-blue-400',
  shipped:    'bg-gold-500/10 text-gold-400',
  delivered:  'bg-green-500/10 text-green-400',
  cancelled:  'bg-red-500/10 text-red-400',
  PENDING:    'bg-dark-700 text-dark-400',
  PROCESSING: 'bg-blue-500/10 text-blue-400',
  SHIPPED:    'bg-gold-500/10 text-gold-400',
  DELIVERED:  'bg-green-500/10 text-green-400',
  CANCELLED:  'bg-red-500/10 text-red-400',
};

const STATUS_LABEL = {
  pending: 'Beklemede', processing: 'Hazırlanıyor', shipped: 'Kargoda',
  delivered: 'Teslim Edildi', cancelled: 'İptal',
  PENDING: 'Beklemede', PROCESSING: 'Hazırlanıyor', SHIPPED: 'Kargoda',
  DELIVERED: 'Teslim Edildi', CANCELLED: 'İptal',
};

const STEPS = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
const STEP_LABELS = ['Beklemede', 'Hazırlanıyor', 'Kargoda', 'Teslim Edildi'];

export default function OrdersPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    if (isDemoMode()) {
      const myOrders = mockOrders.filter(o => o.userId === 1);
      setOrders(myOrders);
      setTotalElements(myOrders.length);
      setTotalPages(1);
      setLoading(false);
      return;
    }
    try {
      const res = await orderApi.getMyOrders({ page, size: PAGE_SIZE });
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
  }, [page]);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  if (loading) {
    return (
      <div className="space-y-3 animate-pulse">
        {[1, 2, 3].map(i => <div key={i} className="card h-20 bg-dark-800" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Siparişlerim</h1>
        <span className="text-sm text-dark-400">{totalElements} sipariş</span>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-5xl mb-4">📦</div>
          <h3 className="font-semibold text-white mb-2">Henüz sipariş yok</h3>
          <button className="btn-gold mt-2" onClick={() => navigate('/marketplace')}>
            Vitrine Git
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {orders.map(order => {
              const status = order.status;
              const statusLower = status?.toLowerCase();
              const isExpanded = expanded === (order.id || order.orderNumber);
              const items = order.items ?? order.orderItems ?? [];
              const totalGrams = order.totalGrams ?? items.reduce((s, i) => s + (i.weightGrams ?? i.weight ?? 0), 0);

              return (
                <div key={order.id || order.orderNumber} className="card overflow-hidden">
                  <button
                    className="w-full p-4 flex items-center gap-4 hover:bg-dark-700/30 transition-colors text-left"
                    onClick={() => setExpanded(isExpanded ? null : (order.id || order.orderNumber))}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${STATUS_STYLES[status] || STATUS_STYLES[statusLower] || 'bg-dark-700 text-dark-400'}`}>
                      {STATUS_ICONS[status] || STATUS_ICONS[statusLower] || <Clock size={14} />}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-white">
                          {order.orderNumber ?? order.id}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[status] || STATUS_STYLES[statusLower] || ''}`}>
                          {STATUS_LABEL[status] || STATUS_LABEL[statusLower] || status}
                        </span>
                      </div>
                      <p className="text-xs text-dark-400 mt-0.5">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
                          : ''}
                        {items.length > 0 && ` · ${items.length} ürün çeşidi`}
                      </p>
                    </div>

                    <div className="text-right shrink-0 space-y-0.5">
                      <p className="font-bold text-gold-400 flex items-center gap-1 justify-end">
                        <Scale size={12} /> {(totalGrams ?? 0).toFixed(1)}g
                      </p>
                    </div>

                    {isExpanded
                      ? <ChevronUp size={16} className="text-dark-400 shrink-0" />
                      : <ChevronDown size={16} className="text-dark-400 shrink-0" />
                    }
                  </button>

                  {isExpanded && (
                    <div className="border-t border-dark-700 p-4 space-y-4 animate-slide-up bg-dark-800/50">
                      {/* Adım takipçi */}
                      <div className="flex items-center gap-0">
                        {STEPS.map((s, i, arr) => {
                          const currentIdx = STEPS.indexOf(status) >= 0 ? STEPS.indexOf(status) : STEPS.indexOf(status?.toUpperCase());
                          const stepIdx = i;
                          const done = stepIdx <= currentIdx && status !== 'CANCELLED' && status !== 'cancelled';
                          return (
                            <React.Fragment key={s}>
                              <div className="flex flex-col items-center gap-1">
                                <div
                                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${done ? 'text-dark-900' : 'bg-dark-700 text-dark-500 border border-dark-600'}`}
                                  style={done ? { background: 'linear-gradient(135deg, #D4AF37, #E8C84A)' } : {}}
                                >
                                  {done ? '✓' : i + 1}
                                </div>
                                <span className={`text-xs whitespace-nowrap ${done ? 'text-gold-400' : 'text-dark-500'}`}>
                                  {STEP_LABELS[i]}
                                </span>
                              </div>
                              {i < arr.length - 1 && (
                                <div className={`h-0.5 flex-1 mx-2 mb-4 ${done && stepIdx < currentIdx ? 'bg-gold-500' : 'bg-dark-700'}`} />
                              )}
                            </React.Fragment>
                          );
                        })}
                      </div>

                      {/* Ürünler */}
                      {items.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-dark-400 mb-2 uppercase tracking-wider">Ürünler</p>
                          <div className="space-y-2">
                            {items.map((item, i) => {
                              const snap = item.snapshotJson ?? item.snapshot ?? {};
                              const name = item.name ?? snap.name ?? item.productName ?? '—';
                              const weight = item.weightGrams ?? item.weight ?? snap.weightGrams ?? 0;
                              const qty = item.quantity ?? 1;
                              const milyem = item.milyem ?? snap.milyem ?? 0;
                              const iscilikMilyem = item.iscilikMilyem ?? snap.iscilikMilyem ?? 0;
                              const totalM = item.totalMilyem ?? snap.totalMilyem ?? (milyem + iscilikMilyem);

                              // Demo modda mock ürün görseli
                              let imgSrc = null;
                              if (item.productId) {
                                const mockP = mockProducts.find(p => p.id === item.productId);
                                imgSrc = mockP?.images?.[0];
                              }

                              return (
                                <div key={i} className="flex items-center gap-3 bg-dark-700/50 rounded-xl p-3">
                                  {imgSrc && (
                                    <img src={imgSrc} alt="" className="w-12 h-12 rounded-lg object-cover" />
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-white truncate">{name}</p>
                                    <p className="text-xs text-dark-400">
                                      {weight}g × {qty} adet = {(weight * qty).toFixed(1)}g
                                    </p>
                                  </div>
                                  <div className="text-right shrink-0">
                                    <p className="text-xs text-gold-400 font-semibold flex items-center gap-1 justify-end">
                                      <Layers size={11} /> {totalM} m
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {order.notes && (
                        <div className="text-xs text-dark-400 bg-dark-700/30 rounded-lg p-3">
                          <span className="text-dark-300 font-medium">Not: </span>{order.notes}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button
                className="p-2 rounded-lg border border-dark-600 hover:border-dark-400 disabled:opacity-30 transition-all"
                disabled={page === 0}
                onClick={() => setPage(p => p - 1)}
              >
                <ChevronLeft size={16} className="text-dark-300" />
              </button>
              <span className="text-sm text-dark-400">
                Sayfa {page + 1} / {totalPages}
              </span>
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
