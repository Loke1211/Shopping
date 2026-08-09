import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole, OTPResponse } from '../types';

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  sendOTP: (identifier: string, role?: UserRole) => Promise<OTPResponse>;
  verifyOTP: (identifier: string, otpCode: string, name?: string) => Promise<{ success: boolean; message: string }>;
  loginWithPassword: (email: string, password: string, role?: UserRole, isSignUp?: boolean, name?: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  updateProfile: (updatedData: Partial<UserProfile>) => void;
  switchRoleDemo: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('apex_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('apex_token') || null;
  });

  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('apex_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('apex_user');
    }
  }, [user]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('apex_token', token);
    } else {
      localStorage.removeItem('apex_token');
    }
  }, [token]);

  const sendOTP = async (identifier: string, role?: UserRole): Promise<OTPResponse> => {
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, role }),
      });
      return await res.json();
    } catch (err) {
      console.error('Failed to send OTP:', err);
      return { success: false, message: 'Network error sending OTP. Please check server.' };
    }
  };

  const verifyOTP = async (identifier: string, otpCode: string, name?: string) => {
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, otpCode, name }),
      });
      const data = await res.json();

      if (data.success && data.user) {
        setUser(data.user);
        setToken(data.token);
        setAuthModalOpen(false);
      }
      return { success: data.success, message: data.message };
    } catch (err) {
      console.error('Failed to verify OTP:', err);
      return { success: false, message: 'Verification error' };
    }
  };

  const loginWithPassword = async (email: string, password: string, role?: UserRole, isSignUp?: boolean, name?: string) => {
    try {
      const res = await fetch('/api/auth/login-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role, isSignUp, name }),
      });
      const data = await res.json();

      if (data.success && data.user) {
        setUser(data.user);
        setToken(data.token);
        setAuthModalOpen(false);
      }
      return { success: data.success, message: data.message };
    } catch (err) {
      console.error('Failed password auth:', err);
      return { success: false, message: 'Server authentication error' };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('apex_user');
    localStorage.removeItem('apex_token');
  };

  const updateProfile = (updatedData: Partial<UserProfile>) => {
    if (!user) return;
    const newProfile = { ...user, ...updatedData };
    setUser(newProfile);
  };

  const switchRoleDemo = (role: UserRole) => {
    if (role === 'admin') {
      setUser({
        id: 'usr-admin-001',
        name: 'Sarah Connor (Store Admin)',
        email: 'admin@apexcommerce.com',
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
      });
      setToken('sess_admin_demo');
    } else {
      setUser({
        id: 'usr-cust-001',
        name: 'Alex Johnson',
        email: 'alex.johnson@example.com',
        phone: '+1 555-0198',
        role: 'customer',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        shippingAddress: {
          street: '742 Evergreen Terrace',
          city: 'San Francisco',
          state: 'CA',
          zipCode: '94107',
          country: 'United States',
        },
        createdAt: '2026-01-15T10:30:00Z',
      });
      setToken('sess_cust_demo');
    }
  };

  const isAuthenticated = !!user;
  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isAdmin,
        authModalOpen,
        setAuthModalOpen,
        sendOTP,
        verifyOTP,
        loginWithPassword,
        logout,
        updateProfile,
        switchRoleDemo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
