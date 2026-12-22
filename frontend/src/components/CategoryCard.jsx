import { Link } from 'react-router-dom';

export default function CategoryCard({ category, productCount = 0 }) {
  return (
    <Link
      to={`/shop?category=${encodeURIComponent(category.name)}`}
      className="group block bg-white border border-slate-200 hover:border-navy-900 transition-colors rounded overflow-hidden"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <img
          src={category.image}
          alt={category.name}
          loading="lazy"
          className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
        />
      </div>
      <div className="px-4 py-3.5 flex items-baseline justify-between gap-2 border-t border-slate-100">
        <h3 className="font-heading text-sm sm:text-base font-semibold text-navy-900 group-hover:text-ocean-600 transition-colors truncate">
          {category.name}
        </h3>
        <span className="text-xs text-slate-500 shrink-0 tabular-nums">
          {productCount} {productCount === 1 ? 'item' : 'items'}
        </span>
      </div>
    </Link>
  );
}
