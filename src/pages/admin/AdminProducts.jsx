import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Plus, Search, Edit2, Trash2,
  Package, Upload, X, Save, Layers, ChevronLeft, ChevronRight
} from 'lucide-react';
import { products as mockProducts, categories, producers, purities, getTotalMilyem, calcIscilikGram } from '../../data/mockData';
import { productApi } from '../../api/productApi';
import { isDemoMode } from '../../api/axiosInstance';

const PAGE_SIZE = 20;
const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

const PURITY_TO_MILYEM = { '8 Ayar': 333, '14 Ayar': 585, '18 Ayar': 750, '21 Ayar': 875, '22 Ayar': 916 };

function getImageUrl(p) {
  if (p.images?.[0]) return p.images[0];
  if (p.imagePath) {
    if (p.imagePath.startsWith('http')) return p.imagePath;
    return `${BASE_URL}/uploads/${p.imagePath}`;
  }
  return 'https://placehold.co/40x40/1A1A1A/D4AF37?text=G';
}

const EMPTY_FORM = {
  name: '', category: 'bilezik', producerId: 1, purity: '14 Ayar',
  weightGrams: '', iscilikMilyem: '', stock: '', minOrder: 1,
  productionDays: '5–7 iş günü',
  description: '', tags: '', isNew: false, isFeatured: false,
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [modalError, setModalError] = useState('');
  const fileInputRef = useRef(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    if (isDemoMode()) {
      let list = [...mockProducts];
      if (search) {
        const q = search.toLowerCase();
        list = list.filter(p =>
          p.name.toLowerCase().includes(q) ||
          p.tags?.some(t => t.includes(q))
        );
      }
      if (filterCat) list = list.filter(p => p.category === filterCat);
      setProducts(list);
      setTotalElements(list.length);
      setTotalPages(1);
      setLoading(false);
      return;
    }
    try {
      const res = await productApi.getProducts({
        page, size: PAGE_SIZE,
        category: filterCat || undefined,
        search: search || undefined,
      });
      const data = res.data;
      const content = data.content ?? data;
      setProducts(content);
      setTotalPages(data.totalPages ?? 1);
      setTotalElements(data.totalElements ?? content.length);
    } catch (_) {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, filterCat]);

  useEffect(() => { setPage(0); }, [search, filterCat]);
  useEffect(() => { loadProducts(); }, [loadProducts]);

  const openCreate = () => {
    setEditProduct(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setImagePreview(null);
    setModalError('');
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditProduct(p);
    setForm({
      name: p.name ?? '',
      category: p.category ?? 'bilezik',
      producerId: p.producerId ?? 1,
      purity: p.purity ?? '14 Ayar',
      weightGrams: p.weight ?? p.weightGrams ?? '',
      iscilikMilyem: p.iscilikMilyem ?? '',
      stock: p.stock ?? '',
      minOrder: p.minOrder ?? 1,
      productionDays: p.productionDays ?? '5–7 iş günü',
      description: p.description ?? '',
      tags: Array.isArray(p.tags) ? p.tags.join(', ') : '',
      isNew: p.isNew ?? false,
      isFeatured: p.isFeatured ?? false,
    });
    setImageFile(null);
    setImagePreview(getImageUrl(p));
    setModalError('');
    setShowModal(true);
  };

  const handleImageSelect = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = e => setImagePreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!form.name || !form.weightGrams) {
      setModalError('Ürün adı ve gram zorunludur.');
      return;
    }
    setModalError('');
    setSaveLoading(true);

    if (isDemoMode()) {
      // Demo modda local state güncelle
      const milyem = PURITY_TO_MILYEM[form.purity] ?? 585;
      const prod = {
        ...(editProduct ?? {}),
        id: editProduct?.id ?? Date.now(),
        name: form.name, category: form.category,
        purity: form.purity, weight: Number(form.weightGrams),
        weightGrams: Number(form.weightGrams), iscilikMilyem: Number(form.iscilikMilyem),
        milyem, stock: Number(form.stock), minOrder: Number(form.minOrder),
        productionDays: form.productionDays, description: form.description,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        isNew: form.isNew, isFeatured: form.isFeatured,
        productCode: editProduct?.productCode ?? `NEW-${Date.now().toString().slice(-4)}`,
        images: imagePreview ? [imagePreview] : editProduct?.images ?? ['https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80'],
      };
      if (editProduct) {
        setProducts(prev => prev.map(p => p.id === editProduct.id ? prod : p));
      } else {
        setProducts(prev => [prod, ...prev]);
      }
      setShowModal(false);
      setSaveLoading(false);
      return;
    }

    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('category', form.category);
      fd.append('weightGrams', form.weightGrams);
      fd.append('milyem', PURITY_TO_MILYEM[form.purity] ?? 585);
      fd.append('iscilikMilyem', form.iscilikMilyem || 0);
      fd.append('stock', form.stock || 0);
      fd.append('minOrder', form.minOrder || 1);
      fd.append('productionDays', form.productionDays || '');
      fd.append('description', form.description || '');
      if (imageFile) fd.append('image', imageFile);

      if (editProduct) {
        const res = await productApi.updateProduct(editProduct.id, fd);
        setProducts(prev => prev.map(p => p.id === editProduct.id ? res.data : p));
      } else {
        const res = await productApi.createProduct(fd);
        setProducts(prev => [res.data, ...prev]);
        setTotalElements(n => n + 1);
      }
      setShowModal(false);
    } catch (err) {
      setModalError(err.response?.data?.message || 'Kaydedilemedi.');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (isDemoMode()) {
      setProducts(prev => prev.filter(p => p.id !== id));
      return;
    }
    try {
      await productApi.deleteProduct(id);
      setProducts(prev => prev.filter(p => p.id !== id));
    } catch (_) {}
  };

  const handleToggleStatus = async (p) => {
    const newStatus = ['ACTIVE', 'active'].includes(p.status) ? 'INACTIVE' : 'ACTIVE';
    if (isDemoMode()) {
      setProducts(prev => prev.map(x => x.id === p.id ? { ...x, status: newStatus.toLowerCase() } : x));
      return;
    }
    try {
      await productApi.updateStatus(p.id, newStatus);
      setProducts(prev => prev.map(x => x.id === p.id ? { ...x, status: newStatus } : x));
    } catch (_) {}
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Başlık */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Ürün Yönetimi</h1>
          <p className="text-dark-400 text-sm">{totalElements} ürün</p>
        </div>
        <button className="btn-gold text-sm" onClick={openCreate}>
          <Plus size={16} /> Ürün Ekle
        </button>
      </div>

      {/* Filtreler */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
          <input className="input-dark pl-9 h-10 text-sm" placeholder="Ürün ara..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input-dark h-10 text-sm w-40" value={filterCat} onChange={e => setFilterCat(e.target.value)}>
          <option value="">Tüm Kategoriler</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {/* Tablo */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center animate-pulse">
              <div className="space-y-3">
                {[1,2,3].map(i => <div key={i} className="h-12 bg-dark-700 rounded" />)}
              </div>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-dark-700">
                  <th className="text-left p-4 text-xs font-semibold text-dark-400 uppercase tracking-wider">Ürün</th>
                  <th className="text-left p-4 text-xs font-semibold text-dark-400 uppercase tracking-wider hidden md:table-cell">Kategori</th>
                  <th className="text-left p-4 text-xs font-semibold text-dark-400 uppercase tracking-wider">Gram / Milyem</th>
                  <th className="text-left p-4 text-xs font-semibold text-dark-400 uppercase tracking-wider hidden sm:table-cell">Stok</th>
                  <th className="text-left p-4 text-xs font-semibold text-dark-400 uppercase tracking-wider hidden sm:table-cell">Durum</th>
                  <th className="text-right p-4 text-xs font-semibold text-dark-400 uppercase tracking-wider">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-700/50">
                {products.map(p => {
                  const cat = categories.find(c => c.id === p.category);
                  const weight = p.weight ?? p.weightGrams ?? 0;
                  const milyem = p.milyem ?? 0;
                  const iscilik = p.iscilikMilyem ?? 0;
                  const totalM = p.totalMilyem ?? getTotalMilyem(milyem, iscilik);
                  const imgSrc = getImageUrl(p);
                  const isWA = p.source === 'WHATSAPP';
                  const isDraft = ['DRAFT', 'draft'].includes(p.status);
                  const isActive = ['ACTIVE', 'active'].includes(p.status);

                  return (
                    <tr key={p.id} className="hover:bg-dark-700/30 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={imgSrc} alt="" className="w-10 h-10 rounded-lg object-cover"
                               onError={e => { e.target.src = 'https://placehold.co/40x40/1A1A1A/D4AF37?text=G'; }} />
                          <div>
                            <p className="font-medium text-white truncate max-w-[160px]">{p.name}</p>
                            <p className="text-xs text-dark-500 font-mono">{p.productCode ?? ''}</p>
                            <div className="flex gap-1 mt-0.5">
                              {p.isNew && <span className="badge-gold text-xs">YENİ</span>}
                              {isWA && <span className="text-xs px-1.5 py-0.5 rounded bg-green-500/20 text-green-400">WA</span>}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 hidden md:table-cell">
                        <span className="text-dark-300">{cat?.icon} {cat?.name ?? p.category}</span>
                      </td>
                      <td className="p-4">
                        <p className="text-dark-300 text-sm">{weight}g · {p.purity ?? ''}</p>
                        <p className="text-xs flex items-center gap-1 mt-0.5">
                          <Layers size={10} className="text-gold-400" />
                          <span className="text-gold-400 font-semibold">{totalM}</span>
                          <span className="text-dark-500">({milyem}+{iscilik})</span>
                        </p>
                      </td>
                      <td className="p-4 hidden sm:table-cell">
                        <span className={`font-medium ${p.stock > 10 ? 'text-green-400' : p.stock > 0 ? 'text-yellow-400' : 'text-red-400'}`}>
                          {p.stock ?? 0}
                        </span>
                      </td>
                      <td className="p-4 hidden sm:table-cell">
                        {isDraft ? (
                          <button
                            className="text-xs px-2 py-1 rounded bg-yellow-500/10 text-yellow-400 border border-yellow-500/30 hover:bg-yellow-500/20 transition-colors"
                            onClick={() => handleToggleStatus(p)}
                          >
                            Onayla
                          </button>
                        ) : (
                          <button
                            className={`text-xs px-2 py-1 rounded transition-colors ${
                              isActive
                                ? 'bg-green-500/10 text-green-400 border border-green-500/30 hover:bg-green-500/20'
                                : 'bg-dark-700 text-dark-400 border border-dark-600 hover:bg-dark-600'
                            }`}
                            onClick={() => handleToggleStatus(p)}
                          >
                            {isActive ? 'Aktif' : 'Pasif'}
                          </button>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1 justify-end">
                          <button className="btn-ghost p-1.5" onClick={() => openEdit(p)}>
                            <Edit2 size={14} />
                          </button>
                          <button
                            className="btn-ghost p-1.5 hover:text-red-400 hover:bg-red-500/10"
                            onClick={() => handleDelete(p.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          {!loading && products.length === 0 && (
            <div className="text-center py-10 text-dark-400">
              <Package size={32} className="mx-auto mb-2 opacity-40" />
              <p>Ürün bulunamadı</p>
            </div>
          )}
        </div>
      </div>

      {/* Pagination */}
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

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-dark-800 rounded-2xl border border-dark-600 w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up"
               onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-dark-700 flex items-center justify-between sticky top-0 bg-dark-800">
              <h2 className="font-bold text-white">{editProduct ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}</h2>
              <button className="btn-ghost p-1.5" onClick={() => setShowModal(false)}><X size={16} /></button>
            </div>
            <div className="p-5 space-y-4">
              {/* Görsel yükleme */}
              <div
                className="border-2 border-dashed border-dark-600 rounded-xl p-4 text-center hover:border-gold-500/40 transition-colors cursor-pointer relative overflow-hidden"
                onClick={() => fileInputRef.current?.click()}
              >
                {imagePreview ? (
                  <img src={imagePreview} alt="" className="h-32 mx-auto object-contain rounded-lg" />
                ) : (
                  <>
                    <Upload size={20} className="mx-auto mb-2 text-dark-400" />
                    <p className="text-xs text-dark-400">Fotoğraf Yükle</p>
                    <p className="text-xs text-dark-600 mt-0.5">PNG, JPG desteklenir</p>
                  </>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => handleImageSelect(e.target.files[0])}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="text-xs font-medium text-dark-400 mb-1 block">Ürün Adı *</label>
                  <input className="input-dark text-sm" placeholder="Örn: Narlı Bilezik" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div>
                  <label className="text-xs font-medium text-dark-400 mb-1 block">Kategori</label>
                  <select className="input-dark text-sm" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-dark-400 mb-1 block">Ayar</label>
                  <select className="input-dark text-sm" value={form.purity} onChange={e => setForm(f => ({ ...f, purity: e.target.value }))}>
                    {purities.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-dark-400 mb-1 block">Gram *</label>
                  <input className="input-dark text-sm" type="number" step="0.1" placeholder="0.0" value={form.weightGrams} onChange={e => setForm(f => ({ ...f, weightGrams: e.target.value }))} />
                </div>
                <div>
                  <label className="text-xs font-medium text-dark-400 mb-1 block">İşçilik Milyem</label>
                  <input className="input-dark text-sm" type="number" placeholder="70" value={form.iscilikMilyem} onChange={e => setForm(f => ({ ...f, iscilikMilyem: e.target.value }))} />
                </div>
                <div>
                  <label className="text-xs font-medium text-dark-400 mb-1 block">Üretim Süresi</label>
                  <input className="input-dark text-sm" placeholder="5–7 iş günü" value={form.productionDays} onChange={e => setForm(f => ({ ...f, productionDays: e.target.value }))} />
                </div>
                <div>
                  <label className="text-xs font-medium text-dark-400 mb-1 block">Stok Adedi</label>
                  <input className="input-dark text-sm" type="number" placeholder="0" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} />
                </div>
                <div>
                  <label className="text-xs font-medium text-dark-400 mb-1 block">Min. Sipariş</label>
                  <input className="input-dark text-sm" type="number" placeholder="1" value={form.minOrder} onChange={e => setForm(f => ({ ...f, minOrder: e.target.value }))} />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-medium text-dark-400 mb-1 block">Açıklama</label>
                  <textarea className="input-dark text-sm resize-none" rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="isNew" className="accent-gold-500" checked={form.isNew} onChange={e => setForm(f => ({ ...f, isNew: e.target.checked }))} />
                  <label htmlFor="isNew" className="text-sm text-dark-300">Yeni Ürün</label>
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="isFeatured" className="accent-gold-500" checked={form.isFeatured} onChange={e => setForm(f => ({ ...f, isFeatured: e.target.checked }))} />
                  <label htmlFor="isFeatured" className="text-sm text-dark-300">Öne Çıkan</label>
                </div>
              </div>

              {/* Milyem önizleme */}
              {form.weightGrams && form.iscilikMilyem && (
                <div className="p-3 rounded-xl bg-gold-500/5 border border-gold-500/20 space-y-1">
                  <p className="text-xs text-dark-400">Milyem Özeti</p>
                  <div className="flex gap-4 text-sm">
                    <span className="text-dark-300">
                      Toplam: <strong className="text-gold-400">
                        {getTotalMilyem(PURITY_TO_MILYEM[form.purity] ?? 585, Number(form.iscilikMilyem))}
                      </strong> milyem
                    </span>
                    <span className="text-dark-300">
                      İşçilik: <strong className="text-white">
                        {calcIscilikGram(Number(form.weightGrams), Number(form.iscilikMilyem))}g
                      </strong>
                    </span>
                  </div>
                </div>
              )}

              {modalError && (
                <p className="text-red-400 text-xs text-center">{modalError}</p>
              )}

              <div className="flex gap-3">
                <button className="btn-gold flex-1" onClick={handleSave} disabled={saveLoading}>
                  {saveLoading ? (
                    <span className="w-4 h-4 rounded-full border-2 border-dark-900 border-t-transparent animate-spin" />
                  ) : (
                    <><Save size={14} /> {editProduct ? 'Güncelle' : 'Kaydet'}</>
                  )}
                </button>
                <button className="btn-ghost border border-dark-600 flex-1" onClick={() => setShowModal(false)}>
                  İptal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
