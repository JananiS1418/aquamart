import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  IndianRupee,
  Fish,
  FolderTree,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatDate, formatPrice } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';

export default function Dashboard() {
  const {
    orders,
    products,
    categories,
    dashboardStats,
    adminLoading,
    adminError,
    refreshAdminData,
  } = useStore();

  useEffect(() => {
    refreshAdminData();
  }, [refreshAdminData]);

  const totalOrders = dashboardStats.totalOrders ?? orders.length;
  const totalRevenue = dashboardStats.totalRevenue ?? 0;
  const totalProducts = dashboardStats.totalProducts ?? products.length;
  const activeCategoriesCount =
    dashboardStats.activeCategories ??
    categories.filter((c) => c.status === 'Active').length;

  const recentOrders = orders.slice(0, 5);
  const lowStockProducts = products.filter((p) => p.stock <= 10);

  const stats = [
    {
      label: 'Total Orders',
      value: totalOrders,
      sub: `${orders.filter((o) => o.orderStatus === 'Pending').length} pending review`,
      icon: ClipboardList,
      tone: 'text-ocean-700 bg-ocean-50',
    },
    {
      label: 'Total Revenue',
      value: formatPrice(totalRevenue),
      sub: 'From verified paid orders',
      icon: IndianRupee,
      tone: 'text-fresh-700 bg-fresh-50',
    },
    {
      label: 'Total Products',
      value: totalProducts,
      sub: `${products.filter((p) => p.status === 'Active').length} active in storefront`,
      icon: Fish,
      tone: 'text-navy-900 bg-slate-100',
    },
    {
      label: 'Categories',
      value: activeCategoriesCount,
      sub: `${categories.length} total configured`,
      icon: FolderTree,
      tone: 'text-ocean-700 bg-ocean-50',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-navy-900">
            Dashboard Overview
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Live snapshot of AquaMart orders, seafood inventory, and revenue.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/admin/products"
            className="px-4 py-2 text-sm font-medium rounded-md bg-navy-900 text-white hover:bg-ocean-700 transition-colors"
          >
            Manage Products
          </Link>
        </div>
      </div>

      {adminError && (
        <div className="p-4 rounded-md bg-red-50 border border-red-200 text-sm text-red-700 flex items-center justify-between">
          <span>{adminError}</span>
          <button
            type="button"
            onClick={refreshAdminData}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {adminLoading && orders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-10 text-center text-sm text-slate-600">
          Loading dashboard metrics...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="bg-white border border-slate-200 rounded-lg p-5 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                      {stat.label}
                    </p>
                    <p className="font-heading text-2xl font-bold text-navy-900 mt-1.5 tabular-nums">
                      {stat.value}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">{stat.sub}</p>
                  </div>
                  <div
                    className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${stat.tone}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <section className="xl:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="font-heading text-base font-bold text-navy-900">
                  Recent Orders
                </h3>
                <Link
                  to="/admin/orders"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-ocean-700 hover:text-navy-900"
                >
                  <span>All orders</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {recentOrders.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  No orders recorded yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        <th className="py-3 px-4">Order Ref</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4 text-right">Amount</th>
                        <th className="py-3 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {recentOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4 font-semibold text-navy-900 tabular-nums whitespace-nowrap">
                            {order.orderRef}
                          </td>
                          <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                            {order.customerName}
                          </td>
                          <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                            {formatDate(order.orderDate || order.createdAt)}
                          </td>
                          <td className="py-3 px-4 text-right font-semibold text-navy-900 tabular-nums whitespace-nowrap">
                            {formatPrice(order.totalAmount)}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <StatusBadge label={order.orderStatus} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="xl:col-span-4 bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="font-heading text-base font-bold text-navy-900 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Low / Out of Stock</span>
                </h3>
                <Link
                  to="/admin/products"
                  className="text-xs font-semibold text-ocean-700 hover:text-navy-900"
                >
                  Restock
                </Link>
              </div>

              {lowStockProducts.length === 0 ? (
                <div className="p-6 text-sm text-slate-500">
                  All seafood items have healthy stock levels.
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {lowStockProducts.slice(0, 6).map((item) => (
                    <li
                      key={item.id}
                      className="px-5 py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-10 h-10 rounded-md object-cover bg-slate-100 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-navy-900 truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500">{item.category}</p>
                        </div>
                      </div>
                      <StatusBadge
                        label={item.stock === 0 ? 'Out of Stock' : `${item.stock} kg`}
                        className={
                          item.stock === 0
                            ? ''
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }
                      />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
