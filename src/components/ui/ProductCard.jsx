import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, Star, Package, Layers } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getTotalMilyem } from '../../data/mockData';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart, sensitiveVisible } = useApp();
  const totalMilyem = getTotalMilyem(product.milyem, product.iscilikMilyem);

  const handleCart = (e) => {
    e.stopPropagation();
    addToCart(product, 1);
  };

  return (
    <div
      className="product-card group animate-fade-in"
      onClick={() => navigate(`/product/${product.id}`)}
    >
      {/* Image */}
      <div className="relative overflow-hidden aspect-square bg-dark-700">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-dark-900/80 via-transparent to-transparent
                        opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
          <button
            className="btn-gold w-full text-sm py-2"
            onClick={handleCart}
          >
            <ClipboardList size={14} /> Talep Et
          </button>
        </div>
        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.isNew && (
            <span className="badge-gold text-xs">YENİ</span>
          )}
          {product.isFeatured && (
            <span className="flex items-center gap-1 bg-gold-500/20 text-gold-300 border border-gold-500/30
                            text-xs font-semibold px-2 py-0.5 rounded-full">
              <Star size={10} fill="currentColor" /> Öne Çıkan
            </span>
          )}
        </div>
        {/* Purity badge */}
        <div className="absolute top-2 right-2">
          <span className="bg-dark-900/80 text-gold-400 text-xs font-bold px-2 py-0.5 rounded-full">
            {product.purity}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="font-semibold text-sm text-white mb-2 truncate">{product.name}</h3>

        <div className="flex items-center justify-between text-xs text-dark-400 mb-3">
          <span className="flex items-center gap-1">
            <Package size={11} />
            {sensitiveVisible ? `${product.weight}g` : <span className="tracking-widest">•••</span>}
          </span>
          <span className="flex items-center gap-1">
            <Layers size={11} className="text-gold-500" />
            {sensitiveVisible ? `${totalMilyem} m` : <span className="tracking-widest">•••</span>}
          </span>
        </div>

        {/* Bottom action */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-dark-500">{product.purity}</p>
            <p className="text-xs text-dark-400">
              İşçilik: {sensitiveVisible ? `${product.iscilikMilyem} m` : <span className="tracking-widest">•••</span>}
            </p>
          </div>
          <button
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200
                       border border-gold-500/30 text-gold-400 hover:bg-gold-500 hover:text-dark-900
                       hover:border-gold-500"
            onClick={handleCart}
          >
            <ClipboardList size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
