import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Heart, 
  Bell, 
  Search, 
  Moon, 
  Sun, 
  User, 
  ShieldCheck, 
  LogOut, 
  ChevronDown,
  Sparkles,
  Zap,
  Tag,
  Store
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export const Header: React.FC = () => {
  const { user, isAuthenticated, isAdmin, setAuthModalOpen, logout, switchRoleDemo } = useAuth();
  const { 
    isDarkMode, 
    toggleDarkMode, 
    activeView, 
    setActiveView, 
    searchQuery, 
    setSearchQuery, 
    cartCount, 
    wishlistIds, 
    setCartDrawerOpen, 
    unreadNotificationCount, 
    notifications, 
    markNotificationsRead 
  } = useStore();

  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-gradient-to-r from-indigo-700 via-blue-700 to-teal-600 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 text-white shadow-lg transition-colors duration-200 border-b border-indigo-500/20">
      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-1.5 sm:gap-6">
          
          {/* ShopEasy Brand Logo */}
          <div className="flex items-center gap-1.5 cursor-pointer group shrink-0" onClick={() => setActiveView('shop')}>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center text-amber-300 font-black text-lg border border-white/20 group-hover:scale-105 transition-transform shadow-sm">
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-0.5 sm:gap-1">
                <span className="text-lg sm:text-2xl font-black tracking-tight italic text-white drop-shadow-xs">
                  Shop<span className="text-amber-300">Easy</span>
                </span>
                <span className="text-[10px] sm:text-xs font-black italic text-teal-300">
                  Plus
                </span>
                <Sparkles className="w-3 h-3 text-amber-300 animate-pulse fill-amber-300" />
              </div>
              <p className="text-[9px] sm:text-[10px] text-slate-100 flex items-center gap-0.5 font-medium -mt-1 group-hover:underline">
                Explore <span className="text-amber-300 font-bold">ShopEasy Plus ✦</span>
              </p>
            </div>
          </div>

          {/* ShopEasy Search Bar */}
          <div className="flex-1 max-w-xl hidden md:block">
            <div className="relative flex items-center">
              <input
                type="text"
                placeholder="Search products, brands & categories on ShopEasy..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-4 pr-12 py-2 text-xs sm:text-sm bg-white/95 text-slate-900 placeholder-slate-400 rounded-full shadow-inner focus:outline-none focus:ring-2 focus:ring-amber-300 focus:bg-white transition-all"
              />
              <button className="absolute right-1 top-1 bottom-1 px-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center transition-colors shadow-xs">
                <Search className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Action Icons & Controls */}
          <div className="flex items-center gap-1 sm:gap-3 shrink-0">

            {/* Login / Profile Button */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-extrabold px-2.5 py-1 sm:px-4 sm:py-1.5 rounded-full text-xs sm:text-sm flex items-center gap-1 sm:gap-2 transition-all shadow-xs"
                >
                  <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
                  <span className="max-w-[60px] sm:max-w-none truncate">{user?.name}</span>
                  <ChevronDown className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white text-slate-900 rounded-xl shadow-2xl border border-slate-200 py-2 z-50 animate-fade-in">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900">{user?.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-bold uppercase rounded-md">
                        ShopEasy Plus Member ✦
                      </span>
                    </div>

                    <button
                      onClick={() => { setActiveView('profile'); setProfileDropdownOpen(false); }}
                      className="w-full text-left px-4 py-2 text-xs font-semibold hover:bg-slate-50 flex items-center gap-2"
                    >
                      <User className="w-4 h-4 text-[#2874f0]" /> My Orders & Profile
                    </button>

                    <button
                      onClick={() => { setActiveView('wishlist'); setProfileDropdownOpen(false); }}
                      className="w-full text-left px-4 py-2 text-xs font-semibold hover:bg-slate-50 flex items-center justify-between"
                    >
                      <span className="flex items-center gap-2">
                        <Heart className="w-4 h-4 text-rose-500" /> Wishlist
                      </span>
                      {wishlistIds.length > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-600 font-bold text-[10px]">
                          {wishlistIds.length}
                        </span>
                      )}
                    </button>

                    {isAdmin && (
                      <button
                        onClick={() => { setActiveView('admin'); setProfileDropdownOpen(false); }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold hover:bg-slate-50 flex items-center gap-2 text-purple-700"
                      >
                        <ShieldCheck className="w-4 h-4 text-purple-600" /> Admin Studio
                      </button>
                    )}

                    {/* Quick Role Switcher */}
                    <div className="p-2 border-t border-slate-100 mt-1 bg-slate-50">
                      <p className="text-[10px] font-extrabold uppercase text-slate-400 px-2 mb-1">Role Preview</p>
                      <div className="grid grid-cols-2 gap-1">
                        <button
                          onClick={() => { switchRoleDemo('customer'); setProfileDropdownOpen(false); }}
                          className={`px-2 py-1 rounded text-[11px] font-bold ${
                            user?.role === 'customer' 
                              ? 'bg-[#2874f0] text-white' 
                              : 'bg-white text-slate-700 border border-slate-200'
                          }`}
                        >
                          Customer
                        </button>
                        <button
                          onClick={() => { switchRoleDemo('admin'); setProfileDropdownOpen(false); }}
                          className={`px-2 py-1 rounded text-[11px] font-bold ${
                            user?.role === 'admin' 
                              ? 'bg-purple-600 text-white' 
                              : 'bg-white text-slate-700 border border-slate-200'
                          }`}
                        >
                          Admin
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={() => { logout(); setProfileDropdownOpen(false); }}
                      className="w-full text-left px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 border-t border-slate-100"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setAuthModalOpen(true)}
                className="bg-amber-400 hover:bg-amber-300 text-slate-900 font-extrabold px-3 sm:px-5 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm shadow-md transition-all hover:scale-105"
              >
                Login
              </button>
            )}

            {/* Become a Seller / Admin Control */}
            <button
              onClick={() => setActiveView(isAdmin ? 'admin' : 'profile')}
              className="hidden lg:flex items-center gap-1.5 text-xs font-bold text-white hover:text-amber-300 transition-colors"
            >
              <Store className="w-4 h-4 text-amber-300" />
              <span>{isAdmin ? 'Admin Portal' : 'Become a Seller'}</span>
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifDropdownOpen(!notifDropdownOpen);
                  if (!notifDropdownOpen) markNotificationsRead();
                }}
                className="p-1.5 text-white hover:text-amber-300 relative transition-colors"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute top-0 right-0 w-4 h-4 rounded-full bg-amber-400 text-slate-900 text-[10px] font-extrabold flex items-center justify-center border-2 border-indigo-700">
                    {unreadNotificationCount}
                  </span>
                )}
              </button>

              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white text-slate-900 rounded-xl shadow-2xl border border-slate-200 py-3 z-50">
                  <div className="px-4 pb-2 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-indigo-600" />
                      <h4 className="font-bold text-xs text-slate-900">Order Updates</h4>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md">Live</span>
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-400">No order notifications</div>
                    ) : (
                      notifications.slice(0, 5).map((n) => (
                        <div key={n.id} className="p-3 hover:bg-slate-50 transition-colors text-xs">
                          <p className="font-bold text-slate-900">{n.title}</p>
                          <p className="text-slate-600 mt-0.5 leading-snug">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Cart Trigger */}
            <button
              onClick={() => setCartDrawerOpen(true)}
              className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-white hover:text-amber-300 transition-colors pl-1"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5 text-amber-300" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-amber-400 text-slate-900 text-[10px] font-black px-1.5 py-0.2 rounded-full border border-indigo-700">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline">Cart</span>
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white transition-all text-xs font-extrabold border border-white/20 shadow-2xs"
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDarkMode ? (
                <>
                  <Sun className="w-4 h-4 text-amber-300 animate-pulse" />
                  <span className="hidden md:inline text-[11px]">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-amber-200" />
                  <span className="hidden md:inline text-[11px]">Dark</span>
                </>
              )}
            </button>

          </div>
        </div>

        {/* Mobile Search Input */}
        <div className="pb-3 md:hidden">
          <div className="relative">
            <input
              type="text"
              placeholder="Search products on ShopEasy..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-4 pr-10 py-2 text-xs bg-white text-slate-900 placeholder-slate-400 rounded-full focus:outline-none shadow-sm"
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-600" />
          </div>
        </div>

      </div>
    </header>
  );
};
