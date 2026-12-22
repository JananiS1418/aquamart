import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { formatDateTime, formatPrice } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';

const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export default function Orders() {
  const {
    orders,
    adminLoading,
    adminError,
    refreshAdminData,
    updateOrderStatus,
    showNotification,
  } = useStore();
  const [statusFilter, setStatusFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    refreshAdminData();
  }, [refreshAdminData]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'All') return orders;
    return orders.filter((o) => o.orderStatus === statusFilter);
  }, [orders, statusFilter]);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      await updateOrderStatus(orderId, nextStatus);
    } catch (err) {
      showNotification(err.message || 'Could not update order status', 'info');
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-navy-900">
            Order Management
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Track customer orders and update fulfilment progress.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter orders by status"
          className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600 self-start sm:self-auto"
        >
          <option value="All">All Statuses</option>
          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {adminError && (
        <div className="p-4 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
          {adminError}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {adminLoading && orders.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No orders found for the selected status.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Order Reference</th>
                  <th className="py-3 px-4">Customer Name</th>
                  <th className="py-3 px-4">Items</th>
                  <th className="py-3 px-4">Order Amount</th>
                  <th className="py-3 px-4">Payment Status</th>
                  <th className="py-3 px-4">Order Status</th>
                  <th className="py-3 px-4">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-semibold text-navy-900 tabular-nums">
                        {order.orderRef}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatDateTime(order.orderDate || order.createdAt)}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-navy-900">
                        {order.customerName}
                      </p>
                      <p className="text-xs text-slate-500">{order.phone}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 max-w-xs">
                      <p className="truncate">
                        {order.items
                          .map((i) => `${i.name} (${i.quantity} kg)`)
                          .join(', ')}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-navy-900 tabular-nums whitespace-nowrap">
                      {formatPrice(order.totalAmount)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge label={order.paymentStatus} />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge label={order.orderStatus} />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <select
                        value={order.orderStatus}
                        disabled={updatingId === order.id}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value)
                        }
                        aria-label={`Update status for order ${order.orderRef}`}
                        className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600 cursor-pointer disabled:opacity-50"
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
