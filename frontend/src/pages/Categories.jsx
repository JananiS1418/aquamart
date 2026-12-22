import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Categories() {
  const { categories, products } = useStore();

  const activeCategories = categories.filter((c) => c.status === 'Active');
  const activeProducts = products.filter((p) => p.status === 'Active');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="border-b border-slate-200 pb-5 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-navy-900">
            Seafood Categories
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Browse our daily coastal varieties organized by species and cut style.
          </p>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-ocean-700 hover:text-navy-900"
        >
          <span>View all products</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activeCategories.map((category) => {
          const count = activeProducts.filter(
            (p) => p.category === category.name
          ).length;

          return (
            <Link
              key={category.id}
              to={`/shop?category=${encodeURIComponent(category.name)}`}
              className="group flex flex-col bg-white border border-slate-200 rounded-lg overflow-hidden hover:border-ocean-600 transition-colors"
            >
              <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                <img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-heading text-lg font-bold text-navy-900 group-hover:text-ocean-600 transition-colors">
                      {category.name}
                    </h2>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-ocean-50 text-ocean-700">
                      {count} items
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {category.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center text-sm font-semibold text-ocean-700 group-hover:text-navy-900">
                  <span>Browse {category.name}</span>
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
