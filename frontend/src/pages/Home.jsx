import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Snowflake,
  Anchor,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/formatters';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';

const WHY_CHOOSE_ITEMS = [
  {
    icon: Anchor,
    title: 'Direct Harbour Sourcing',
    description: 'Purchased fresh from daily coastal boat landings.',
  },
  {
    icon: Snowflake,
    title: 'Chilled 0–4°C Transport',
    description: 'Packed in insulated liners with food-grade gel ice.',
  },
  {
    icon: Scissors,
    title: 'Cleaned & Cut to Order',
    description: 'Scaled, gutted, filleted, or sliced before dispatch.',
  },
  {
    icon: ShieldCheck,
    title: 'Zero Added Chemicals',
    description: 'Tested daily for natural freshness with no preservatives.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'The silver pomfret arrived properly scaled, gutted, and still ice-cold at 8:30 AM. Clean packaging and zero odour.',
    author: 'Nandini Rao',
    location: 'Bengaluru',
    item: 'Silver Pomfret',
  },
  {
    quote:
      'The tiger prawns are genuinely fresh and deveined cleanly without losing weight in excess ice water.',
    author: 'Karthik Subramanian',
    location: 'Chennai',
    item: 'Jumbo Tiger Prawns',
  },
  {
    quote:
      'We order Atlantic salmon fillets and squid rings every weekend. Even cuts every time, ready straight for the pan.',
    author: 'Farhan Merchant',
    location: 'Mumbai',
    item: 'Atlantic Salmon Fillet',
  },
];

export default function Home() {
  const { products, categories, showNotification } = useStore();
  const { addToCart } = useCart();

  const activeProducts = products.filter((p) => p.status === 'Active');
  const activeCategories = categories.filter((c) => c.status === 'Active');

  const featuredProducts = activeProducts
    .filter((p) => p.featured)
    .slice(0, 4);

  const bestSellers = activeProducts
    .filter((p) => p.bestSeller)
    .slice(0, 6);

  const getCategoryCount = (catName) =>
    activeProducts.filter((p) => p.category === catName).length;

  const handleQuickAdd = (product) => {
    if (product.stock <= 0) return;
    if (addToCart(product, 1)) {
      showNotification(`Added 1 kg of ${product.name} to cart`);
    }
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-ocean-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-navy-900 leading-tight">
                Fresh Fish &amp; Coastal Seafood, Cleaned &amp; Delivered Cold.
              </h1>
              <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Order wild-caught sea fish, jumbo prawns, coastal crabs, and boneless fillets sourced from morning boat landings and packed over ice.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded bg-navy-900 text-white hover:bg-ocean-700 transition-colors"
                >
                  <span>Shop Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/categories"
                  className="inline-flex items-center px-6 py-3 text-sm font-semibold rounded border border-slate-300 bg-white text-navy-900 hover:bg-slate-50 transition-colors"
                >
                  Browse Categories
                </Link>
              </div>
              <p className="mt-5 text-xs sm:text-sm text-slate-500">
                Free chilled delivery on orders above ₹1,500 • Same-day dispatch before 11:00 AM
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded overflow-hidden border border-slate-200 bg-white aspect-[16/10]">
                <img
                  src="/images/promo-catch.jpg"
                  alt="Fresh whole coastal fish packed on crushed ice"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seafood Categories — 6-col compact strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="flex items-baseline justify-between gap-4 mb-6">
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-navy-900">
            Shop by Category
          </h2>
          <Link
            to="/categories"
            className="text-sm font-semibold text-ocean-700 hover:underline shrink-0"
          >
            View all
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {activeCategories.slice(0, 6).map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              productCount={getCategoryCount(category.name)}
            />
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 border-t border-slate-200">
        <div className="flex items-baseline justify-between gap-4 mb-6">
          <div>
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-navy-900">
              Featured Seafood
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Popular cuts weighed net after cleaning.
            </p>
          </div>
          <Link
            to="/shop"
            className="text-sm font-semibold text-ocean-700 hover:underline shrink-0"
          >
            Shop all products
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Promotional Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-navy-900 text-white rounded overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold leading-snug">
              Morning Boat Catch — Packed Fresh to Order
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Order before 11:00 AM for same-day chilled delivery. Get free insulated box shipping on every order above ₹1,500.
            </p>
            <div className="mt-6">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded bg-white text-navy-900 hover:bg-ocean-50 transition-colors"
              >
                <span>Order Today’s Catch</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 h-56 lg:h-auto bg-navy-950">
            <img
              src="/images/hero-seafood.jpg"
              alt="Fresh coastal catch at fish market"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Fresh Catch / Best Sellers — clean compact horizontal rows */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="flex items-baseline justify-between gap-4 mb-6">
          <div>
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-navy-900">
              Fresh Catch &amp; Best Sellers
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Fast-moving daily varieties ordered by regular households.
            </p>
          </div>
          <Link
            to="/shop"
            className="text-sm font-semibold text-ocean-700 hover:underline shrink-0"
          >
            Browse full catalog
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {bestSellers.map((item) => {
            const available = item.stock > 0;
            return (
              <div
                key={item.id}
                className="flex items-center gap-4 bg-white border border-slate-200 rounded p-3.5 hover:border-slate-300 transition-colors"
              >
                <Link
                  to={`/product/${item.id}`}
                  className="w-24 h-24 shrink-0 rounded overflow-hidden bg-slate-100 block"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-500 truncate">
                    {item.origin || item.category}
                  </p>
                  <Link
                    to={`/product/${item.id}`}
                    className="font-heading text-sm sm:text-base font-semibold text-navy-900 hover:text-ocean-600 block truncate mt-0.5"
                  >
                    {item.name}
                  </Link>
                  <p className="text-sm font-bold text-navy-900 mt-1 tabular-nums">
                    {formatPrice(item.price)}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      / {item.unit || 'per kg'}
                    </span>
                  </p>

                  <div className="mt-2.5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(item)}
                      disabled={!available}
                      className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded bg-ocean-600 text-white hover:bg-ocean-700 disabled:bg-slate-200 disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>{available ? 'Add to Cart' : 'Sold Out'}</span>
                    </button>
                    <Link
                      to={`/product/${item.id}`}
                      className="text-xs font-medium text-slate-600 hover:text-navy-900 hover:underline"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why Choose Us — clean horizontal feature strip */}
      <section className="bg-slate-50 border-y border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-navy-900 mb-8">
            Why Choose AquaMart
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded bg-white border border-slate-200 text-ocean-700 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-heading text-sm font-semibold text-navy-900">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-navy-900 mb-6">
          Customer Reviews
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.author}
              className="bg-white border border-slate-200 rounded p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-0.5 text-amber-500 mb-3" aria-label="5 out of 5 stars">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <Star key={idx} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  “{t.quote}”
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 text-xs">
                <p className="font-semibold text-navy-900">{t.author}</p>
                <p className="text-slate-500">
                  {t.location} • {t.item}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
