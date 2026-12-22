import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/formatters';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { showNotification } = useStore();

  const isAvailable = product.status === 'Active' && product.stock > 0;

  const handleAdd = () => {
    if (!isAvailable) return;
    const added = addToCart(product, 1);
    if (added) {
      showNotification(`Added 1 kg of ${product.name} to cart`);
    }
  };

  return (
    <article className="group flex flex-col bg-white border border-slate-200 rounded overflow-hidden hover:border-slate-300 transition-colors">
      <Link
        to={`/product/${product.id}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 block"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
        />
        {!isAvailable && (
          <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center">
            <span className="px-2.5 py-1 bg-white text-slate-900 text-xs font-semibold rounded">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-col flex-1 p-4">
        <div className="flex items-center justify-between gap-2 text-xs mb-1">
          <span className="text-slate-500 truncate">{product.category}</span>
          {isAvailable ? (
            <span
              className={`font-medium shrink-0 ${
                product.stock <= 5 ? 'text-amber-700' : 'text-fresh-700'
              }`}
            >
              {product.stock <= 5 ? `Only ${product.stock} kg left` : 'In Stock'}
            </span>
          ) : (
            <span className="font-medium text-red-600 shrink-0">Unavailable</span>
          )}
        </div>

        <Link
          to={`/product/${product.id}`}
          className="font-heading text-base font-semibold text-navy-900 hover:text-ocean-600 transition-colors line-clamp-2 leading-snug"
        >
          {product.name}
        </Link>

        {product.cutType && (
          <p className="text-xs text-slate-500 mt-1 truncate">{product.cutType}</p>
        )}

        <div className="mt-auto pt-4">
          <div className="flex items-baseline justify-between gap-2 mb-3">
            <div>
              <span className="text-lg font-bold text-navy-900 tabular-nums">
                {formatPrice(product.price)}
              </span>
              <span className="text-xs text-slate-500 ml-1">
                / {product.unit || 'per kg'}
              </span>
            </div>
            <Link
              to={`/product/${product.id}`}
              className="text-xs font-medium text-ocean-700 hover:underline shrink-0"
            >
              View Details
            </Link>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!isAvailable}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium rounded bg-navy-900 text-white hover:bg-ocean-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{isAvailable ? 'Add to Cart' : 'Out of Stock'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
