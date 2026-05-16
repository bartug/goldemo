import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, X, TrendingUp, Sparkles, Eye, EyeOff, ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import ProductCard from '../../components/ui/ProductCard';
import { productApi } from '../../api/productApi';
import { categories as mockCategories, purities } from '../../data/mockData';
import { isDemoMode } from '../../api/axiosInstance';

// Demo modda kullanılacak mock ürünleri içe aktar
import { products as mockProducts } from '../../data/mockData';

const PAGE_SIZE = 12;

const SORT_MAP = {
  featured: 'isFeatured,desc',
  new:      'createdAt,desc',
  stock:    'stock,desc',
  weight:   'weightGrams,desc',
};

export default function MarketplacePage() {
  const navigate = useNavigate();
  const { sensitiveVisible, setSensitiveVisible } = useApp();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPurity, setSelectedPurity] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [sort, setSort] = useState('featured');

  // Pagination
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Veri
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(mockCategories);
  const [loading, setLoading] = useState(false);

  // ── Kategorileri yükle ────────────────────────────────────────────────────
  useEffect(() => {
    if (isDemoMode()) return;
    productApi.getCategories()
      .then(res => {
        const cats = res.data;
        if (Array.isArray(cats) && cats.length > 0) setCategories(cats);
      })
      .catch(() => {});
  }, []);

  // ── Ürünleri yükle ───────────────────────────────────────────────────────
  const loadProducts = useCallback(async () => {
    if (isDemoMode()) {
      // Demo modda mock filtreleme
      let list = [...mockProducts];
      if (search) {
        const q = search.toLowerCase();
        list = list.filter(p =>
          p.name?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
        );
      }
      if (selectedCategory) list = list.filter(p => p.category === selectedCategory);
      // Pagination simülasyonu
      setTotalElements(list.length);
      setTotalPages(Math.max(1, Math.ceil(list.length / PAGE_SIZE)));
      setProducts(list.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE));
      return;
    }

    setLoading(true);
    try {
      const res = await productApi.getProducts({
        page,
        size: PAGE_SIZE,
        category: selectedCategory || undefined,
        search: search || undefined,
        sort: SORT_MAP[sort],
        status: 'ACTIVE',
      });
      const data = res.data;
      // Spring Page<T> formatı
      const content = data.content ?? data;
      setProducts(content);
      setTotalPages(data.totalPages ?? 1);
      setTotalElements(data.totalElements ?? content.length);
    } catch (_) {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, selectedCategory, sort]);

  useEffect(() => {
    setPage(0); // filtre/arama değişince ilk sayfaya dön
  }, [search, selectedCategory, selectedPurity, sort]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const hasFilters = selectedCategory || selectedPurity;

  const clearFilters = () => {
    setSelectedCategory('');
    setSelectedPurity('');
    setSearch('');
  };

  // Demo modda purity filtresi uygula (API yoksa)
  const displayedProducts = isDemoMode() && selectedPurity
    ? products.filter(p => p.purity === selectedPurity)
    : products;

  return (
    <div className="space-y-6">

      {/* Hero banner */}
      <div className="relative rounded-2xl overflow-hidden h-36"
           style={{ background: 'linear-gradient(135deg, #0D0D0D 0%, #1A1500 60%, #0D0D0D 100%)' }}>
        <div className="absolute inset-0 opacity-10"
             style={{ background: 'radial-gradient(ellipse at 70% 50%, #D4AF37, transparent)' }} />
        <div className="relative p-6 flex items-center justify-between h-full">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">
              <span className="gold-text">Altın</span> Vitrin
            </h1>
            <p className="text-dark-300 text-sm">
              {totalElements > 0 ? `${totalElements}+` : mockProducts.length + '+'} ürün · Gram ve milyem üzerinden talep
            </p>
          </div>
          <div className="hidden md:flex gap-3">
            {categories.slice(0, 3).map((cat, i) => (
              <div key={cat.id || i} className="text-center">
                <div className="text-2xl mb-1">{cat.icon || '💍'}</div>
                <p className="text-xs text-dark-300">{cat.name}</p>
                {cat.count != null && (
                  <p className="text-xs text-gold-400 font-semibold">{cat.count} ürün</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Search + Filter bar */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-400" />
          <input
            type="text"
            className="input-dark pl-10 h-11"
            placeholder="Ürün adı ile ara (örnek: narlı kolye, baget yüzük…)"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button
              className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400 hover:text-white"
              onClick={() => setSearch('')}
            >
              <X size={14} />
            </button>
          )}
        </div>
        <button
          className="btn-outline-gold h-11 px-4 flex items-center gap-2"
          onClick={() => setShowFilters(!showFilters)}
        >
          <SlidersHorizontal size={16} />
          <span className="hidden sm:inline">Filtreler</span>
          {hasFilters && (
            <span className="w-5 h-5 rounded-full bg-gold-500 text-dark-900 text-xs font-bold
                            flex items-center justify-center">
              {[selectedCategory, selectedPurity].filter(Boolean).length}
            </span>
          )}
        </button>
        <button
          className="btn-ghost h-11 px-3 border border-dark-600"
          onClick={() => navigate('/visual-search')}
          title="Görsel ile ara"
        >
          <Sparkles size={16} className="text-gold-400" />
        </button>
      </div>

      {/* Genişleyen filtreler */}
      {showFilters && (
        <div className="card p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-slide-up">
          <div>
            <label className="block text-xs font-medium text-dark-300 mb-2">Kategori</label>
            <select
              className="input-dark h-10 text-sm"
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
            >
              <option value="">Tüm Kategoriler</option>
              {categories.map((c, i) => (
                <option key={c.id || i} value={c.id || c.name}>
                  {c.icon ? `${c.icon} ` : ''}{c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-dark-300 mb-2">Ayar</label>
            <select
              className="input-dark h-10 text-sm"
              value={selectedPurity}
              onChange={e => setSelectedPurity(e.target.value)}
            >
              <option value="">Tüm Ayarlar</option>
              {purities.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          {hasFilters && (
            <div className="sm:col-span-2 flex justify-end">
              <button className="text-xs text-red-400 hover:text-red-300 transition-colors" onClick={clearFilters}>
                ✕ Filtreleri Temizle
              </button>
            </div>
          )}
        </div>
      )}

      {/* Kategori pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        <button
          className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
            !selectedCategory ? 'text-dark-900' : 'border border-dark-600 text-dark-400 hover:border-dark-500 hover:text-dark-200'
          }`}
          style={!selectedCategory ? { background: 'linear-gradient(135deg, #D4AF37, #E8C84A)' } : {}}
          onClick={() => setSelectedCategory('')}
        >
          Tümü
        </button>
        {categories.map((cat, i) => (
          <button
            key={cat.id || i}
            className={`shrink-0 flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
              selectedCategory === (cat.id || cat.name)
                ? 'text-dark-900'
                : 'border border-dark-600 text-dark-400 hover:border-dark-500 hover:text-dark-200'
            }`}
            style={selectedCategory === (cat.id || cat.name) ? { background: 'linear-gradient(135deg, #D4AF37, #E8C84A)' } : {}}
            onClick={() => {
              const val = cat.id || cat.name;
              setSelectedCategory(selectedCategory === val ? '' : val);
            }}
          >
            {cat.icon && cat.icon} {cat.name}
          </button>
        ))}
      </div>

      {/* Sıralama + sayaç */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-dark-400">
          <span className="text-white font-semibold">{displayedProducts.length}</span> ürün
          {totalElements > PAGE_SIZE && (
            <span className="text-dark-500 ml-1">/ {totalElements} toplam</span>
          )}
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSensitiveVisible(!sensitiveVisible)}
            className="flex items-center gap-1.5 text-xs text-dark-400 hover:text-white transition-colors px-2.5 py-1.5 rounded-lg border border-dark-700 hover:border-dark-500"
            title={sensitiveVisible ? 'Gram/milyem değerlerini gizle' : 'Gram/milyem değerlerini göster'}
          >
            {sensitiveVisible ? <EyeOff size={13} /> : <Eye size={13} />}
          </button>
          <TrendingUp size={14} className="text-dark-400" />
          <select
            className="bg-dark-800 border border-dark-600 text-sm text-white rounded-lg px-3 py-1.5
                       focus:outline-none focus:border-gold-500"
            value={sort}
            onChange={e => setSort(e.target.value)}
          >
            <option value="featured">Öne Çıkanlar</option>
            <option value="new">En Yeniler</option>
            <option value="stock">Stok Durumu</option>
            <option value="weight">Gram (Yüksekten)</option>
          </select>
        </div>
      </div>

      {/* Ürün grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          {Array.from({ length: PAGE_SIZE }).map((_, i) => (
            <div key={i} className="card h-72 animate-pulse bg-dark-800" />
          ))}
        </div>
      ) : displayedProducts.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
            {displayedProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                className="p-2 rounded-lg border border-dark-600 hover:border-dark-400 disabled:opacity-30 transition-all"
                disabled={page === 0}
                onClick={() => setPage(p => p - 1)}
              >
                <ChevronLeft size={16} className="text-dark-300" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i).map(i => (
                <button
                  key={i}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
                    i === page
                      ? 'text-dark-900 font-bold'
                      : 'border border-dark-600 text-dark-400 hover:border-dark-400 hover:text-white'
                  }`}
                  style={i === page ? { background: 'linear-gradient(135deg, #D4AF37, #E8C84A)' } : {}}
                  onClick={() => setPage(i)}
                >
                  {i + 1}
                </button>
              ))}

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
      ) : (
        <div className="text-center py-16">
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="text-lg font-semibold text-white mb-2">Ürün bulunamadı</h3>
          <p className="text-dark-400 text-sm mb-4">Farklı filtreler ya da arama terimleri deneyin</p>
          <button className="btn-outline-gold" onClick={clearFilters}>Filtreleri Temizle</button>
        </div>
      )}
    </div>
  );
}
