import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';

const ITEMS_PER_PAGE = 8;

export default function Shop() {
  const { products, categories, catalogLoading, catalogError, fetchCatalog, user } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory = searchParams.get('category') || 'All';
  const searchTerm = searchParams.get('search') || '';
  const sortBy = searchParams.get('sort') || 'featured';
  const currentPage = Math.max(1, Number(searchParams.get('page')) || 1);
  const [inStockOnly, setInStockOnly] = useState(false);

  const activeCategories = useMemo(
    () => categories.filter((c) => c.status === 'Active'),
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const list = products.filter((product) => {
      if (product.status !== 'Active') return false;
      if (
        selectedCategory !== 'All' &&
        product.category.toLowerCase() !== selectedCategory.toLowerCase()
      ) {
        return false;
      }
      if (inStockOnly && product.stock <= 0) return false;
      if (query) {
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesCategory = product.category.toLowerCase().includes(query);
        const matchesCut = (product.cutType || '').toLowerCase().includes(query);
        if (!matchesName && !matchesCategory && !matchesCut) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return sorted;
  }, [products, selectedCategory, searchTerm, sortBy, inStockOnly]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const updateUrlFilters = (nextCategory, nextSearch, nextSort, nextPage = 1) => {
    const nextParams = {};
    if (nextCategory && nextCategory !== 'All') nextParams.category = nextCategory;
    if (nextSearch && nextSearch.trim()) nextParams.search = nextSearch.trim();
    if (nextSort && nextSort !== 'featured') nextParams.sort = nextSort;
    if (nextPage > 1) nextParams.page = String(nextPage);
    setSearchParams(nextParams, { replace: true });
  };

  const handleCategoryChange = (category) => {
    updateUrlFilters(category, searchTerm, sortBy, 1);
  };

  const handleSearchChange = (value) => {
    updateUrlFilters(selectedCategory, value, sortBy, 1);
  };

  const handleSortChange = (value) => {
    updateUrlFilters(selectedCategory, searchTerm, value, 1);
  };

  const handlePageChange = (page) => {
    updateUrlFilters(selectedCategory, searchTerm, sortBy, page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearAllFilters = () => {
    setInStockOnly(false);
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Page Header */}
      <div className="border-b border-slate-200 pb-5 mb-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-navy-900">
          {selectedCategory === 'All' ? 'All Fish & Seafood' : selectedCategory}
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Showing {filteredProducts.length}{' '}
          {filteredProducts.length === 1 ? 'product' : 'products'} — priced per kg
        </p>
      </div>

      {/* Controls Bar */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Search input */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search by fish name, cut, or category..."
              aria-label="Search products"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600"
            />
          </div>

          {/* Category select (compact on mobile/tablet) */}
          <div className="md:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              aria-label="Filter by category"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600"
            >
              <option value="All">All Categories</option>
              {activeCategories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Price Sort */}
          <div className="md:col-span-2">
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value)}
                aria-label="Sort products"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </div>
          </div>

          {/* In-stock toggle */}
          <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-3">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => {
                  setInStockOnly(e.target.checked);
                  updateUrlFilters(selectedCategory, searchTerm, sortBy, 1);
                }}
                className="h-4 w-4 rounded border-slate-300 text-ocean-600 focus:ring-ocean-600"
              />
              <span>In stock only</span>
            </label>
          </div>
        </div>

        {/* Category Quick Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Quick filter:
          </span>
          <button
            type="button"
            onClick={() => handleCategoryChange('All')}
            className={`px-3 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
              selectedCategory === 'All'
                ? 'bg-navy-900 text-white border-navy-900'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
            }`}
          >
            All
          </button>
          {activeCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.name)}
              className={`px-3 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                selectedCategory.toLowerCase() === cat.name.toLowerCase()
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              {cat.name}
            </button>
          ))}
          {(selectedCategory !== 'All' || searchTerm || inStockOnly || sortBy !== 'featured') && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 rounded-md ml-auto cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Product Grid or Loading/Error/Empty State */}
      {catalogLoading ? (
        <div className="border border-slate-200 rounded-lg bg-white p-12 text-center text-sm text-slate-600">
          Loading fresh seafood catalog...
        </div>
      ) : catalogError ? (
        <div className="border border-red-200 rounded-lg bg-red-50 p-10 text-center">
          <h2 className="font-heading text-lg font-semibold text-red-800">
            Could not load products
          </h2>
          <p className="text-sm text-red-700 mt-1">{catalogError}</p>
          <button
            type="button"
            onClick={() => fetchCatalog(user)}
            className="mt-4 px-4 py-2 text-sm font-medium rounded-md bg-navy-900 text-white hover:bg-ocean-700 cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : paginatedProducts.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {paginatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      ) : (
        <div className="border border-slate-200 rounded-lg bg-white p-12 text-center">
          <h2 className="font-heading text-lg font-semibold text-navy-900">
            No matching seafood found
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
            Try clearing your search keyword or switching to another catch category.
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="mt-5 px-4 py-2 text-sm font-medium rounded-md bg-navy-900 text-white hover:bg-ocean-700 cursor-pointer"
          >
            Show All Seafood
          </button>
        </div>
      )}
    </div>
  );
}
