import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, Order, AppNotification, AnalyticsData, OrderStatus, PaymentDetails } from '../types';
import { useAuth } from './AuthContext';

interface StoreContextType {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  activeView: 'shop' | 'profile' | 'admin' | 'wishlist';
  setActiveView: (view: 'shop' | 'profile' | 'admin' | 'wishlist') => void;
  products: Product[];
  categories: string[];
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  priceSort: 'default' | 'low-high' | 'high-low' | 'rating';
  setPriceSort: (sort: 'default' | 'low-high' | 'high-low' | 'rating') => void;
  
  cart: CartItem[];
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;

  selectedProductForDetail: Product | null;
  setSelectedProductForDetail: (product: Product | null) => void;

  checkoutModalOpen: boolean;
  setCheckoutModalOpen: (open: boolean) => void;
  placeOrder: (paymentDetails: PaymentDetails, customAddress?: any) => Promise<{ success: boolean; order?: Order; message?: string }>;

  orders: Order[];
  fetchUserOrders: () => Promise<void>;
  updateOrderStatusAdmin: (orderId: string, status: OrderStatus, note?: string) => Promise<boolean>;

  notifications: AppNotification[];
  unreadNotificationCount: number;
  markNotificationsRead: () => void;
  activeToast: AppNotification | null;
  clearActiveToast: () => void;

  // Admin Product Management
  addProductAdmin: (productData: Partial<Product>) => Promise<boolean>;
  updateProductAdmin: (productId: string, updatedFields: Partial<Product>) => Promise<boolean>;
  deleteProductAdmin: (productId: string) => Promise<boolean>;

