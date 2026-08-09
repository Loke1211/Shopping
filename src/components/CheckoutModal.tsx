import React, { useState } from 'react';
import { X, CreditCard, ShieldCheck, QrCode, Lock, CheckCircle2, ArrowRight, Wallet, Smartphone, RefreshCw, ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { PaymentType, PaymentDetails } from '../types';

export const CheckoutModal: React.FC = () => {
  const { checkoutModalOpen, setCheckoutModalOpen, cart, cartSubtotal, placeOrder } = useStore();
  const { user } = useAuth();

  const [paymentType, setPaymentType] = useState<PaymentType>('stripe');
  
  // Card / Stripe state
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('888');

  // UPI state
  const [upiId, setUpiId] = useState('alex@okaxis');

  // Wallet state
  const [walletProvider, setWalletProvider] = useState('Apple Pay');

  // Shipping Address
  const [street, setStreet] = useState(user?.shippingAddress.street || '742 Evergreen Terrace');
  const [city, setCity] = useState(user?.shippingAddress.city || 'San Francisco');
  const [state, setState] = useState(user?.shippingAddress.state || 'CA');
  const [zipCode, setZipCode] = useState(user?.shippingAddress.zipCode || '94107');

  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [orderSuccessOrderNumber, setOrderSuccessOrderNumber] = useState<string | null>(null);

  if (!checkoutModalOpen) return null;

  const estimatedTax = cartSubtotal * 0.05;
  const shippingFee = cartSubtotal > 500 ? 0 : 40;
  const totalAmount = cartSubtotal + estimatedTax + shippingFee;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    setErrorMsg('');

    let details: PaymentDetails;
    if (paymentType === 'stripe') {
      details = {
        type: 'stripe',
        providerName: 'Stripe Secured Card (Ending 4242)',
        transactionId: `txn_str_${Date.now()}`,
        cardLast4: '4242',
        status: 'Completed',
      };
    } else if (paymentType === 'upi') {
      if (!upiId.includes('@')) {
        setProcessing(false);
        setErrorMsg('Please enter a valid UPI ID (e.g. user@upi or user@okaxis)');
        return;
      }
      details = {
        type: 'upi',
        providerName: 'Instant UPI Transfer',
        upiId,
        transactionId: `txn_upi_${Date.now()}`,
        status: 'Completed',
      };
    } else if (paymentType === 'card') {
      details = {
        type: 'card',
        providerName: 'Visa / Mastercard',
        cardLast4: cardNumber.slice(-4) || '1234',
        transactionId: `txn_card_${Date.now()}`,
        status: 'Completed',
      };
    } else {
      details = {
        type: 'wallet',
        providerName: walletProvider,
        transactionId: `txn_wal_${Date.now()}`,
        status: 'Completed',
      };
    }

    const res = await placeOrder(details, { street, city, state, zipCode, country: 'United States' });
    setProcessing(false);

    if (res.success && res.order) {
      setOrderSuccessOrderNumber(res.order.orderNumber);
    } else {
      setErrorMsg(res.message || 'Payment processing failed');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden max-h-[92vh] flex flex-col">
        
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCheckoutModalOpen(false)}
              className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-white transition-colors flex items-center gap-1 text-xs font-bold"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4 text-[#2874f0]" />
              <span className="hidden sm:inline">Back</span>
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm sm:text-base">Secure Checkout</h3>
                <p className="text-[11px] text-slate-400 hidden sm:block">Encrypted Gateway & Instant Order Dispatch</p>
              </div>
            </div>
          </div>

          <button
            onClick={() => setCheckoutModalOpen(false)}
            className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">

          {orderSuccessOrderNumber ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-lg animate-bounce">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">Order Confirmed!</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Your order <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">#{orderSuccessOrderNumber}</span> has been placed successfully.
              </p>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                A real-time push notification and invoice receipt have been logged to your user profile.
              </p>

              <button
                onClick={() => {
                  setOrderSuccessOrderNumber(null);
                  setCheckoutModalOpen(false);
                }}
                className="mt-4 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-all shadow-md"
              >
                Return to Store
              </button>
            </div>
          ) : (
            <form onSubmit={handleCheckoutSubmit} className="space-y-6">
              
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-600 text-xs font-semibold">
                  {errorMsg}
                </div>
              )}

              {/* 1. Shipping Address */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                  1. Shipping & Contact Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">Street Address</label>
                    <input
                      type="text"
                      required
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">City</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">Zip Code</label>
                    <input
                      type="text"
                      required
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Payment Method Selector */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                  2. Select Payment Method
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                  <button
                    type="button"
                    onClick={() => setPaymentType('stripe')}
                    className={`p-3 rounded-2xl border text-center flex flex-col items-center gap-1.5 transition-all ${
                      paymentType === 'stripe'
                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 font-bold'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                    <span className="text-xs">Stripe</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentType('upi')}
                    className={`p-3 rounded-2xl border text-center flex flex-col items-center gap-1.5 transition-all ${
                      paymentType === 'upi'
                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 font-bold'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <QrCode className="w-5 h-5" />
                    <span className="text-xs">UPI ID / QR</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentType('card')}
                    className={`p-3 rounded-2xl border text-center flex flex-col items-center gap-1.5 transition-all ${
                      paymentType === 'card'
                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 font-bold'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-emerald-500" />
                    <span className="text-xs">Credit/Debit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentType('wallet')}
                    className={`p-3 rounded-2xl border text-center flex flex-col items-center gap-1.5 transition-all ${
                      paymentType === 'wallet'
                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 font-bold'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Wallet className="w-5 h-5 text-purple-500" />
                    <span className="text-xs">Digital Wallet</span>
                  </button>
                </div>

                {/* Sub-form based on selection */}
                {paymentType === 'stripe' && (
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <span>Stripe Elements Container</span>
                      <span className="text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> 256-Bit SSL Secured
                      </span>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Card Number</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">Expiry</label>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full px-3 py-2 text-xs font-mono rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">CVC Code</label>
                        <input
                          type="text"
                          value={cardCvc}
                          onChange={(e) => setCardCvc(e.target.value)}
                          className="w-full px-3 py-2 text-xs font-mono rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paymentType === 'upi' && (
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-4 text-center">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Enter UPI Virtual Payment Address (VPA)</label>
                      <input
                        type="text"
                        placeholder="e.g. user@okaxis, phonepe, or gpay"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs text-center font-bold rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-indigo-600 dark:text-indigo-400"
                      />
                    </div>

                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                      <p className="text-[11px] font-semibold text-slate-500 mb-2">Or Scan Dynamic UPI QR Code</p>
                      <div className="w-32 h-32 mx-auto bg-white p-2 rounded-2xl shadow-md border border-slate-200 flex items-center justify-center">
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=${encodeURIComponent(upiId)}&pn=ApexCommerce&am=${totalAmount.toFixed(2)}`}
                          alt="UPI QR Code"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 mt-2">Supports Google Pay, PhonePe, Paytm & BHIM</p>
                    </div>
                  </div>
                )}

                {paymentType === 'card' && (
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Card Number</label>
                      <input
                        type="text"
                        placeholder="4111 2222 3333 4444"
                        className="w-full px-3 py-2 text-xs font-mono rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                )}

                {paymentType === 'wallet' && (
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Choose Wallet Service</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['Apple Pay', 'Google Pay', 'Paytm'].map(provider => (
                        <button
                          key={provider}
                          type="button"
                          onClick={() => setWalletProvider(provider)}
                          className={`py-2 rounded-xl text-xs font-bold border ${
                            walletProvider === provider
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {provider}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              {/* Order Amount Summary */}
              <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 space-y-2">
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                  <span>Cart Items ({cart.length})</span>
                  <span>₹{cartSubtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                  <span>GST + Delivery</span>
                  <span>₹{(estimatedTax + shippingFee).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-slate-900 dark:text-white pt-2 border-t border-indigo-200 dark:border-indigo-800">
                  <span>Total Amount Due</span>
                  <span>₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={processing}
                className="w-full py-3.5 rounded-2xl bg-[#fb641b] hover:bg-[#e25712] text-white font-black text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-orange-600/30 disabled:opacity-50 uppercase tracking-wider"
              >
                {processing ? (
                  <RefreshCw className="w-5 h-5 animate-spin" />
                ) : (
                  <>PAY NOW ₹{totalAmount.toLocaleString('en-IN')} <ArrowRight className="w-5 h-5" /></>
                )}
              </button>

            </form>
          )}

        </div>

      </div>
    </div>
  );
};
