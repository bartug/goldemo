import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, Trash2, CheckCircle, ArrowRight, Hash, Scale, Layers } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { calcIscilikGram, getTotalMilyem } from '../../data/mockData';
import { orderApi } from '../../api/orderApi';
import { isDemoMode } from '../../api/axiosInstance';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

function getImageUrl(p) {
  if (p.images?.[0]) return p.images[0];
  if (p.imagePath) {
    if (p.imagePath.startsWith('http')) return p.imagePath;
    return `${BASE_URL}/uploads/${p.imagePath}`;
  }
  return 'https://placehold.co/80x80/1A1A1A/D4AF37?text=G';
}

export default function CartPage() {
  const navigate = useNavigate();
  const { cart, removeFromCart, clearCart } = useApp();
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSend = async () => {
    setError('');
    setLoading(true);

    if (isDemoMode()) {
      // Demo modda gerçek API çağrısı yapma
      setSent(true);
      setTimeout(() => {
        clearCart();
        navigate('/orders');
      }, 2200);
      setLoading(false);
      return;
    }

    try {
      const items = cart.map(({ product, quantity }) => ({
        productId: product.id,
        quantity,
      }));
      await orderApi.createOrder({ items, notes: note });
      setSent(true);
      setTimeout(() => {
        clearCart();
        navigate('/orders');
      }, 2200);
    } catch (err) {
      setError(err.response?.data?.message || 'Sipariş gönderilemedi. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  const totalGrams = cart.reduce((s, i) => s + (i.product.weight ?? i.product.weightGrams ?? 0) * i.quantity, 0);
  const totalIscilik = cart.reduce(
    (s, i) => s + calcIscilikGram(i.product.weight ?? i.product.weightGrams ?? 0, i.product.iscilikMilyem ?? 0),
    0
  );

  if (sent) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[55vh] animate-fade-in text-center px-4">
        <div className="w-20 h-20 rounded-full flex items-center justify-center mb-5"
             style={{ background: 'linear-gradient(135deg, #D4AF37, #E8C84A)' }}>
          <CheckCircle size={38} className="text-dark-900" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Talebiniz İletildi</h2>
        <p className="text-dark-400 text-sm max-w-xs leading-relaxed">
          Operasyon ekibi talebinizi inceledikten sonra tarafınıza dönüş sağlayacaktır.
        </p>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[55vh] animate-fade-in text-center px-4">
        <ClipboardList size={48} className="text-dark-600 mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">Talep listeniz boş</h2>
        <p className="text-dark-400 text-sm mb-6">Ürün detayından sipariş talebi oluşturabilirsiniz.</p>
        <button className="btn-gold" onClick={() => navigate('/marketplace')}>
          Ürünlere Göz At
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">

      <div>
        <h1 className="text-xl font-bold text-white">Sipariş Talebi</h1>
        <p className="text-dark-400 text-sm mt-1">
          Seçtiğiniz ürünler operasyon ekibine iletilecektir.
        </p>
      </div>

      {/* Ürün tablosu */}
      <div className="card overflow-hidden">
        <div className="grid grid-cols-12 gap-2 px-4 py-2.5 border-b border-dark-700 text-xs font-semibold text-dark-400 uppercase tracking-wider">
          <div className="col-span-4">Ürün</div>
          <div className="col-span-2 text-center hidden sm:flex items-center justify-center gap-1">
            <Hash size={10} /> Kod
          </div>
          <div className="col-span-2 text-center flex items-center justify-center gap-1">
            <Scale size={10} /> Gram
          </div>
          <div className="col-span-2 text-center flex items-center justify-center gap-1">
            <Layers size={10} /> Milyem
          </div>
          <div className="col-span-1 text-center hidden sm:flex items-center justify-center gap-1 text-dark-500">
            İşçilik g
          </div>
          <div className="col-span-1" />
        </div>

        <div className="divide-y divide-dark-700/60">
          {cart.map(({ product, quantity }) => {
            const weight = product.weight ?? product.weightGrams ?? 0;
            const milyem = product.milyem ?? 0;
            const iscilikMilyem = product.iscilikMilyem ?? 0;
            const totalM = product.totalMilyem ?? getTotalMilyem(milyem, iscilikMilyem);
            const iscGram = calcIscilikGram(weight, iscilikMilyem);
            const imgSrc = getImageUrl(product);

            return (
              <div
                key={product.id}
                className="grid grid-cols-12 gap-2 items-center px-4 py-3 hover:bg-dark-700/20 transition-colors"
              >
                <div className="col-span-4 flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-dark-700 shrink-0">
                    <img src={imgSrc} alt={product.name} className="w-full h-full object-cover"
                         onError={e => { e.target.src = 'https://placehold.co/40x40/1A1A1A/D4AF37?text=G'; }} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{product.name}</p>
                    <p className="text-xs text-dark-500">{product.purity ?? ''}</p>
                    {quantity > 1 && <p className="text-xs text-gold-400">×{quantity}</p>}
                  </div>
                </div>

                <div className="col-span-2 text-center hidden sm:block">
                  <span className="text-xs font-mono text-gold-400 bg-gold-500/10 px-2 py-0.5 rounded">
                    {product.productCode ?? '—'}
                  </span>
                </div>

                <div className="col-span-2 text-center">
                  <span className="text-sm font-semibold text-white">{(weight * quantity).toFixed(1)}g</span>
                </div>

                <div className="col-span-2 text-center">
                  <span className="text-sm font-bold text-gold-400">{totalM}</span>
                </div>

                <div className="col-span-1 text-center hidden sm:block">
                  <span className="text-xs text-dark-400">{(iscGram * quantity).toFixed(2)}g</span>
                </div>

                <div className="col-span-1 flex justify-end">
                  <button
                    className="w-7 h-7 flex items-center justify-center rounded-lg
                               text-dark-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                    onClick={() => removeFromCart(product.id)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-4 py-3 border-t border-dark-700 bg-dark-800/60 flex items-center justify-between text-sm flex-wrap gap-2">
          <span className="text-dark-400">{cart.length} ürün çeşidi</span>
          <div className="flex items-center gap-4">
            <span className="text-dark-400">
              Toplam:{' '}
              <span className="text-white font-semibold">{totalGrams.toFixed(1)}g</span>
            </span>
            <span className="text-dark-400">
              İşçilik:{' '}
              <span className="text-gold-400 font-semibold">{totalIscilik.toFixed(2)}g</span>
            </span>
          </div>
        </div>
      </div>

      {/* Not */}
      <div>
        <label className="block text-xs font-semibold text-dark-400 uppercase tracking-wider mb-2">
          Not
        </label>
        <textarea
          className="input-dark text-sm resize-none"
          rows={4}
          placeholder="Ek talepler, ölçüler, özel notlar..."
          value={note}
          onChange={e => setNote(e.target.value)}
        />
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm text-center">
          {error}
        </div>
      )}

      <div className="space-y-3">
        <button className="btn-gold w-full" onClick={handleSend} disabled={loading}>
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full border-2 border-dark-900 border-t-transparent animate-spin" />
              Gönderiliyor...
            </span>
          ) : (
            <><ClipboardList size={16} /> Talebi Gönder <ArrowRight size={16} /></>
          )}
        </button>
        <p className="text-xs text-dark-500 text-center leading-relaxed">
          Operasyon ekibi talebinizi inceledikten sonra tarafınıza dönüş sağlayacaktır.
        </p>
      </div>

      <div className="flex justify-end">
        <button
          className="text-xs text-dark-600 hover:text-red-400 transition-colors flex items-center gap-1"
          onClick={clearCart}
        >
          <Trash2 size={11} /> Listeyi Temizle
        </button>
      </div>
    </div>
  );
}