  // Admin Analytics
  analytics: AnalyticsData | null;
  fetchAnalyticsAdmin: () => Promise<void>;
  loadingProducts: boolean;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  // Dark Mode preference
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('apex_theme');
    return saved === 'dark';
  });

  const toggleDarkMode = () => {
    setIsDarkMode(prev => {
      const next = !prev;
      localStorage.setItem('apex_theme', next ? 'dark' : 'light');
      return next;
    });
  };

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    }
  }, [isDarkMode]);

  // View state
  const [activeView, setActiveView] = useState<'shop' | 'profile' | 'admin' | 'wishlist'>('shop');

  // Products state
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [priceSort, setPriceSort] = useState<'default' | 'low-high' | 'high-low' | 'rating'>('default');

  // Cart state
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('apex_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [cartDrawerOpen, setCartDrawerOpen] = useState<boolean>(false);

  // Wishlist state
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('apex_wishlist');
    return saved ? JSON.parse(saved) : ['prod-101', 'prod-103'];
  });

  // Selected Product Modal
  const [selectedProductForDetail, setSelectedProductForDetail] = useState<Product | null>(null);

  // Checkout Modal
  const [checkoutModalOpen, setCheckoutModalOpen] = useState<boolean>(false);

  // Orders state
  const [orders, setOrders] = useState<Order[]>([]);

  // Notifications state
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [activeToast, setActiveToast] = useState<AppNotification | null>(null);

  // Analytics state
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

  // Fetch initial products
  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (data.success && data.products) {
        setProducts(data.products);
      }
    } catch (err) {
      console.error('Failed to load products from API:', err);
    } finally {
      setLoadingProducts(false);
    }
  };

  // Fetch initial orders
  const fetchUserOrders = async () => {
    try {
      const endpoint = user?.role === 'admin' ? '/api/orders' : `/api/orders?userId=${user?.id || ''}`;
      const res = await fetch(endpoint);
      const data = await res.json();
      if (data.success && data.orders) {
        setOrders(data.orders);
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    }
  };

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const endpoint = user?.id ? `/api/notifications?userId=${user.id}` : '/api/notifications';
      const res = await fetch(endpoint);
      const data = await res.json();
      if (data.success && data.notifications) {
        setNotifications(data.notifications);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  // Fetch analytics
  const fetchAnalyticsAdmin = async () => {
    try {
      const res = await fetch('/api/analytics');
      const data = await res.json();
      if (data.success && data.analytics) {
        setAnalytics(data.analytics);
      }
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchNotifications();
  }, []);

  useEffect(() => {
    if (user) {
      fetchUserOrders();
      fetchNotifications();
      if (user.role === 'admin') {
        fetchAnalyticsAdmin();
      }
    }
  }, [user]);

  // Persist cart
  useEffect(() => {
    localStorage.setItem('apex_cart', JSON.stringify(cart));
  }, [cart]);

  // Persist wishlist
  useEffect(() => {
    localStorage.setItem('apex_wishlist', JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  // Categories list
  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];

  // Cart operations
  const addToCart = (product: Product, quantity: number = 1) => {
    setCart(prev => {
      const existingIndex = prev.findIndex(item => item.product.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        const newQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: Math.min(newQty, product.stock),
        };
        return updated;
      }
      return [...prev, { product, quantity: Math.min(quantity, product.stock) }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev =>
      prev.map(item => {
        if (item.product.id === productId) {
          return { ...item, quantity: Math.min(quantity, item.product.stock) };
        }
        return item;
      })
    );
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartSubtotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);

  // Wishlist operations
  const toggleWishlist = (productId: string) => {
    setWishlistIds(prev =>
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  const isInWishlist = (productId: string) => wishlistIds.includes(productId);

  // Checkout & Place Order
  const placeOrder = async (paymentDetails: PaymentDetails, customAddress?: any) => {
    if (cart.length === 0) {
      return { success: false, message: 'Your cart is empty' };
    }

    const subtotal = cartSubtotal;
    const tax = Number((subtotal * 0.08).toFixed(2));
    const shippingFee = subtotal > 150 ? 0 : 12;
    const totalAmount = Number((subtotal + tax + shippingFee).toFixed(2));

    const payload = {
      userId: user?.id || 'usr-cust-001',
      userName: user?.name || 'Valued Customer',
      userEmail: user?.email || 'customer@example.com',
      userPhone: user?.phone || '+1 555-0199',
      items: cart,
      subtotal,
      tax,
      shippingFee,
      discount: 0,
      totalAmount,
      shippingAddress: customAddress || user?.shippingAddress || {
        street: '742 Evergreen Terrace',
        city: 'San Francisco',
        state: 'CA',
        zipCode: '94107',
        country: 'United States',
      },
      paymentDetails,
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success && data.order) {
        setCart([]);
        setOrders(prev => [data.order, ...prev]);
        setCheckoutModalOpen(false);

        if (data.notification) {
          setNotifications(prev => [data.notification, ...prev]);
          setActiveToast(data.notification);
        }

        // Refresh products list for updated stock
        fetchProducts();
        if (user?.role === 'admin') fetchAnalyticsAdmin();

        return { success: true, order: data.order };
      }
      return { success: false, message: data.message || 'Order creation failed' };
    } catch (err) {
      console.error('Failed to place order:', err);
      return { success: false, message: 'Server communication failure during checkout' };
    }
  };

  // Admin Order Status Update
  const updateOrderStatusAdmin = async (orderId: string, status: OrderStatus, note?: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, note }),
      });
      const data = await res.json();
      if (data.success && data.order) {
        setOrders(prev => prev.map(o => (o.id === orderId ? data.order : o)));
        if (data.notification) {
          setNotifications(prev => [data.notification, ...prev]);
          setActiveToast(data.notification);
        }
        if (user?.role === 'admin') fetchAnalyticsAdmin();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to update order status:', err);
      return false;
    }
  };

  // Admin Inventory Operations
  const addProductAdmin = async (productData: Partial<Product>) => {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
      });
      const data = await res.json();
      if (data.success && data.product) {
        setProducts(prev => [data.product, ...prev]);
        if (user?.role === 'admin') fetchAnalyticsAdmin();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error adding product:', err);
      return false;
    }
  };

  const updateProductAdmin = async (productId: string, updatedFields: Partial<Product>) => {
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields),
      });
      const data = await res.json();
      if (data.success && data.product) {
        setProducts(prev => prev.map(p => (p.id === productId ? data.product : p)));
        if (user?.role === 'admin') fetchAnalyticsAdmin();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error updating product:', err);
      return false;
    }
  };

  const deleteProductAdmin = async (productId: string) => {
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setProducts(prev => prev.filter(p => p.id !== productId));
        if (user?.role === 'admin') fetchAnalyticsAdmin();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error deleting product:', err);
      return false;
    }
  };

  const markNotificationsRead = async () => {
    try {
      await fetch('/api/notifications/mark-read', { method: 'PUT' });
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error('Failed to mark notifications read:', err);
    }
  };

  const unreadNotificationCount = notifications.filter(n => !n.read).length;

  const clearActiveToast = () => setActiveToast(null);

  return (
    <StoreContext.Provider
      value={{
        isDarkMode,
        toggleDarkMode,
        activeView,
        setActiveView,
        products,
        categories,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        priceSort,
        setPriceSort,
        cart,
        cartDrawerOpen,
        setCartDrawerOpen,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartCount,
        cartSubtotal,
        wishlistIds,
        toggleWishlist,
        isInWishlist,
        selectedProductForDetail,
        setSelectedProductForDetail,
        checkoutModalOpen,
        setCheckoutModalOpen,
        placeOrder,
        orders,
        fetchUserOrders,
        updateOrderStatusAdmin,
        notifications,
        unreadNotificationCount,
        markNotificationsRead,
        activeToast,
        clearActiveToast,
        addProductAdmin,
        updateProductAdmin,
        deleteProductAdmin,
        analytics,
        fetchAnalyticsAdmin,
        loadingProducts,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
