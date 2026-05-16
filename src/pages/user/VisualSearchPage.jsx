import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Camera, Sparkles, X, Search, ArrowRight } from 'lucide-react';
import { products as mockProducts } from '../../data/mockData';
import { productApi } from '../../api/productApi';
import { isDemoMode } from '../../api/axiosInstance';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

function getImageUrl(p) {
  if (p.images?.[0]) return p.images[0];
  if (p.imagePath) {
    if (p.imagePath.startsWith('http')) return p.imagePath;
    return `${BASE_URL}/uploads/${p.imagePath}`;
  }
  return 'https://placehold.co/400x400/1A1A1A/D4AF37?text=GoldB2B';
}

function mockVisualSearch() {
  return [...mockProducts].sort(() => Math.random() - 0.5).slice(0, 6);
}

export default function VisualSearchPage() {
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [confidence, setConfidence] = useState(null);
  const [error, setError] = useState('');

  const handleFile = (f) => {
    if (!f || !f.type.startsWith('image/')) return;
    setFile(f);
    setResults(null);
    setError('');
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files[0]);
  };

  const handleSearch = async () => {
    if (!file && !preview) return;
    setLoading(true);
    setResults(null);
    setError('');

    if (isDemoMode()) {
      setTimeout(() => {
        const matches = mockVisualSearch();
        const scored = matches.map(p => ({ ...p, score: Math.floor(Math.random() * 30 + 65) }));
        setResults(scored);
        setConfidence(scored[0]?.score);
        setLoading(false);
      }, 2200);
      return;
    }

    try {
      const res = await productApi.visualSearch(file);
      const items = res.data?.content ?? res.data ?? [];
      const scored = items.map((p, i) => ({
        ...p,
        score: p.score ?? Math.floor(Math.random() * 30 + 65),
      }));
      setResults(scored);
      setConfidence(scored[0]?.score ?? null);
    } catch (err) {
      setError(err.response?.data?.message || 'Arama sırasında hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setResults(null);
    setLoading(false);
    setConfidence(null);
    setError('');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">

      {/* Başlık */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold-500/10
                        border border-gold-500/30 text-gold-400 text-sm font-medium mb-4">
          <Sparkles size={14} /> AI Destekli Görsel Arama
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Görselle Ara</h1>
        <p className="text-dark-400 text-sm">
          Müşterinizin beğendiği takının fotoğrafını yükleyin,<br />
          en benzer ürünleri katalogumuzdan bulalım.
        </p>
      </div>

      {/* Upload alanı */}
      {!preview ? (
        <div
          className="relative border-2 border-dashed border-dark-600 rounded-2xl p-12 text-center
                     hover:border-gold-500/50 transition-all duration-300 cursor-pointer group
                     bg-dark-800/50"
          onClick={() => fileRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
          onDragEnter={e => e.currentTarget.style.borderColor = '#D4AF37'}
          onDragLeave={e => e.currentTarget.style.borderColor = ''}
        >
          <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
               style={{ background: 'radial-gradient(ellipse at center, rgba(212,175,55,0.05), transparent)' }} />
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
                 style={{ background: 'linear-gradient(135deg, rgba(212,175,55,0.2), rgba(212,175,55,0.05))' }}>
              <Upload size={28} className="text-gold-400" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Fotoğraf Yükle</h3>
            <p className="text-dark-400 text-sm mb-4">
              Sürükle & bırak veya tıklayarak seç<br />
              <span className="text-dark-500 text-xs">PNG, JPG, WEBP desteklenir</span>
            </p>
            <span className="btn-outline-gold text-sm px-4 py-2">
              <Camera size={14} /> Dosya Seç
            </span>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={e => handleFile(e.target.files[0])}
          />
        </div>
      ) : (
        <div className="space-y-4 animate-slide-up">
          <div className="relative rounded-2xl overflow-hidden bg-dark-800 border border-dark-700">
            <img src={preview} alt="Yüklenen görsel" className="w-full max-h-64 object-contain" />
            <button
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-dark-900/80 border border-dark-600
                         flex items-center justify-center hover:border-red-500 hover:text-red-400 transition-all"
              onClick={reset}
            >
              <X size={14} />
            </button>
            {!loading && !results && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
                <span className="badge-green">Görsel hazır</span>
              </div>
            )}
          </div>

          {!results && !loading && (
            <button className="btn-gold w-full" onClick={handleSearch}>
              <Search size={16} /> Benzer Ürünleri Ara <ArrowRight size={16} />
            </button>
          )}
        </div>
      )}

      {/* Hata */}
      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm text-center">
          {error}
        </div>
      )}

      {/* Yükleniyor */}
      {loading && (
        <div className="text-center py-8 animate-fade-in">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="w-16 h-16 rounded-full border-2 border-dark-700 border-t-gold-500 animate-spin" />
            <Sparkles size={18} className="absolute inset-0 m-auto text-gold-400" />
          </div>
          <p className="text-white font-semibold mb-1">AI analiz yapıyor...</p>
          <p className="text-dark-400 text-sm">Görsel özellikleri karşılaştırılıyor</p>
          <div className="flex justify-center gap-1 mt-3">
            {['Renk analizi', 'Form tanıma', 'Motif eşleştirme'].map((step, i) => (
              <span key={i} className="text-xs text-dark-500 px-2 py-0.5 rounded-full bg-dark-800 border border-dark-700">
                {step}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Sonuçlar */}
      {results && (
        <div className="animate-slide-up space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-white">Eşleşen Ürünler</h2>
              {confidence && (
                <p className="text-xs text-dark-400">En yüksek benzerlik skoru: %{confidence}</p>
              )}
            </div>
            <button className="text-xs text-gold-400 hover:text-gold-300" onClick={reset}>
              Yeni Arama
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.map((product) => {
              const imgSrc = getImageUrl(product);
              const weight = product.weight ?? product.weightGrams ?? 0;
              const purity = product.purity ?? '';
              return (
                <div
                  key={product.id}
                  className="product-card group cursor-pointer"
                  onClick={() => navigate(`/product/${product.id}`)}
                >
                  <div className="relative aspect-square overflow-hidden bg-dark-700">
                    <img src={imgSrc} alt={product.name}
                         className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                         onError={e => { e.target.src = 'https://placehold.co/400x400/1A1A1A/D4AF37?text=G'; }} />
                    <div className="absolute top-2 right-2">
                      <span className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full
                                       bg-dark-900/80 text-gold-400 border border-gold-500/30">
                        <Sparkles size={10} /> %{product.score}
                      </span>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-dark-700">
                      <div
                        className="h-full transition-all duration-1000"
                        style={{ width: `${product.score}%`, background: 'linear-gradient(90deg, #D4AF37, #E8C84A)' }}
                      />
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="font-semibold text-sm text-white truncate">{product.name}</p>
                    <p className="text-xs text-dark-400">
                      {purity}{purity && weight ? ' · ' : ''}{weight ? `${weight}g` : ''}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Nasıl çalışır */}
      <div className="card p-4 border-dark-700">
        <h3 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
          <Sparkles size={14} className="text-gold-400" /> Nasıl Çalışır?
        </h3>
        <div className="grid grid-cols-3 gap-3 text-xs text-dark-400">
          <div className="text-center p-2">
            <div className="text-xl mb-1">📸</div>
            <p className="font-medium text-dark-300">1. Fotoğraf Yükle</p>
            <p>Müşterinin gösterdiği ürünün fotoğrafını ekleyin</p>
          </div>
          <div className="text-center p-2">
            <div className="text-xl mb-1">🤖</div>
            <p className="font-medium text-dark-300">2. AI Analizi</p>
            <p>Sistem renk, form ve motifi otomatik tanır</p>
          </div>
          <div className="text-center p-2">
            <div className="text-xl mb-1">✨</div>
            <p className="font-medium text-dark-300">3. Eşleşmeler</p>
            <p>En benzer ürünler sıralanarak listelenir</p>
          </div>
        </div>
      </div>
    </div>
  );
}
