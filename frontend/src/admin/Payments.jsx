import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { formatDateTime, formatPrice } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';

export default function Payments() {
  const { payments, adminLoading, adminError, refreshAdminData } = useStore();
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    refreshAdminData();
  }, [refreshAdminData]);

  const filteredPayments = useMemo(() => {
    if (statusFilter === 'All') return payments;
    return payments.filter((p) => p.status === statusFilter);
  }, [payments, statusFilter]);

  const paidTotal = payments
    .filter((p) => p.status === 'Paid')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const pendingTotal = payments
    .filter((p) => p.status === 'Pending')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-navy-900">
            Payment Management
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Review payment references, settlement status, and order links.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter payments by status"
          className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600 self-start sm:self-auto"
        >
          <option value="All">All Payments</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
          <option value="Refunded">Refunded</option>
        </select>
      </div>

      {adminError && (
        <div className="p-4 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
          {adminError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-xs font-medium text-slate-500 uppercase">
            Total Records
          </p>
          <p className="font-heading text-xl font-bold text-navy-900 mt-1 tabular-nums">
            {payments.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-xs font-medium text-slate-500 uppercase">
            Collected (Paid)
          </p>
          <p className="font-heading text-xl font-bold text-fresh-700 mt-1 tabular-nums">
            {formatPrice(paidTotal)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <p className="text-xs font-medium text-slate-500 uppercase">
            Pending Settlement
          </p>
          <p className="font-heading text-xl font-bold text-amber-700 mt-1 tabular-nums">
            {formatPrice(pendingTotal)}
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {adminLoading && payments.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading payment records...
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No payment records match the selected filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Payment Reference</th>
                  <th className="py-3 px-4">Order Reference</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Payment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-semibold text-navy-900 tabular-nums">
                        {payment.paymentRef}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatDateTime(payment.paidAt || payment.createdAt)}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-ocean-700 tabular-nums whitespace-nowrap">
                      {payment.orderRef}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                      {payment.customerName}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {payment.method}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-navy-900 tabular-nums whitespace-nowrap">
                      {formatPrice(payment.amount)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge label={payment.status} />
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
