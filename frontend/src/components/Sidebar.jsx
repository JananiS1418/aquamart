import { Link, NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Fish,
  FolderTree,
  ClipboardList,
  CreditCard,
  Store,
  X,
} from 'lucide-react';
import Logo from './Logo';

const ADMIN_LINKS = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Products', to: '/admin/products', icon: Fish },
  { label: 'Categories', to: '/admin/categories', icon: FolderTree },
  { label: 'Orders', to: '/admin/orders', icon: ClipboardList },
  { label: 'Payments', to: '/admin/payments', icon: CreditCard },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-navy-950 text-slate-200 flex flex-col border-r border-navy-800 transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-navy-800">
          <Link to="/admin" onClick={onClose}>
            <Logo light />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-md cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 pt-5 pb-2">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Operations Console
          </p>
        </div>

        <nav className="flex-1 px-3 space-y-1" aria-label="Admin Navigation">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-colors ${
                    isActive
                      ? 'bg-ocean-600 text-white'
                      : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-navy-800 space-y-2">
          <Link
            to="/"
            className="flex items-center justify-center gap-2 w-full px-3 py-2 text-sm font-medium rounded-md bg-navy-800 text-slate-100 hover:bg-navy-900 border border-navy-800 hover:border-slate-600 transition-colors"
          >
            <Store className="w-4 h-4" />
            <span>Back to Storefront</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
