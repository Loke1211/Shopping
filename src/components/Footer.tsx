import React from 'react';
import { ShoppingBag, ShieldCheck, Truck, RefreshCw, CreditCard, Lock, PhoneCall, Mail } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 transition-colors duration-200">
      
      {/* Feature Highlights Bar */}
      <div className="border-b border-slate-800 bg-slate-950/60 py-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-indigo-950 text-indigo-400 border border-indigo-900">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h5 className="font-semibold text-sm text-white">Free Express Shipping</h5>
              <p className="text-xs text-slate-400">On all orders over $150</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-purple-950 text-purple-400 border border-purple-900">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h5 className="font-semibold text-sm text-white">Secure Gateways</h5>
              <p className="text-xs text-slate-400">Stripe, Card & Instant UPI</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-emerald-950 text-emerald-400 border border-emerald-900">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h5 className="font-semibold text-sm text-white">OTP Verification</h5>
              <p className="text-xs text-slate-400">Number & Email Session Protection</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-amber-950 text-amber-400 border border-amber-900">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div>
              <h5 className="font-semibold text-sm text-white">30-Day Hassle-Free Return</h5>
              <p className="text-xs text-slate-400">Money back guarantee</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Brand info */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 flex items-center justify-center text-slate-950 font-extrabold text-lg shadow-sm">
              <ShoppingBag className="w-4 h-4 text-slate-950" />
            </div>
            <span className="text-xl font-black italic text-white tracking-tight">Shop<span className="text-amber-300">Easy</span></span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Next-generation e-commerce shopping experience built for secure product cataloging, real-time OTP security, role-based order tracking, and instant checkout.
          </p>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Mail className="w-4 h-4 text-teal-400" />
            <span>support@shopeasy.com</span>
          </div>
        </div>

        {/* Categories */}
        <div>
          <h6 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Shop Categories</h6>
          <ul className="space-y-2 text-xs text-slate-400">
            <li className="hover:text-white transition-colors cursor-pointer">Electronics & Acoustics</li>
            <li className="hover:text-white transition-colors cursor-pointer">Fashion & Luxury Leather</li>
            <li className="hover:text-white transition-colors cursor-pointer">Fitness & Smart Gadgets</li>
            <li className="hover:text-white transition-colors cursor-pointer">Home Decor & Ceramicware</li>
          </ul>
        </div>

        {/* Support */}
        <div>
          <h6 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Customer Portal</h6>
          <ul className="space-y-2 text-xs text-slate-400">
            <li className="hover:text-white transition-colors cursor-pointer">Order History & Live Status</li>
            <li className="hover:text-white transition-colors cursor-pointer">Wishlist & Saved Items</li>
            <li className="hover:text-white transition-colors cursor-pointer">OTP Security & Login</li>
            <li className="hover:text-white transition-colors cursor-pointer">Shipping & Refund Policy</li>
          </ul>
        </div>

        {/* Accepted Payment Gateways */}
        <div>
          <h6 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Supported Gateways</h6>
          <p className="text-xs text-slate-400 mb-3">
            Integrated with encrypted end-to-end payment processing.
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="px-2.5 py-1 rounded-md bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1">
              💳 Stripe
            </span>
            <span className="px-2.5 py-1 rounded-md bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1">
              📱 UPI ID
            </span>
            <span className="px-2.5 py-1 rounded-md bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1">
               Visa / Mastercard
            </span>
            <span className="px-2.5 py-1 rounded-md bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1">
              🍏 Apple Pay
            </span>
            <span className="px-2.5 py-1 rounded-md bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1">
              🌐 Google Pay
            </span>
          </div>
        </div>

      </div>

      {/* Copyright */}
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        © 2026 ShopEasy Inc. All Rights Reserved. Smart E-Commerce Platform with OTP & Role Protection.
      </div>
    </footer>
  );
};
