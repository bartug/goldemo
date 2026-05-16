import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ClipboardList, CheckCircle,
  ChevronLeft, ChevronRight, Share2,
  Package, Zap, Scale, Layers, Clock, ArrowRight, Plus,
  Eye, EyeOff
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { productApi } from '../../api/productApi';
import { products as mockProducts, getTotalMilyem } from '../../data/mockData';
import { isDemoMode } from '../../api/axiosInstance';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

function getImageUrl(imagePath) {
  if (!imagePath) return 'https://placehold.co/400x400/1A1A1A/D4AF37?text=GoldB2B';
  if (imagePath.startsWith('http')) return imagePath;
  return `${BASE_URL}/uploads/${imagePath}`;
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, sensitiveVisible, setSensitiveVisible } = useApp();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [added, setAdded] = useState(false);
  const [techNote, setTechNote] = useState('');

  useEffect(() => {
    setLoading(true);
    setAdded(false);
    setActiveImg(0);

    if (isDemoMode()) {
      const p = mockProducts.find(p => p.id === Number(id));
      setProduct(p || null);
      if (p) {
        setRelated(mockProducts.filter(r => r.category === p.category && r.id !== p.id).slice(0, 4));
      }
      setLoading(false);
      return;
    }

    Promise.all([
      productApi.getProduct(id),
      productApi.getRelated(id).catch(() => ({ data: [] })),
    ])
      .then(([prodRes, relRes]) => {
        setProduct(prodRes.data);
        setRelated(relRes.data?.content ?? relRes.data ?? []);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, 1);
    setAdded(true);
  };

  const masked = <span className="tracking-widest text-dark-500">•••</span>;

  // ── Normalise alanlar (API vs mock) ───────────────────────────────────────
  const images = product
    ? product.images
      ? product.images
      : product.imagePath
        ? [getImageUrl(product.imagePath)]
        : ['https://placehold.co/400x400/1A1A1A/D4AF37?text=GoldB2B']
    : [];

  const weight = product?.weight ?? product?.weightGrams ?? 0;
  const milyem = product?.milyem ?? 0;
  const iscilikMilyem = product?.iscilikMilyem ?? 0;
  const totalMilyem = product?.totalMilyem ?? getTotalMilyem(milyem, iscilikMilyem);
  const stock = product?.stock ?? 0;
  const minOrder = product?.minOrder ?? 1;
  const purity = product?.purity ?? (milyem === 916 ? '22 Ayar' : milyem === 750 ? '18 Ayar' : milyem === 585 ? '14 Ayar' : '');
  const tags = product?.tags ?? [];

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-6 w-32 bg-dark-700 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="aspect-square bg-dark-800 rounded-2xl" />
          <div className="space-y-4">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-10 bg-dark-800 rounded" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-20">
        <p className="text-dark-400">Ürün bulunamadı.</p>
        <button className="btn-gold mt-4" onClick={() => navigate('/marketplace')}>Markete Dön</button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <button
          className="flex items-center gap-1 text-dark-400 hover:text-gold-400 transition-colors"
          onClick={() => navigate('/marketplace')}
        >
          <ArrowLeft size={14} /> Vitrin
        </button>
        <span className="text-dark-600">/</span>
        <span className="text-dark-400 truncate">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Görsel galeri */}
        <div className="space-y-3">
          <div className="relative rounded-2xl overflow-hidden bg-dark-800 aspect-square">
            <img
              src={images[activeImg] || images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={e => { e.target.src = 'https://placehold.co/400x400/1A1A1A/D4AF37?text=GoldB2B'; }}
            />
            {images.length > 1 && (
              <>
                <button
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full
                             bg-dark-900/70 border border-dark-600 flex items-center justify-center
                             hover:border-gold-500 transition-all"
                  onClick={() => setActiveImg(i => (i - 1 + images.length) % images.length)}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full
                             bg-dark-900/70 border border-dark-600 flex items-center justify-center
                             hover:border-gold-500 transition-all"
                  onClick={() => setActiveImg(i => (i + 1) % images.length)}
                >
                  <ChevronRight size={16} />
                </button>
              </>
            )}
            <div className="absolute top-3 left-3 flex gap-2">
              {product.isNew && <span className="badge-gold">YENİ</span>}
              {product.source === 'WHATSAPP' && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 border border-green-500/30">
                  WhatsApp
                </span>
              )}
            </div>
          </div>
          {images.length > 1 && (
            <div className="flex gap-2">
              {images.map((img, i) => (
                <button
                  key={i}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                    i === activeImg ? 'border-gold-500' : 'border-dark-600 opacity-60 hover:opacity-100'
                  }`}
                  onClick={() => setActiveImg(i)}
                >
                  <img src={img} alt="" className="w-full h-full object-cover"
                       onError={e => { e.target.src = 'https://placehold.co/80x80/1A1A1A/D4AF37?text=G'; }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Ürün bilgileri */}
        <div className="space-y-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {purity && <span className="badge-gold">{purity}</span>}
                {product.productCode && (
                  <span className="text-xs font-mono text-gold-400 bg-gold-500/10 px-2 py-0.5 rounded border border-gold-500/20">
                    {product.productCode}
                  </span>
                )}
              </div>
              <button className="btn-ghost p-2"><Share2 size={16} /></button>
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">{product.name}</h1>
          </div>

          {/* Teknik bilgi grid */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-dark-500 uppercase tracking-wider font-semibold">Teknik Bilgiler</p>
              <button
                onClick={() => setSensitiveVisible(!sensitiveVisible)}
                className="flex items-center gap-1 text-xs text-dark-500 hover:text-dark-300 transition-colors"
              >
                {sensitiveVisible ? <EyeOff size={12} /> : <Eye size={12} />}
                {sensitiveVisible ? 'Gizle' : 'Göster'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="card p-3 space-y-1">
                <p className="text-dark-400 text-xs flex items-center gap-1">
                  <Scale size={11} className="text-gold-400" /> Gram
                </p>
                <p className="text-white font-bold">
                  {sensitiveVisible ? `${weight} g` : masked}
                </p>
              </div>
              <div className="card p-3 space-y-1">
                <p className="text-dark-400 text-xs flex items-center gap-1">
                  <Layers size={11} className="text-gold-400" /> Altın Milyem
                </p>
                <p className="text-white font-bold">
                  {sensitiveVisible ? milyem : masked}
                </p>
              </div>
              <div className="card p-3 space-y-1">
                <p className="text-dark-400 text-xs flex items-center gap-1">
                  <Plus size={11} className="text-gold-400" /> İşçilik Milyem
                </p>
                <p className="text-white font-bold">
                  {sensitiveVisible ? iscilikMilyem : masked}
                </p>
              </div>
              <div className="card p-3 space-y-1 col-span-2">
                <p className="text-dark-400 text-xs flex items-center gap-1">
                  <Layers size={11} className="text-gold-500" /> Toplam Milyem
                </p>
                <p className="text-gold-400 font-bold text-lg">
                  {sensitiveVisible ? totalMilyem : masked}
                </p>
              </div>
              <div className="card p-3 space-y-1">
                <p className="text-dark-400 text-xs flex items-center gap-1">
                  <Clock size={11} className="text-gold-400" /> Üretim
                </p>
                <p className="text-white font-bold text-xs leading-tight">
                  {product.productionDays ?? product.productionTime ?? '—'}
                </p>
              </div>
            </div>
          </div>

          {/* Stok + min sipariş */}
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1.5">
              <Package size={14} className="text-gold-400" />
              <span className="text-dark-300">Stok:</span>
              <span className={`font-semibold ${stock > 10 ? 'text-green-400' : stock > 0 ? 'text-yellow-400' : 'text-red-400'}`}>
                {stock > 0 ? `${stock} adet` : 'Stokta yok'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap size={14} className="text-gold-400" />
              <span className="text-dark-300">Min. Sipariş:</span>
              <span className="font-semibold text-white">{minOrder} adet</span>
            </div>
          </div>

          {/* Açıklama */}
          {product.description && (
            <p className="text-dark-300 text-sm leading-relaxed">{product.description}</p>
          )}

          {/* Etiketler */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <span key={tag} className="text-xs px-3 py-1 rounded-full bg-dark-700 text-dark-300">#{tag}</span>
              ))}
            </div>
          )}

          {/* Teknik not */}
          <div>
            <label className="block text-xs font-semibold text-dark-400 uppercase tracking-wider mb-2">
              Teknik Açıklama / Özel Not
            </label>
            <textarea
              className="input-dark text-sm resize-none"
              rows={3}
              placeholder="Ölçü, beden, özel tasarım detayları, kaplama tercihi..."
              value={techNote}
              onChange={e => setTechNote(e.target.value)}
            />
          </div>

          {/* CTA */}
          <div className="space-y-2">
            {!added ? (
              <button
                className="btn-gold w-full"
                onClick={handleAddToCart}
                disabled={stock === 0}
              >
                <ClipboardList size={16} />
                Sipariş Talebi Oluştur
              </button>
            ) : (
              <div className="space-y-2">
                <div className="w-full flex items-center justify-center gap-2 py-3 rounded-xl
                                bg-green-500/10 border border-green-500/30 text-green-400 font-semibold text-sm">
                  <CheckCircle size={16} /> Talep Listesine Eklendi
                </div>
                <button
                  className="w-full flex items-center justify-center gap-2 text-sm text-gold-400
                             hover:text-gold-300 transition-colors py-2"
                  onClick={() => navigate('/cart')}
                >
                  Talep listesini görüntüle <ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Benzer ürünler */}
      {related.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-white mb-4">Benzer Ürünler</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {related.map(p => {
              const rImages = p.images ?? (p.imagePath ? [getImageUrl(p.imagePath)] : ['https://placehold.co/400x400/1A1A1A/D4AF37?text=G']);
              const rWeight = p.weight ?? p.weightGrams ?? 0;
              const rTotal = p.totalMilyem ?? getTotalMilyem(p.milyem ?? 0, p.iscilikMilyem ?? 0);
              return (
                <div
                  key={p.id}
                  className="product-card cursor-pointer"
                  onClick={() => { navigate(`/product/${p.id}`); window.scrollTo(0, 0); }}
                >
                  <div className="aspect-square bg-dark-700 overflow-hidden">
                    <img src={rImages[0]} alt={p.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                         onError={e => { e.target.src = 'https://placehold.co/400x400/1A1A1A/D4AF37?text=G'; }} />
                  </div>
                  <div className="p-3">
                    <p className="text-xs text-white font-medium truncate">{p.name}</p>
                    <p className="text-xs text-dark-400 mt-0.5">
                      {sensitiveVisible ? `${rWeight}g · ${rTotal} milyem` : '••• · ••• milyem'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
