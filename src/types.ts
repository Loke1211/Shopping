export type UserRole = 'customer' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatarUrl?: string;
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  stock: number;
  sku: string;
  rating: number;
  reviewCount: number;
  image: string;
  description: string;
  tags: string[];
  featured?: boolean;
  active: boolean;
  updatedAt?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export type PaymentType = 'stripe' | 'upi' | 'card' | 'wallet';

export interface PaymentDetails {
  type: PaymentType;
  providerName?: string; // e.g. Visa, Apple Pay, Google Pay, PhonePe, Stripe
  transactionId: string;
  upiId?: string;
  cardLast4?: string;
  status: 'Completed' | 'Pending' | 'Failed';
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  shippingFee: number;
  discount: number;
  totalAmount: number;
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  status: OrderStatus;
  paymentDetails: PaymentDetails;
  createdAt: string;
  updatedAt: string;
  statusHistory: {
    status: OrderStatus;
    timestamp: string;
    note?: string;
  }[];
}

export interface AppNotification {
  id: string;
  userId?: string; // If undefined, applies to current active user or broadcast
  title: string;
  message: string;
  type: 'order_status' | 'inventory' | 'promo' | 'system';
  read: boolean;
  orderId?: string;
  createdAt: string;
}

export interface AnalyticsData {
  totalRevenue: number;
  totalOrders: number;
  activeProducts: number;
  lowStockItems: number;
  totalUsers: number;
  salesByDate: { date: string; revenue: number; orders: number }[];
  categoryBreakdown: { category: string; value: number; salesCount: number }[];
  topSellingProducts: { name: string; sold: number; revenue: number }[];
  orderStatusCounts: Record<OrderStatus, number>;
}

export interface OTPResponse {
  success: boolean;
  message: string;
  referenceId?: string;
  debugOtpCode?: string; // In dev mode, returns the generated OTP so user can test seamlessly
}
