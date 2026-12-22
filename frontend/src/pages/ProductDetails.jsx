import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Snowflake,
  ShieldCheck,
  MapPin,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';
import ProductCard from '../components/ProductCard';

function ProductDetailsView({ id }) {
  const navigate = useNavigate();
  const { products, catalogLoading, showNotification } = useStore();
  const { addToCart } = useCart();

  const product = products.find((p) => p.id === id);
  const [quantity, setQuantity] = useState(1);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCategory = products.filter(
      (p) =>
        p.id !== product.id &&
        p.status === 'Active' &&
        p.category === product.category
    );
    const others = products.filter(
      (p) =>
        p.id !== product.id &&
        p.status === 'Active' &&
        p.category !== product.category
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [products, product]);

  if (catalogLoading && !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center text-sm text-slate-600">
        Loading product details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold text-navy-900">
          Product Not Found
        </h1>
        <p className="text-sm text-slate-600 mt-2">
          The seafood item you requested is unavailable or has been removed from the catalog.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 text-sm font-medium rounded-md bg-navy-900 text-white hover:bg-ocean-700"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Shop</span>
        </Link>
      </div>
    );
  }

  const isAvailable = product.status === 'Active' && product.stock > 0;
  const stockLabel = !isAvailable
    ? 'Out of Stock'
    : product.stock <= 5
      ? 'Low Stock'
      : 'In Stock';

  const handleDecrease = () => setQuantity((q) => Math.max(1, q - 1));
  const handleIncrease = () =>
    setQuantity((q) => Math.min(product.stock || 1, q + 1));

  const handleAddToCart = () => {
    if (!isAvailable) return;
    const ok = addToCart(product, quantity);
    if (ok) {
      showNotification(`Added ${quantity} kg of ${product.name} to cart`);
    }
  };

  const handleBuyNow = () => {
    if (!isAvailable) return;
    addToCart(product, quantity);
    navigate('/cart');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-slate-500 mb-6">
        <Link to="/" className="hover:text-navy-900">
          Home
        </Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-navy-900">
          Shop
        </Link>
        <span>/</span>
        <Link
          to={`/shop?category=${encodeURIComponent(product.category)}`}
          className="hover:text-navy-900"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-navy-900 font-medium truncate">{product.name}</span>
      </nav>

      {/* Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Large Product Image */}
        <div className="lg:col-span-6 bg-slate-100 border border-slate-200 rounded-lg overflow-hidden aspect-[4/3]">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Product Info & Order Box */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-ocean-700">
                {product.category}
              </span>
              <StatusBadge label={stockLabel} />
            </div>

            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-navy-900">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-navy-900 tabular-nums">
                {formatPrice(product.price)}
              </span>
              <span className="text-sm text-slate-500">
                {product.unit || 'per kg'} (Cleaned &amp; Net Weight)
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed border-y border-slate-200 py-5">
            {product.description}
          </p>

          {/* Specifications */}
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-slate-50 border border-slate-200 rounded-md p-3">
              <dt className="text-xs text-slate-500">Preparation / Cut</dt>
              <dd className="font-medium text-navy-900 mt-0.5">
                {product.cutType || 'Freshly Cleaned'}
              </dd>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-md p-3">
              <dt className="text-xs text-slate-500">Availability</dt>
              <dd className="font-medium text-navy-900 mt-0.5 tabular-nums">
                {isAvailable ? `${product.stock} kg in stock` : 'Out of stock'}
              </dd>
            </div>
          </dl>

          {/* Quantity Selector + CTA */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <span className="block text-xs font-medium text-slate-600 mb-1.5">
                  Quantity (kg)
                </span>
                <div className="inline-flex items-center border border-slate-300 rounded-md bg-white">
                  <button
                    type="button"
                    onClick={handleDecrease}
                    disabled={!isAvailable || quantity <= 1}
                    aria-label="Decrease quantity"
                    className="p-2.5 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center text-sm font-semibold text-navy-900 tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={handleIncrease}
                    disabled={!isAvailable || quantity >= product.stock}
                    aria-label="Increase quantity"
                    className="p-2.5 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 min-w-[200px]">
                <span className="block text-xs font-medium text-slate-600 mb-1.5">
                  Estimated Subtotal
                </span>
                <p className="text-lg font-bold text-navy-900 tabular-nums">
                  {formatPrice(product.price * quantity)}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!isAvailable}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-ocean-700 disabled:bg-slate-200 disabled:text-slate-500 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{isAvailable ? 'Add to Cart' : 'Currently Out of Stock'}</span>
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!isAvailable}
                className="px-6 py-3 text-sm font-semibold rounded-md border border-ocean-600 text-ocean-700 hover:bg-ocean-50 disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                View Cart &amp; Checkout
              </button>
            </div>
          </div>

          {/* Dispatch Assurances */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-200 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <Snowflake className="w-4 h-4 text-ocean-600 shrink-0" />
              <span>Packed at 0–4°C</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-fresh-700 shrink-0" />
              <span>Zero-chemical catch</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-ocean-600 shrink-0" />
              <span>{product.origin || 'Coastal Harvest'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-navy-900">
              Related Seafood Picks
            </h2>
            <Link
              to="/shop"
              className="text-sm font-semibold text-ocean-700 hover:text-navy-900"
            >
              Browse all
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ProductDetails() {
  const { id } = useParams();
  return <ProductDetailsView key={id} id={id} />;
}
