import React, { useEffect } from 'react';
import { Bell, X, CheckCircle2, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const OrderNotificationToast: React.FC = () => {
  const { activeToast, clearActiveToast } = useStore();

  useEffect(() => {
    if (activeToast) {
      const timer = setTimeout(() => {
        clearActiveToast();
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [activeToast]);

  if (!activeToast) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-slate-900 text-white rounded-2xl p-4 shadow-2xl border border-slate-700 flex items-start gap-3 animate-slide-up">
      <div className="p-2 rounded-xl bg-indigo-600 text-white shrink-0 mt-0.5">
        <Bell className="w-5 h-5 animate-pulse" />
      </div>

      <div className="flex-1 pr-2">
        <h5 className="font-bold text-xs text-white">{activeToast.title}</h5>
        <p className="text-xs text-slate-300 mt-0.5 leading-snug">{activeToast.message}</p>
        <span className="text-[10px] text-slate-400 mt-1 block">Just now</span>
      </div>

      <button
        onClick={clearActiveToast}
        className="p-1 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
