import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ProductCard } from './components/ProductCard';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { OrderNotificationToast } from './components/OrderNotificationToast';
import { UserProfileView } from './components/UserProfile';
import { AdminDashboardView } from './components/AdminDashboard';
import { 
  SlidersHorizontal, 
  Sparkles, 
  ShoppingBag, 
  ArrowRight, 
  ShieldCheck, 
  Zap,
  Smartphone,
  Shirt,
  Dumbbell,
  Home as HomeIcon,
  Grid,
  CheckCircle2,
  Percent,
  Clock
} from 'lucide-react';

const CategoryIconStrip: React.FC = () => {
  const { categories, selectedCategory, setSelectedCategory } = useStore();

  const getCategoryIcon = (cat: string) => {
    switch (cat.toLowerCase()) {
      case 'electronics': return <Smartphone className="w-4 h-4 sm:w-5 sm:h-5 text-[#2874f0]" />;
      case 'fashion': return <Shirt className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />;
      case 'fitness': return <Dumbbell className="w-4 h-4 sm:w-5 sm:h-5 text-rose-600" />;
      case 'home decor': return <HomeIcon className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600" />;
      default: return <Grid className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600" />;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 shadow-xs mb-3 sm:mb-4">
      <div className="max-w-[1440px] mx-auto px-2 sm:px-6 lg:px-10 py-2 sm:py-3">
        <div className="flex items-center justify-start sm:justify-center gap-4 sm:gap-12 md:gap-16 overflow-x-auto scrollbar-none py-1 px-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`flex flex-col items-center gap-1 shrink-0 group transition-all ${
                selectedCategory === cat ? 'opacity-100 scale-105' : 'opacity-75 hover:opacity-100'
              }`}
            >
              <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all ${
                selectedCategory === cat
                  ? 'bg-blue-50 dark:bg-blue-950/80 ring-2 ring-[#2874f0]'
                  : 'bg-slate-100 dark:bg-slate-700 group-hover:bg-slate-200'
              }`}>
                {getCategoryIcon(cat)}
              </div>
              <span className={`text-[10px] sm:text-[11px] font-bold whitespace-nowrap ${
                selectedCategory === cat ? 'text-[#2874f0] font-extrabold' : 'text-slate-700 dark:text-slate-300'
              }`}>
                {cat}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const ShopCatalog: React.FC = () => {
  const { 
    products, 
    selectedCategory, 
    setSelectedCategory, 
    searchQuery, 
    priceSort, 
    setPriceSort, 
    loadingProducts 
  } = useStore();

  let filtered = products.filter(p => p.active);

  if (selectedCategory && selectedCategory !== 'All') {
    filtered = filtered.filter(p => p.category.toLowerCase() === selectedCategory.toLowerCase());
  }

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.description.toLowerCase().includes(q) || 
      p.category.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q)
    );
  }

  if (priceSort === 'low-high') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (priceSort === 'high-low') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (priceSort === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* ShopEasy Grand Sale Banner */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-indigo-900 via-purple-900 to-teal-900 text-white p-5 sm:p-8 md:p-10 border border-indigo-700/50 shadow-2xl">
        <div className="relative z-10 max-w-2xl space-y-2.5 sm:space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-black text-[10px] sm:text-xs uppercase tracking-wider shadow-sm">
            <Zap className="w-3.5 h-3.5 fill-current text-slate-950" /> ShopEasy Grand Shopping Festival
          </div>

          <h1 className="text-xl sm:text-3xl md:text-4xl font-black italic tracking-tight text-white leading-tight">
            Seamless Deals on Tech, Fashion & Lifestyle
          </h1>

          <p className="text-xs sm:text-sm text-teal-100 font-medium leading-snug">
            Instant 10% Off on Cards & UPI. Free Express Delivery & Guaranteed Authenticity on S-Assured Products.
          </p>

          <div className="pt-1.5 flex flex-wrap gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-extrabold">
            <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-amber-300 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300" /> 100% Original Products
            </span>
            <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-amber-300 flex items-center gap-1">
              <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300" /> Easy 7-Day Returns
            </span>
          </div>
        </div>
      </div>

      {/* Toolbar & Sort Header */}
      <div className="bg-white dark:bg-slate-800 p-3 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2">
          <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
            {selectedCategory === 'All' ? 'ShopEasy Featured Deals' : `${selectedCategory} Collection`}
          </h2>
          <span className="text-xs font-semibold text-slate-400">({filtered.length} items)</span>
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Sort By:</span>
          <select
            value={priceSort}
            onChange={(e) => setPriceSort(e.target.value as any)}
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-600 focus:outline-none"
          >
            <option value="default">Relevance</option>
            <option value="low-high">Price -- Low to High</option>
            <option value="high-low">Price -- High to Low</option>
            <option value="rating">Customer Rating</option>
          </select>
        </div>
      </div>

      {/* ShopEasy Products Grid */}
      {loadingProducts ? (
        <div className="py-20 text-center text-slate-400 font-semibold text-xs">
          Loading ShopEasy catalog...
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 space-y-3">
          <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
          <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">No items match your search filter</h4>
          <button
            onClick={() => { setSelectedCategory('All'); }}
            className="mt-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs uppercase rounded-lg transition-colors"
          >
            Show All Deals
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {filtered.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      )}

    </div>
  );
};

const MainLayout: React.FC = () => {
  const { activeView } = useStore();
  const { isAdmin } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Header />
      
      {activeView === 'shop' && <CategoryIconStrip />}

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 pb-10">
        {activeView === 'shop' && <ShopCatalog />}
        {activeView === 'profile' && <UserProfileView />}
        {activeView === 'wishlist' && <UserProfileView />}
        {activeView === 'admin' && (isAdmin ? <AdminDashboardView /> : <UserProfileView />)}
      </main>

      <Footer />

      {/* Persistent Modals */}
      <AuthModal />
      <CartDrawer />
      <CheckoutModal />
      <ProductDetailModal />
      <OrderNotificationToast />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <MainLayout />
      </StoreProvider>
    </AuthProvider>
  );
}

