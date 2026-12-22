import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { paymentApi } from '../utils/api';
import { formatPrice } from '../utils/formatters';

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export default function Checkout() {
  const { cartItems, subtotal, deliveryFee, total, clearCart } = useCart();
  const { user, placeOrder, fetchCatalog, showNotification } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customerName: user?.name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    paymentMethod: 'Razorpay',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [processing, setProcessing] = useState(false);

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold text-navy-900">
          No Items to Checkout
        </h1>
        <p className="text-sm text-slate-600 mt-2">
          Your cart is currently empty. Add fresh seafood before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-ocean-700"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Shop</span>
        </Link>
      </div>
    );
  }

  const validate = () => {
    const next = {};
    if (!form.customerName.trim() || form.customerName.trim().length < 2) {
      next.customerName = 'Customer name is required.';
    }
    if (!form.email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!form.phone.trim()) {
      next.phone = 'Phone number is required.';
    } else if (form.phone.replace(/\D/g, '').length < 10) {
      next.phone = 'Enter a valid 10-digit phone number.';
    }
    if (!form.address.trim() || form.address.trim().length < 10) {
      next.address = 'Please provide a complete delivery address with landmark and pincode.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setProcessing(true);
    try {
      const order = await placeOrder({
        customerName: form.customerName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        paymentMethod: form.paymentMethod,
        items: cartItems.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
      });

      if (form.paymentMethod === 'Cash on Delivery') {
        await clearCart();
        showNotification(`Order ${order.orderRef} confirmed`);
        navigate('/my-orders', { state: { newOrderRef: order.orderRef } });
        return;
      }

      // Razorpay Test Mode flow
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        throw new Error('Unable to load Razorpay Checkout SDK. Check your internet connection.');
      }

      const rzpRes = await paymentApi.createOrder(order.id);
      const { keyId, razorpayOrder } = rzpRes;

      const options = {
        key: keyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'AquaMart Seafoods',
        description: `Order ${order.orderRef}`,
        order_id: razorpayOrder.id,
        prefill: {
          name: form.customerName.trim(),
          email: form.email.trim(),
          contact: form.phone.trim(),
        },
        theme: { color: '#0B2545' },
        handler: async (response) => {
          try {
            await paymentApi.verify({
              orderId: order.id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            await clearCart();
            await fetchCatalog(user);
            showNotification(`Payment verified! Order ${order.orderRef} confirmed.`);
            navigate('/my-orders', { state: { newOrderRef: order.orderRef } });
          } catch (verifyErr) {
            setApiError(verifyErr.message || 'Payment signature verification failed.');
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: async () => {
            try {
              await paymentApi.failure({
                orderId: order.id,
                razorpay_order_id: razorpayOrder.id,
                outcome: 'Cancelled',
                reason: 'Customer closed Razorpay checkout window',
              });
            } catch {
              // Ignore failure logging error
            }
            setApiError(`Payment was cancelled for order ${order.orderRef}. You can retry below or view it in My Orders.`);
            setProcessing(false);
          },
        },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.on('payment.failed', async (failResp) => {
        try {
          await paymentApi.failure({
            orderId: order.id,
            razorpay_order_id: razorpayOrder.id,
            razorpay_payment_id: failResp.error?.metadata?.payment_id || '',
            outcome: 'Failed',
            reason: failResp.error?.description || 'Razorpay payment failed',
          });
        } catch {
          // Ignore failure logging error
        }
        setApiError(failResp.error?.description || 'Payment failed. Please try again.');
        setProcessing(false);
      });

      razorpayInstance.open();
    } catch (err) {
      setApiError(err.message || 'Could not process checkout. Please try again.');
      setProcessing(false);
    }
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="border-b border-slate-200 pb-6 mb-8">
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ocean-700 hover:text-navy-900 mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Cart</span>
        </Link>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-navy-900">
          Checkout
        </h1>
      </div>

      {apiError && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 p-4 rounded-md bg-red-50 border border-red-200 text-sm text-red-700"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{apiError}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          <h2 className="font-heading text-lg font-bold text-navy-900 border-b border-slate-100 pb-3">
            1. Delivery Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="chk-name"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Customer Name *
              </label>
              <input
                id="chk-name"
                type="text"
                value={form.customerName}
                onChange={handleChange('customerName')}
                placeholder="Full name for delivery"
                className={`w-full px-3.5 py-2.5 text-sm border rounded-md focus:outline-none ${
                  errors.customerName
                    ? 'border-red-500'
                    : 'border-slate-300 focus:border-ocean-600'
                }`}
              />
              {errors.customerName && (
                <p className="text-xs text-red-600 mt-1">{errors.customerName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="chk-email"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Email Address *
              </label>
              <input
                id="chk-email"
                type="email"
                value={form.email}
                onChange={handleChange('email')}
                placeholder="you@example.com"
                className={`w-full px-3.5 py-2.5 text-sm border rounded-md focus:outline-none ${
                  errors.email
                    ? 'border-red-500'
                    : 'border-slate-300 focus:border-ocean-600'
                }`}
              />
              {errors.email && (
                <p className="text-xs text-red-600 mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="chk-phone"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Phone Number *
              </label>
              <input
                id="chk-phone"
                type="tel"
                value={form.phone}
                onChange={handleChange('phone')}
                placeholder="+91 98450 21478"
                className={`w-full px-3.5 py-2.5 text-sm border rounded-md focus:outline-none ${
                  errors.phone
                    ? 'border-red-500'
                    : 'border-slate-300 focus:border-ocean-600'
                }`}
              />
              {errors.phone && (
                <p className="text-xs text-red-600 mt-1">{errors.phone}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="chk-address"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Delivery Address *
              </label>
              <textarea
                id="chk-address"
                rows={3}
                value={form.address}
                onChange={handleChange('address')}
                placeholder="House/Flat no., Street, Locality, City, Pincode"
                className={`w-full px-3.5 py-2.5 text-sm border rounded-md focus:outline-none ${
                  errors.address
                    ? 'border-red-500'
                    : 'border-slate-300 focus:border-ocean-600'
                }`}
              />
              {errors.address && (
                <p className="text-xs text-red-600 mt-1">{errors.address}</p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h2 className="font-heading text-lg font-bold text-navy-900 mb-3">
              2. Payment Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  value: 'Razorpay',
                  title: 'Razorpay (UPI / Card / NetBanking)',
                  desc: 'Pay securely via Razorpay test checkout',
                },
                {
                  value: 'Cash on Delivery',
                  title: 'Cash on Delivery',
                  desc: 'Pay at doorstep when chilled box arrives',
                },
              ].map((option) => (
                <label
                  key={option.value}
                  className={`flex items-start gap-3 p-3.5 border rounded-md cursor-pointer transition-colors ${
                    form.paymentMethod === option.value
                      ? 'border-ocean-600 bg-ocean-50'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={option.value}
                    checked={form.paymentMethod === option.value}
                    onChange={handleChange('paymentMethod')}
                    className="mt-1 text-ocean-600"
                  />
                  <div>
                    <span className="block text-sm font-semibold text-navy-900">
                      {option.title}
                    </span>
                    <span className="block text-xs text-slate-600 mt-0.5">
                      {option.desc}
                    </span>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-lg p-6 space-y-5">
          <h2 className="font-heading text-lg font-bold text-navy-900 border-b border-slate-200 pb-3">
            Order Summary
          </h2>

          <ul className="divide-y divide-slate-200 max-h-80 overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <li key={item.id} className="py-3 flex items-center gap-3">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-12 h-12 rounded-md object-cover bg-slate-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-navy-900 truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {item.quantity} kg × {formatPrice(item.price)}
                  </p>
                </div>
                <p className="text-sm font-semibold text-navy-900 tabular-nums">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <dl className="space-y-2.5 text-sm border-t border-slate-200 pt-4">
            <div className="flex justify-between text-slate-600">
              <dt>Subtotal</dt>
              <dd className="font-medium text-navy-900 tabular-nums">
                {formatPrice(subtotal)}
              </dd>
            </div>
            <div className="flex justify-between text-slate-600">
              <dt>Chilled Box Delivery</dt>
              <dd className="font-medium text-navy-900 tabular-nums">
                {deliveryFee === 0 ? (
                  <span className="text-fresh-700 font-semibold">Free</span>
                ) : (
                  formatPrice(deliveryFee)
                )}
              </dd>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t border-slate-200">
              <dt className="text-base font-semibold text-navy-900">
                Total Amount
              </dt>
              <dd className="text-2xl font-bold text-navy-900 tabular-nums">
                {formatPrice(total)}
              </dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={processing}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-ocean-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {processing
                ? 'Processing...'
                : form.paymentMethod === 'Razorpay'
                  ? 'Pay & Place Order'
                  : 'Place Order'}
            </span>
          </button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-fresh-700" />
            <span>Totals are verified on the server from live catalog prices.</span>
          </p>
        </aside>
      </form>
    </div>
  );
}
