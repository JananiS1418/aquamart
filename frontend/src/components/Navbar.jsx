import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  X,
  LogOut,
  Package,
  LayoutDashboard,
  ChevronDown,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import Logo from './Logo';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Categories', to: '/categories' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);
  const { itemCount } = useCart();
  const { user, logout } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/shop?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/shop');
    }
    setMobileOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'text-ocean-600'
        : 'text-slate-700 hover:text-navy-900'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      {/* Top utility strip */}
      <div className="bg-navy-900 text-slate-200 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <p className="truncate">
            Chilled 0–4°C harbour-to-kitchen dispatch • Free delivery above ₹1,500
          </p>
          <div className="hidden sm:flex items-center gap-4 shrink-0">
            {user && (
              <Link
                to="/my-orders"
                className="hover:text-white transition-colors"
              >
                My Orders
              </Link>
            )}
            {user?.role === 'Admin' && (
              <>
                <span className="text-slate-600">|</span>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1 text-sky-300 hover:text-white transition-colors font-medium"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Admin Panel</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Link to="/" aria-label="AquaMart Home">
              <Logo />
            </Link>

            <nav className="hidden lg:flex items-center gap-6" aria-label="Primary">
              {NAV_LINKS.map((link) => (
                <NavLink key={link.to} to={link.to} className={navLinkClass}>
                  {link.label}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Search bar (Desktop & Tablet) */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-sm items-center relative"
            role="search"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search salmon, prawns, pomfret..."
              aria-label="Search seafood products"
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:bg-white focus:border-ocean-600 transition-colors"
            />
          </form>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <div className="hidden sm:block relative" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setAccountOpen((prev) => !prev)}
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                  className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-800 hover:text-navy-900 rounded-md hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                >
                  <span className="w-6 h-6 rounded-full bg-navy-900 text-white text-xs font-semibold flex items-center justify-center uppercase">
                    {user.name?.charAt(0) || 'U'}
                  </span>
                  <span className="max-w-[110px] truncate">{user.name}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                </button>

                {accountOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-60 bg-white border border-slate-200 rounded-md shadow-lg py-2 z-50"
                  >
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-sm font-semibold text-navy-900 truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {user.email}
                      </p>
                    </div>

                    <div className="py-1">
                      <Link
                        to="/my-orders"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <Package className="w-4 h-4 text-ocean-600" />
                        <span>My Orders</span>
                      </Link>
                      {user.role === 'Admin' && (
                        <Link
                          to="/admin"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-ocean-700 font-medium hover:bg-slate-50"
                        >
                          <LayoutDashboard className="w-4 h-4" />
                          <span>Admin Dashboard</span>
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 text-left cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5 text-sm">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium text-slate-700 hover:text-navy-900 rounded-md hover:bg-slate-100 transition-colors"
                >
                  <User className="w-4 h-4 text-slate-500" />
                  <span>Login</span>
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1.5 font-medium text-ocean-700 bg-ocean-50 hover:bg-ocean-100 rounded-md transition-colors"
                >
                  Register
                </Link>
              </div>
            )}

            <Link
              to="/cart"
              aria-label={`Shopping cart with ${itemCount} items`}
              className="relative inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-semibold bg-ocean-600 text-white rounded-full tabular-nums">
                {itemCount}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-md cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4">
          <form onSubmit={handleSearch} className="relative" role="search">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search seafood products..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-ocean-600"
            />
          </form>

          <nav className="flex flex-col space-y-1" aria-label="Mobile Primary">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2 text-sm font-medium rounded-md ${
                    isActive
                      ? 'bg-ocean-50 text-ocean-700'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            {user && (
              <NavLink
                to="/my-orders"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2 text-sm font-medium rounded-md ${
                    isActive
                      ? 'bg-ocean-50 text-ocean-700'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                My Orders
              </NavLink>
            )}
            {user?.role === 'Admin' && (
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 text-sm font-medium text-ocean-700 bg-ocean-50 rounded-md"
              >
                Admin Dashboard
              </NavLink>
            )}
          </nav>

          <div className="pt-3 border-t border-slate-200 flex items-center gap-2">
            {user ? (
              <div className="flex items-center justify-between w-full gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-navy-900 truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="text-sm font-medium text-red-600 hover:underline shrink-0 cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 text-sm font-medium border border-slate-300 rounded-md text-slate-700"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 text-sm font-medium bg-navy-900 text-white rounded-md"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
