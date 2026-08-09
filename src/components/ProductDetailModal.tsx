import React, { useState } from 'react';
import { X, Star, Heart, ShoppingBag, ShieldCheck, CheckCircle2, Truck, Tag, Zap, Percent, MapPin, ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ProductDetailModal: React.FC = () => {
  const { selectedProductForDetail, setSelectedProductForDetail, addToCart, toggleWishlist, isInWishlist, setCartDrawerOpen, setCheckoutModalOpen } = useStore();
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('560001');
  const [pincodeChecked, setPincodeChecked] = useState(true);

  if (!selectedProductForDetail) return null;

  const product = selectedProductForDetail;
  const inWishlist = isInWishlist(product.id);

  const discountPercent = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
    : 0;

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setSelectedProductForDetail(null);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    setSelectedProductForDetail(null);
    setCartDrawerOpen(false);
    setCheckoutModalOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-3xl bg-white dark:bg-slate-800 rounded-xs shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Top Bar with Left Arrow Back button & Right Close button */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 shrink-0 z-10">
          <button
            onClick={() => setSelectedProductForDetail(null)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100 hover:bg-blue-50 hover:text-[#2874f0] dark:hover:bg-slate-700 font-extrabold text-xs shadow-2xs transition-all"
          >
            <ArrowLeft className="w-4 h-4 text-[#2874f0]" />
            <span>Back to Products</span>
          </button>

          <span className="text-xs font-bold text-slate-500 truncate max-w-[200px] sm:max-w-xs hidden sm:inline-block">
            {product.name}
          </span>

          <button
            onClick={() => setSelectedProductForDetail(null)}
            className="p-1.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-rose-100 hover:text-rose-600 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Main Body */}
        <div className="flex-1 overflow-y-auto flex flex-col md:flex-row">
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="max-h-72 w-auto object-contain"
          />

          <div className="mt-4 flex items-center gap-2">
            <span className="px-2.5 py-1 bg-blue-50 dark:bg-blue-950 text-[#2874f0] text-xs font-black italic rounded-xs border border-blue-200 dark:border-blue-800 flex items-center gap-1">
              F-Assured <CheckCircle2 className="w-3.5 h-3.5 fill-amber-500 text-white" />
            </span>
            <span className="text-xs text-slate-400 font-mono">SKU: {product.sku}</span>
          </div>
        </div>

        {/* Product Details Right */}
        <div className="md:w-1/2 p-6 overflow-y-auto flex flex-col justify-between space-y-4 text-xs">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-[#2874f0] tracking-wider">
              {product.category}
            </span>

            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug mt-0.5">
              {product.name}
            </h3>

            {/* Flipkart Rating Pill */}
            <div className="flex items-center gap-2 my-2">
              <span className="bg-[#388e3c] text-white text-xs font-bold px-2 py-0.5 rounded-xs flex items-center gap-1 shadow-2xs">
                {product.rating} <Star className="w-3 h-3 fill-white text-white" />
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {product.reviewCount} Ratings & Reviews
              </span>
            </div>

            {/* Price Row */}
            <div className="flex items-baseline gap-2 my-3">
              <span className="text-2xl font-black text-slate-900 dark:text-white">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.originalPrice && (
                <>
                  <span className="text-sm text-slate-400 line-through">
                    ₹{product.originalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="text-sm font-bold text-[#388e3c]">
                    {discountPercent}% off
                  </span>
                </>
              )}
            </div>

            {/* Flipkart Available Offers */}
            <div className="space-y-2 my-4 bg-emerald-50/60 dark:bg-emerald-950/20 p-3 rounded-xs border border-emerald-200 dark:border-emerald-800/40">
              <p className="font-extrabold text-slate-900 dark:text-emerald-300 flex items-center gap-1">
                <Percent className="w-3.5 h-3.5 text-[#388e3c]" /> Available Offers & Bank Discounts
              </p>
              <ul className="space-y-1 text-[11px] text-slate-700 dark:text-slate-300">
                <li className="flex items-start gap-1.5">
                  <span className="font-bold text-[#388e3c]">Bank Offer:</span> 10% Instant Discount on ICICI Bank & Axis Cards
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="font-bold text-[#388e3c]">UPI Offer:</span> Extra 5% Cashback on PhonePe & GPay checkout
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="font-bold text-[#388e3c]">Partner Offer:</span> Free ₹500 Flipkart Gift Voucher on purchase
                </li>
              </ul>
            </div>

            {/* Flipkart Pincode Delivery Check */}
            <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#2874f0]" /> Delivery Pincode:
                </span>
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="w-20 px-2 py-1 text-xs font-mono font-bold border border-slate-300 rounded-xs bg-white dark:bg-slate-800"
                  />
                  <button 
                    onClick={() => setPincodeChecked(true)} 
                    className="text-[#2874f0] font-extrabold hover:underline text-xs"
                  >
                    Check
                  </button>
                </div>
              </div>

              {pincodeChecked && (
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5" /> FREE Delivery by 11 PM Tomorrow | Cash on Delivery Available
                </p>
              )}
            </div>

            <p className="text-slate-600 dark:text-slate-300 leading-relaxed my-3">
              {product.description}
            </p>
          </div>

          {/* Flipkart CTA Action Buttons */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-700 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="py-3 px-4 rounded-xs bg-[#ff9f00] hover:bg-[#f29700] disabled:bg-slate-300 text-slate-900 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <ShoppingBag className="w-4 h-4" /> ADD TO CART
              </button>

              <button
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                className="py-3 px-4 rounded-xs bg-[#fb641b] hover:bg-[#e25712] disabled:bg-slate-300 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <Zap className="w-4 h-4 fill-current" /> BUY NOW
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
