import React from 'react';
import { Star, Heart, ShoppingBag, Eye, ShieldCheck, CheckCircle, Zap } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, toggleWishlist, isInWishlist, setSelectedProductForDetail } = useStore();
  const inWishlist = isInWishlist(product.id);

  const discountPercent = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
    : 0;

  return (
    <div className="group relative bg-white dark:bg-slate-800 rounded-sm border border-slate-200 dark:border-slate-700/80 overflow-hidden hover:shadow-xl hover:border-[#2874f0]/50 transition-all duration-200 flex flex-col h-full">
      
      {/* Product Image Container */}
      <div 
        className="relative aspect-square overflow-hidden bg-white dark:bg-slate-900 cursor-pointer p-4 flex items-center justify-center border-b border-slate-100 dark:border-slate-700/40" 
        onClick={() => setSelectedProductForDetail(product)}
      >
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
        />

        {/* Stock Alert or Discount Tag */}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="absolute bottom-2 left-2 bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-xs shadow-xs">
            Only {product.stock} left!
          </span>
        )}

        {product.stock === 0 && (
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center">
            <span className="bg-slate-900 text-white font-bold text-xs uppercase px-3 py-1 rounded-xs border border-slate-700">
              Out of Stock
            </span>
          </div>
        )}

        {/* Wishlist Floating Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          title={inWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
          className={`absolute top-2 right-2 p-2 rounded-full backdrop-blur-sm transition-all shadow-xs ${
            inWishlist 
              ? 'bg-rose-500 text-white' 
              : 'bg-white/90 text-slate-400 hover:text-rose-500 hover:scale-110'
          }`}
        >
          <Heart className={`w-4 h-4 ${inWishlist ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Card Content (Flipkart Format) */}
      <div className="p-3.5 flex flex-col flex-1 justify-between space-y-2">
        <div>
          {/* Brand/Category & Title */}
          <p className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
            {product.category}
          </p>

          <h4 
            onClick={() => setSelectedProductForDetail(product)}
            className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white line-clamp-1 hover:text-indigo-600 dark:hover:text-amber-300 cursor-pointer transition-colors mt-0.5"
          >
            {product.name}
          </h4>

          {/* ShopEasy Rating & Assured Badge Row */}
          <div className="flex flex-wrap items-center gap-1 sm:gap-2 mt-1.5">
            <span className="bg-emerald-600 text-white text-[10px] sm:text-[11px] font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5 shadow-2xs">
              {product.rating} <Star className="w-2.5 h-2.5 fill-white text-white" />
            </span>
            <span className="text-[10px] sm:text-[11px] text-slate-400 font-medium">({product.reviewCount})</span>

            {/* ShopEasy Assured Badge */}
            <div className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 rounded-md text-[8px] sm:text-[9px] font-black italic">
              <span>S-Assured</span>
              <CheckCircle className="w-2.5 h-2.5 text-amber-500 fill-amber-500" />
            </div>
          </div>
        </div>

        {/* Pricing Row */}
        <div className="pt-1">
          <div className="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
            <span className="text-sm sm:text-lg font-black text-slate-900 dark:text-white">
              ₹{product.price.toLocaleString('en-IN')}
            </span>

            {product.originalPrice && (
              <>
                <span className="text-[11px] sm:text-xs text-slate-400 line-through">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
                {discountPercent > 0 && (
                  <span className="text-[11px] sm:text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    {discountPercent}% off
                  </span>
                )}
              </>
            )}
          </div>

          <p className="text-[10px] font-medium text-slate-500 mt-1 flex items-center gap-1">
            <span className="text-emerald-600 font-bold">Free delivery</span> by Tomorrow
          </p>

          {/* ShopEasy Add To Cart CTA Button */}
          <button
            onClick={() => addToCart(product, 1)}
            disabled={product.stock === 0}
            className="w-full mt-2.5 py-2 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 active:bg-amber-500 disabled:bg-slate-300 text-slate-950 font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-98"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add To Cart</span>
          </button>
        </div>

      </div>

    </div>
  );
};

