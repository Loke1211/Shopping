import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { INITIAL_PRODUCTS, INITIAL_ORDERS, INITIAL_USER_CUSTOMER, INITIAL_USER_ADMIN, INITIAL_NOTIFICATIONS } from './src/data/mockData.js';
import { Product, Order, AppNotification, UserProfile, OrderStatus } from './src/types.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // In-memory data store for live state persistence during server runtime
  let products: Product[] = [...INITIAL_PRODUCTS];
  let orders: Order[] = [...INITIAL_ORDERS];
  let notifications: AppNotification[] = [...INITIAL_NOTIFICATIONS];
  
  // Dedicated Admin profile
  const DEFAULT_ADMIN: UserProfile = {
    id: 'usr-admin-001',
    name: 'ShopEasy Store Admin',
    email: 'lokeshgembali2002@gmail.com',
    phone: '+1 555-0100',
    role: 'admin',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    shippingAddress: {
      street: '100 Executive Boulevard',
      city: 'San Jose',
      state: 'CA',
      zipCode: '95113',
      country: 'United States',
    },
    createdAt: '2025-11-01T08:00:00Z',
  };

  let users: Record<string, UserProfile & { password?: string }> = {
    [INITIAL_USER_CUSTOMER.email]: { ...INITIAL_USER_CUSTOMER, password: 'customer123' },
    [INITIAL_USER_CUSTOMER.phone]: { ...INITIAL_USER_CUSTOMER, password: 'customer123' },
    'lokeshgembali2002@gmail.com': { ...DEFAULT_ADMIN, password: '1211' },
    'admin@shopeasy.com': { ...DEFAULT_ADMIN, password: '1211' },
    'admin@apexcommerce.com': { ...DEFAULT_ADMIN, password: '1211' },
    [INITIAL_USER_ADMIN.phone]: { ...DEFAULT_ADMIN, password: '1211' },
  };

  // OTP cache: key = phone or email, value = { otp: string, expiresAt: number }
  const otpStore = new Map<string, { otp: string; expiresAt: number; role: 'customer' | 'admin' }>();

  // Health check
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // --- AUTHENTICATION & OTP ENDPOINTS ---
  app.post('/api/auth/send-otp', (req: Request, res: Response) => {
    const { identifier, role } = req.body; // identifier can be email or phone
    if (!identifier) {
      return res.status(400).json({ success: false, message: 'Phone number or email is required' });
    }

    const cleanIdentifier = identifier.trim().toLowerCase();
    // Default admin shortcut identifier check
    const isRequestedAdmin = role === 'admin' || cleanIdentifier.includes('admin');
    
    // Generate a secure 6-digit OTP
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 mins validity

    otpStore.set(cleanIdentifier, {
      otp: generatedOtp,
      expiresAt,
      role: isRequestedAdmin ? 'admin' : 'customer',
    });

    console.log(`[OTP SENT] Target: ${cleanIdentifier} | OTP Code: ${generatedOtp} | Role: ${isRequestedAdmin ? 'admin' : 'customer'}`);

    return res.json({
      success: true,
      message: `OTP sent successfully to ${identifier}`,
      referenceId: `REF-${Date.now().toString().slice(-6)}`,
      debugOtpCode: generatedOtp, // Enables seamless instant verification preview for testing
    });
  });

  app.post('/api/auth/verify-otp', (req: Request, res: Response) => {
    const { identifier, otpCode, name } = req.body;
    if (!identifier || !otpCode) {
      return res.status(400).json({ success: false, message: 'Identifier and OTP code required' });
    }

    const cleanIdentifier = identifier.trim().toLowerCase();
    const record = otpStore.get(cleanIdentifier);

    // Accept master test code "123456" or the matched generated OTP
    const isValid = otpCode === '123456' || (record && record.otp === otpCode && Date.now() < record.expiresAt);

    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP code. Please try again or use 123456.' });
    }

    // Role detection
    const assignedRole = record?.role || (cleanIdentifier.includes('admin') ? 'admin' : 'customer');

    // Retrieve or register user profile
    let user = users[cleanIdentifier];
    if (!user) {
      const isEmail = cleanIdentifier.includes('@');
      user = {
        id: `usr-${Date.now()}`,
        name: name || (isEmail ? cleanIdentifier.split('@')[0] : 'Valued Customer'),
        email: isEmail ? cleanIdentifier : `${cleanIdentifier.replace(/[^0-9]/g, '')}@mobileuser.com`,
        phone: !isEmail ? cleanIdentifier : '+1 555-0199',
        role: assignedRole,
        avatarUrl: assignedRole === 'admin' 
          ? 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'
          : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        shippingAddress: {
          street: '123 Innovation Way',
          city: 'Tech Valley',
          state: 'CA',
          zipCode: '94016',
          country: 'United States',
        },
        createdAt: new Date().toISOString(),
      };
      users[cleanIdentifier] = user;
    } else {
      // Preserve existing profile role if user explicitly logged in as Admin
      if (assignedRole === 'admin') {
        user.role = 'admin';
      }
    }

    // Clear used OTP
    otpStore.delete(cleanIdentifier);

    const token = `sess_tok_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    return res.json({
      success: true,
      message: 'OTP verified successfully!',
      token,
      user,
    });
  });

  // --- PASSWORD-BASED AUTHENTICATION ENDPOINT ---
  app.post('/api/auth/login-password', (req: Request, res: Response) => {
    const { email, password, role, isSignUp, name } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check if user is logging in as Admin
    if (role === 'admin' || cleanEmail.includes('admin') || cleanEmail === 'lokeshgembali2002@gmail.com') {
      const isAdminEmail = cleanEmail === 'lokeshgembali2002@gmail.com' || cleanEmail === 'admin@shopeasy.com' || cleanEmail === 'admin@apexcommerce.com' || cleanEmail.includes('admin');
      const isValidAdminPass = password === '1211' || password === 'admin123';
      
      if (isAdminEmail && isValidAdminPass) {
        const adminUser = users[cleanEmail] || users['lokeshgembali2002@gmail.com'] || DEFAULT_ADMIN;
        adminUser.role = 'admin';
        const token = `sess_admin_${Date.now()}`;
        return res.json({
          success: true,
          message: 'Admin authenticated successfully!',
          user: adminUser,
          token,
        });
      } else {
        return res.status(401).json({
          success: false,
          message: 'Invalid Admin credentials! Admin Email: lokeshgembali2002@gmail.com | Password: 1211',
        });
      }
    }

    // Customer Email & Password Flow
    let user = users[cleanEmail];

    if (isSignUp) {
      if (user) {
        return res.status(400).json({ success: false, message: 'Account already exists with this email. Please log in.' });
      }
      user = {
        id: `usr-${Date.now()}`,
        name: name || cleanEmail.split('@')[0],
        email: cleanEmail,
        phone: '+1 555-0199',
        role: 'customer',
        password,
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        shippingAddress: {
          street: '123 Main Street',
          city: 'San Francisco',
          state: 'CA',
          zipCode: '94107',
          country: 'United States',
        },
        createdAt: new Date().toISOString(),
      };
      users[cleanEmail] = user;
      const token = `sess_cust_${Date.now()}`;
      return res.json({
        success: true,
        message: 'Customer account created successfully!',
        user,
        token,
      });
    } else {
      if (!user) {
        // Register customer seamlessly
        user = {
          id: `usr-${Date.now()}`,
          name: name || cleanEmail.split('@')[0],
          email: cleanEmail,
          phone: '+1 555-0199',
          role: 'customer',
          password,
          avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
          shippingAddress: {
            street: '123 Main Street',
            city: 'San Francisco',
            state: 'CA',
            zipCode: '94107',
            country: 'United States',
          },
          createdAt: new Date().toISOString(),
        };
        users[cleanEmail] = user;
        const token = `sess_cust_${Date.now()}`;
        return res.json({
          success: true,
          message: 'Customer account registered & logged in!',
          user,
          token,
        });
      }

      if (user.password && user.password !== password) {
        return res.status(401).json({ success: false, message: 'Incorrect password. Please try again.' });
      }

      const token = `sess_cust_${Date.now()}`;
      return res.json({
        success: true,
        message: 'Login successful!',
        user,
        token,
      });
    }
  });

  // --- PRODUCTS MANAGEMENT (INVENTORY & PRICES) ---
  app.get('/api/products', (req: Request, res: Response) => {
    const { category, search, activeOnly } = req.query;
    let result = [...products];

    if (activeOnly === 'true') {
      result = result.filter(p => p.active);
    }

    if (category && category !== 'All') {
      result = result.filter(p => p.category.toLowerCase() === String(category).toLowerCase());
    }

    if (search) {
      const q = String(search).toLowerCase();
      result = result.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
    }

    res.json({ success: true, count: result.length, products: result });
  });

  // Admin Add Product
  app.post('/api/products', (req: Request, res: Response) => {
    const { name, category, price, originalPrice, stock, description, image, sku, tags } = req.body;
    if (!name || !price || stock === undefined) {
      return res.status(400).json({ success: false, message: 'Name, price, and stock are required' });
    }

    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      name,
      category: category || 'General',
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : undefined,
      stock: Number(stock),
      sku: sku || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      rating: 5.0,
      reviewCount: 1,
      image: image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
      description: description || 'New premium item in store catalog.',
      tags: tags || ['new-arrival'],
      featured: false,
      active: true,
      updatedAt: new Date().toISOString(),
    };

    products.unshift(newProduct);
    res.json({ success: true, message: 'Product created successfully', product: newProduct });
  });

  // Admin Update Product (Item Details, Price & Stock)
  app.put('/api/products/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const index = products.findIndex(p => p.id === id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const updated = {
      ...products[index],
      ...req.body,
      price: req.body.price !== undefined ? Number(req.body.price) : products[index].price,
      stock: req.body.stock !== undefined ? Number(req.body.stock) : products[index].stock,
      updatedAt: new Date().toISOString(),
    };

    products[index] = updated;

    // Trigger real-time inventory alert if stock is low (< 5)
    if (updated.stock <= 5) {
      notifications.unshift({
        id: `notif-stock-${Date.now()}`,
        title: '⚠️ Low Stock Alert',
        message: `${updated.name} (SKU: ${updated.sku}) stock dropped to ${updated.stock} units!`,
        type: 'inventory',
        read: false,
        createdAt: new Date().toISOString(),
      });
    }

    res.json({ success: true, message: 'Product updated successfully', product: updated });
  });

  // Admin Delete Product
  app.delete('/api/products/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    products = products.filter(p => p.id !== id);
    res.json({ success: true, message: 'Product deleted successfully' });
  });

  // --- ORDERS MANAGEMENT ---
  app.get('/api/orders', (req: Request, res: Response) => {
    const { userId } = req.query;
    if (userId) {
      const userOrders = orders.filter(o => o.userId === userId);
      return res.json({ success: true, orders: userOrders });
    }
    return res.json({ success: true, orders });
  });

  // Create Order (Checkout)
  app.post('/api/orders', (req: Request, res: Response) => {
    const { userId, userName, userEmail, userPhone, items, subtotal, tax, shippingFee, discount, totalAmount, shippingAddress, paymentDetails } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cannot place an empty order' });
    }

    const orderNum = `APX-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: orderNum,
      userId: userId || 'usr-cust-001',
      userName: userName || 'Valued Customer',
      userEmail: userEmail || 'customer@example.com',
      userPhone: userPhone || '+1 555-0199',
      items,
      subtotal,
      tax,
      shippingFee,
      discount: discount || 0,
      totalAmount,
      shippingAddress,
      status: 'Pending',
      paymentDetails: {
        ...paymentDetails,
        status: 'Completed',
        transactionId: paymentDetails?.transactionId || `tx_${paymentDetails?.type || 'pay'}_${Date.now()}`,
      },
      createdAt: nowIso,
      updatedAt: nowIso,
      statusHistory: [
        {
          status: 'Pending',
          timestamp: nowIso,
          note: `Order placed successfully using ${paymentDetails?.type?.toUpperCase() || 'Card'} payment gateway`,
        },
      ],
    };

    // Deduct stock for each item ordered
    items.forEach((item: any) => {
      const prod = products.find(p => p.id === item.product.id);
      if (prod) {
        prod.stock = Math.max(0, prod.stock - item.quantity);
      }
    });

    orders.unshift(newOrder);

    // Create real-time notification for the customer
    const orderNotification: AppNotification = {
      id: `notif-ord-${Date.now()}`,
      userId: newOrder.userId,
      title: `Order Placed: ${orderNum} 🛍️`,
      message: `Your payment of $${totalAmount.toFixed(2)} via ${paymentDetails?.type?.toUpperCase()} was authorized. We are preparing your shipment!`,
      type: 'order_status',
      read: false,
      orderId: newOrder.id,
      createdAt: nowIso,
    };

    notifications.unshift(orderNotification);

    res.json({ success: true, message: 'Order created successfully', order: newOrder, notification: orderNotification });
  });

  // Admin Update Order Status
  app.put('/api/orders/:id/status', (req: Request, res: Response) => {
    const { id } = req.params;
    const { status, note } = req.body as { status: OrderStatus; note?: string };

    const order = orders.find(o => o.id === id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const nowIso = new Date().toISOString();
    order.status = status;
    order.updatedAt = nowIso;
    order.statusHistory.push({
      status,
      timestamp: nowIso,
      note: note || `Order status updated to ${status} by admin store manager.`,
    });

    // Real-time Order status notification push
    const statusEmoji: Record<OrderStatus, string> = {
      Pending: '⏳',
      Processing: '📦',
      Shipped: '🚚',
      Delivered: '🎉',
      Cancelled: '❌',
    };

    const notif: AppNotification = {
      id: `notif-stat-${Date.now()}`,
      userId: order.userId,
      title: `Order Status Update: ${status} ${statusEmoji[status] || ''}`,
      message: `Your order #${order.orderNumber} is now ${status.toUpperCase()}. ${note || ''}`,
      type: 'order_status',
      read: false,
      orderId: order.id,
      createdAt: nowIso,
    };

    notifications.unshift(notif);

    res.json({ success: true, message: `Order status updated to ${status}`, order, notification: notif });
  });

  // --- NOTIFICATIONS ENDPOINTS ---
  app.get('/api/notifications', (req: Request, res: Response) => {
    const { userId } = req.query;
    if (userId) {
      const userNotifs = notifications.filter(n => !n.userId || n.userId === userId);
      return res.json({ success: true, notifications: userNotifs });
    }
    return res.json({ success: true, notifications });
  });

  app.put('/api/notifications/mark-read', (req: Request, res: Response) => {
    notifications.forEach(n => { n.read = true; });
    res.json({ success: true, message: 'All notifications marked as read' });
  });

  // --- ADMIN ANALYTICS DASHBOARD API ---
  app.get('/api/analytics', (req: Request, res: Response) => {
    const totalRevenue = orders.reduce((sum, o) => sum + (o.status !== 'Cancelled' ? o.totalAmount : 0), 0);
    const totalOrders = orders.length;
    const activeProducts = products.filter(p => p.active).length;
    const lowStockItems = products.filter(p => p.stock <= 5).length;
    const totalUsers = Object.keys(users).length;

    // Sales by Category
    const categoryMap: Record<string, { revenue: number; salesCount: number }> = {};
    orders.forEach(ord => {
      if (ord.status !== 'Cancelled') {
        ord.items.forEach(item => {
          const cat = item.product.category || 'General';
          if (!categoryMap[cat]) categoryMap[cat] = { revenue: 0, salesCount: 0 };
          categoryMap[cat].revenue += item.product.price * item.quantity;
          categoryMap[cat].salesCount += item.quantity;
        });
      }
    });

    const categoryBreakdown = Object.entries(categoryMap).map(([category, val]) => ({
      category,
      value: Number(val.revenue.toFixed(2)),
      salesCount: val.salesCount,
    }));

    // Top Selling Products
    const prodMap: Record<string, { name: string; sold: number; revenue: number }> = {};
    orders.forEach(ord => {
      if (ord.status !== 'Cancelled') {
        ord.items.forEach(item => {
          if (!prodMap[item.product.id]) {
            prodMap[item.product.id] = { name: item.product.name, sold: 0, revenue: 0 };
          }
          prodMap[item.product.id].sold += item.quantity;
          prodMap[item.product.id].revenue += item.product.price * item.quantity;
        });
      }
    });

    const topSellingProducts = Object.values(prodMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    // Sales trends by day
    const salesByDate = [
      { date: 'Jul 24', revenue: 420.00, orders: 2 },
      { date: 'Jul 25', revenue: 680.50, orders: 3 },
      { date: 'Jul 26', revenue: 310.20, orders: 1 },
      { date: 'Jul 27', revenue: 890.00, orders: 4 },
      { date: 'Jul 28', revenue: 540.00, orders: 2 },
      { date: 'Jul 29', revenue: 780.00, orders: 3 },
      { date: 'Jul 30', revenue: Number(totalRevenue.toFixed(2)), orders: totalOrders },
    ];

    const orderStatusCounts: Record<OrderStatus, number> = {
      Pending: orders.filter(o => o.status === 'Pending').length,
      Processing: orders.filter(o => o.status === 'Processing').length,
      Shipped: orders.filter(o => o.status === 'Shipped').length,
      Delivered: orders.filter(o => o.status === 'Delivered').length,
      Cancelled: orders.filter(o => o.status === 'Cancelled').length,
    };

    res.json({
      success: true,
      analytics: {
        totalRevenue: Number(totalRevenue.toFixed(2)),
        totalOrders,
        activeProducts,
        lowStockItems,
        totalUsers,
        salesByDate,
        categoryBreakdown,
        topSellingProducts,
        orderStatusCounts,
      },
    });
  });

  // --- VITE / STATIC SERVING ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ApexCommerce Server running at:`);
    console.log(`  > Local:   http://localhost:${PORT}/`);
    console.log(`  > Network: http://0.0.0.0:${PORT}/`);
  });
}

startServer();
