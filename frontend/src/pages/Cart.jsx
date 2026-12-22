import { Link } from 'react-router-dom';
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Snowflake,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { FREE_DELIVERY_THRESHOLD, formatPrice } from '../utils/formatters';

export default function Cart() {
  const {
    cartItems,
    incrementQuantity,
    decrementQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    deliveryFee,
    total,
    itemCount,
  } = useCart();

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="w-14 h-14 mx-auto rounded-full bg-ocean-50 text-ocean-700 flex items-center justify-center mb-4">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h1 className="font-heading text-2xl font-bold text-navy-900">
          Your Seafood Cart is Empty
        </h1>
        <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto">
          Explore today’s fresh coastal catch and add fish, prawns, or shellfish to your chilled box.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 mt-6 px-6 py-2.5 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-ocean-700 transition-colors"
        >
          <span>Browse Seafood Shop</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5 mb-8">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-navy-900">
            Shopping Cart ({itemCount} kg)
          </h1>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-sm font-medium text-slate-600 hover:text-red-600 transition-colors self-start sm:self-auto cursor-pointer"
        >
          Clear cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-8 space-y-4">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-center gap-4 bg-white border border-slate-200 rounded-lg p-4"
            >
              <Link
                to={`/product/${item.id}`}
                className="w-full sm:w-28 h-36 sm:h-24 shrink-0 rounded-md overflow-hidden bg-slate-100 block"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-ocean-700">
                  {item.category}
                </p>
                <Link
                  to={`/product/${item.id}`}
                  className="font-heading text-base font-semibold text-navy-900 hover:text-ocean-600 block truncate mt-0.5"
                >
                  {item.name}
                </Link>
                <p className="text-sm text-slate-600 mt-1 tabular-nums">
                  {formatPrice(item.price)} / {item.unit || 'per kg'}
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                {/* Quantity controls */}
                <div className="inline-flex items-center border border-slate-300 rounded-md bg-white">
                  <button
                    type="button"
                    onClick={() => decrementQuantity(item.id)}
                    aria-label={`Decrease quantity of ${item.name}`}
                    className="p-2 text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold text-navy-900 tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => incrementQuantity(item.id)}
                    disabled={item.quantity >= (item.stock || 99)}
                    aria-label={`Increase quantity of ${item.name}`}
                    className="p-2 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Line total */}
                <div className="text-right min-w-[84px]">
                  <p className="text-base font-bold text-navy-900 tabular-nums">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                  aria-label={`Remove ${item.name} from cart`}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-lg p-6 space-y-5">
          <h2 className="font-heading text-lg font-bold text-navy-900">
            Order Summary
          </h2>

          {remainingForFree > 0 ? (
            <div className="flex items-start gap-2.5 p-3 rounded-md bg-ocean-50 border border-ocean-100 text-xs text-ocean-700">
              <Snowflake className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Add <strong>{formatPrice(remainingForFree)}</strong> more for free insulated cold-chain delivery.
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-3 rounded-md bg-fresh-50 border border-fresh-100 text-xs font-medium text-fresh-700">
              <Snowflake className="w-4 h-4 shrink-0" />
              <span>Free insulated cold-chain delivery unlocked.</span>
            </div>
          )}

          <dl className="space-y-3 text-sm border-b border-slate-200 pb-4">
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
          </dl>

          <div className="flex justify-between items-baseline">
            <span className="text-base font-semibold text-navy-900">Total</span>
            <span className="text-2xl font-bold text-navy-900 tabular-nums">
              {formatPrice(total)}
            </span>
          </div>

          <Link
            to="/checkout"
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-ocean-700 transition-colors"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            to="/shop"
            className="block text-center text-sm font-medium text-ocean-700 hover:text-navy-900"
          >
            Continue Shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
