import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Logo from '../components/Logo';

export default function Register() {
  const { register } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = 'Full name must be at least 2 characters.';
    }
    if (!form.email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.password) {
      next.password = 'Please create a password.';
    } else if (form.password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate('/shop', { replace: true });
    } catch (err) {
      setApiError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white">
      <div className="hidden lg:flex lg:col-span-5 bg-navy-900 text-white flex-col justify-between p-10">
        <div>
          <Link to="/">
            <Logo light />
          </Link>
        </div>

        <div className="my-auto py-8">
          <div className="rounded overflow-hidden border border-navy-800 mb-6 aspect-[16/10]">
            <img
              src="/images/hero-seafood.jpg"
              alt="Fresh whole fish display at AquaMart"
              className="w-full h-full object-cover"
            />
          </div>
          <h2 className="font-heading text-2xl font-bold leading-snug">
            Create your AquaMart customer account.
          </h2>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">
            Checkout faster with saved addresses, inspect order status in real time, and review past catch orders.
          </p>
        </div>

        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} AquaMart Seafoods
        </p>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between">
          <Link to="/" className="lg:hidden">
            <Logo />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900 ml-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to store</span>
          </Link>
        </div>

        <div className="w-full max-w-sm mx-auto my-auto py-8">
          <h1 className="font-heading text-2xl font-bold text-navy-900">
            Create account
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Fill in your details below to register with AquaMart.
          </p>

          {apiError && (
            <div
              role="alert"
              className="mt-4 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded"
            >
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="reg-name"
                className="block text-sm font-medium text-slate-800 mb-1"
              >
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                value={form.name}
                onChange={handleChange('name')}
                placeholder="Enter your full name"
                className={`w-full px-3.5 py-2.5 text-sm border rounded focus:outline-none ${
                  errors.name
                    ? 'border-red-500'
                    : 'border-slate-300 focus:border-ocean-600'
                }`}
              />
              {errors.name && (
                <p className="text-xs text-red-600 mt-1">{errors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-sm font-medium text-slate-800 mb-1"
              >
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                value={form.email}
                onChange={handleChange('email')}
                placeholder="Enter your email"
                className={`w-full px-3.5 py-2.5 text-sm border rounded focus:outline-none ${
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
                htmlFor="reg-password"
                className="block text-sm font-medium text-slate-800 mb-1"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange('password')}
                  placeholder="At least 6 characters"
                  className={`w-full pl-3.5 pr-10 py-2.5 text-sm border rounded focus:outline-none ${
                    errors.password
                      ? 'border-red-500'
                      : 'border-slate-300 focus:border-ocean-600'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-600 mt-1">{errors.password}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-confirm"
                className="block text-sm font-medium text-slate-800 mb-1"
              >
                Confirm Password
              </label>
              <input
                id="reg-confirm"
                type={showPassword ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={handleChange('confirmPassword')}
                placeholder="Re-enter your password"
                className={`w-full px-3.5 py-2.5 text-sm border rounded focus:outline-none ${
                  errors.confirmPassword
                    ? 'border-red-500'
                    : 'border-slate-300 focus:border-ocean-600'
                }`}
              />
              {errors.confirmPassword && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 text-sm font-semibold rounded bg-navy-900 text-white hover:bg-ocean-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Creating account...' : 'Register'}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-ocean-700 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>

        <div className="text-xs text-slate-400 text-center lg:text-left">
          Need help? Contact orders@aquamart.in
        </div>
      </div>
    </div>
  );
}
