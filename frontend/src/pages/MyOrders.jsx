import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Package, CheckCircle2, ArrowRight, X, Eye } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatDateTime, formatPrice } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';

export default function MyOrders() {
  const { orders, ordersLoading, ordersError, refreshMyOrders } = useStore();
  const location = useLocation();
  const newOrderRef = location.state?.newOrderRef;
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    refreshMyOrders();
  }, [refreshMyOrders]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5 mb-8">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-navy-900">
            My Orders
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            View your placed orders, item quantities, and delivery status.
          </p>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-ocean-700 hover:text-navy-900"
        >
          <span>Order more seafood</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {newOrderRef && (
        <div className="mb-6 flex items-start gap-3 p-4 rounded-lg bg-fresh-50 border border-fresh-100 text-fresh-700">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold">Order {newOrderRef} confirmed!</p>
            <p className="mt-0.5">
              Your chilled seafood box has been queued for preparation.
            </p>
          </div>
        </div>
      )}

      {ordersError && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 flex items-center justify-between gap-4">
          <span>{ordersError}</span>
          <button
            type="button"
            onClick={refreshMyOrders}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {ordersLoading ? (
        <div className="border border-slate-200 rounded-lg p-12 text-center bg-white text-sm text-slate-600">
          Loading your orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="border border-slate-200 rounded-lg p-12 text-center bg-white">
          <Package className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="font-heading text-lg font-semibold text-navy-900">
            No Orders Placed Yet
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Once you place an order, it will appear here with tracking details.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-ocean-700"
          >
            Browse Seafood
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <article
              key={order.id}
              className="bg-white border border-slate-200 rounded-lg overflow-hidden"
            >
              <div className="bg-slate-50 border-b border-slate-200 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm">
                  <div>
                    <span className="block text-xs text-slate-500">
                      Order Reference
                    </span>
                    <span className="font-semibold text-navy-900 tabular-nums">
                      {order.orderRef}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-slate-500">
                      Order Date
                    </span>
                    <span className="font-medium text-slate-800">
                      {formatDateTime(order.orderDate || order.createdAt)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-slate-500">
                      Total Amount
                    </span>
                    <span className="font-bold text-navy-900 tabular-nums">
                      {formatPrice(order.totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <StatusBadge label={order.paymentStatus} />
                  <StatusBadge label={order.orderStatus} />
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(order)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-slate-300 rounded bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Details</span>
                  </button>
                </div>
              </div>

              <div className="p-5">
                <ul className="divide-y divide-slate-100">
                  {order.items.map((item, idx) => (
                    <li
                      key={`${order.id}-${item.productId || idx}`}
                      className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-12 h-12 rounded-md object-cover bg-slate-100 shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-navy-900 truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500 tabular-nums">
                            Qty: {item.quantity} kg × {formatPrice(item.unitPrice)}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm font-semibold text-navy-900 tabular-nums shrink-0">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </p>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
                  <p className="truncate">
                    <span className="font-medium text-slate-700">Delivering to:</span>{' '}
                    {order.customerName} — {order.address}
                  </p>
                  {order.paymentRef && (
                    <p className="shrink-0 tabular-nums">
                      Payment Ref: {order.paymentRef}
                    </p>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-lg max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="font-heading text-lg font-bold text-navy-900">
                  Order {selectedOrder.orderRef}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Placed on {formatDateTime(selectedOrder.orderDate || selectedOrder.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <StatusBadge label={selectedOrder.orderStatus} />
              <StatusBadge label={selectedOrder.paymentStatus} />
              <span className="text-xs px-2.5 py-0.5 rounded bg-slate-100 text-slate-700">
                {selectedOrder.paymentMethod}
              </span>
            </div>

            <div className="text-sm bg-slate-50 border border-slate-200 rounded p-3.5 space-y-1">
              <p className="font-semibold text-navy-900">{selectedOrder.customerName}</p>
              <p className="text-slate-600">{selectedOrder.email} • {selectedOrder.phone}</p>
              <p className="text-slate-600">{selectedOrder.address}</p>
            </div>

            <ul className="divide-y divide-slate-100 text-sm">
              {selectedOrder.items.map((item, idx) => (
                <li key={idx} className="py-2.5 flex justify-between gap-3">
                  <span>
                    {item.name}{' '}
                    <span className="text-slate-500">({item.quantity} × {formatPrice(item.unitPrice)})</span>
                  </span>
                  <span className="font-semibold text-navy-900 tabular-nums">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="border-t border-slate-200 pt-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">{formatPrice(selectedOrder.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Delivery Fee</dt>
                <dd className="tabular-nums">
                  {selectedOrder.deliveryFee === 0 ? 'Free' : formatPrice(selectedOrder.deliveryFee)}
                </dd>
              </div>
              <div className="flex justify-between font-bold text-navy-900 text-base pt-1.5 border-t border-slate-100">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatPrice(selectedOrder.totalAmount)}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
