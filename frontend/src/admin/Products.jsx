import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search, X, Upload } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';

const PRESET_IMAGES = [
  { label: 'Salmon Fillet', url: '/images/salmon-fillet.jpg' },
  { label: 'Salmon Steaks', url: '/images/salmon-steaks.jpg' },
  { label: 'Tiger Prawns', url: '/images/tiger-prawns.jpg' },
  { label: 'Silver Pomfret', url: '/images/pomfret.jpg' },
  { label: 'Red Snapper', url: '/images/red-snapper.jpg' },
  { label: 'Mud Crab', url: '/images/mud-crab.jpg' },
  { label: 'Squid Catch', url: '/images/squid-rings.jpg' },
  { label: 'Octopus Cut', url: '/images/tuna-steaks.jpg' },
  { label: 'Black Mussels', url: '/images/mussels.jpg' },
  { label: 'Sea Bass', url: '/images/sea-bass.jpg' },
  { label: 'Rock Oysters', url: '/images/oysters.jpg' },
  { label: 'Lobster Tail', url: '/images/lobster.jpg' },
];

const EMPTY_FORM = {
  name: '',
  category: '',
  price: '',
  unit: 'per kg',
  stock: '',
  status: 'Active',
  image: '/images/pomfret.jpg',
  cutType: '',
  origin: '',
  description: '',
  featured: false,
  bestSeller: false,
};

export default function Products() {
  const { products, categories, addProduct, updateProduct, deleteProduct } =
    useStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    ...EMPTY_FORM,
    category: categories[0]?.name || 'Sea Fish',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const { showNotification } = useStore();

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      if (filterCategory !== 'All' && p.category !== filterCategory) {
        return false;
      }
      if (q && !p.name.toLowerCase().includes(q) && !p.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [products, searchTerm, filterCategory]);

  const openAddForm = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      category: categories[0]?.name || 'Sea Fish',
    });
    setErrors({});
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      unit: product.unit || 'per kg',
      stock: String(product.stock),
      status: product.status || 'Active',
      image: product.image,
      cutType: product.cutType || '',
      origin: product.origin || '',
      description: product.description || '',
      featured: Boolean(product.featured),
      bestSeller: Boolean(product.bestSeller),
    });
    setErrors({});
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setErrors({});
  };

  const handleImageFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, image: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Product name is required.';
    if (!form.category.trim()) next.category = 'Category is required.';
    const priceNum = Number(form.price);
    if (form.price === '' || Number.isNaN(priceNum) || priceNum < 0) {
      next.price = 'Price must be a non-negative number.';
    }
    const stockNum = Number(form.stock);
    if (form.stock === '' || Number.isNaN(stockNum) || stockNum < 0) {
      next.stock = 'Stock must be 0 or greater.';
    }
    if (!form.unit.trim()) next.unit = 'Unit is required (e.g., per kg).';
    if (!form.image.trim()) next.image = 'Product image URL or file is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      unit: form.unit.trim(),
      stock: Number(form.stock),
      status: form.status,
      image: form.image.trim(),
      cutType: form.cutType.trim() || 'Freshly Cleaned',
      origin: form.origin.trim() || 'Coastal Catch',
      description:
        form.description.trim() ||
        'Freshly sourced coastal seafood cleaned and packed chilled.',
      featured: form.featured,
      bestSeller: form.bestSeller,
    };

    setSubmitting(true);
    try {
      if (editingId) {
        await updateProduct(editingId, payload);
      } else {
        await addProduct(payload);
      }
      closeForm();
    } catch (err) {
      setApiError(err.message || 'Failed to save product.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}" from the catalog?`)) return;
    try {
      await deleteProduct(product.id);
    } catch (err) {
      showNotification(err.message || 'Could not delete product', 'info');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-navy-900">
            Product Management
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Add, edit, or manage pricing, stock, and availability for seafood items.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-ocean-700 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Add / Edit Form Panel */}
      {showForm && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-5">
            <h3 className="font-heading text-lg font-bold text-navy-900">
              {editingId ? 'Edit Seafood Product' : 'Add New Seafood Product'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Close product form"
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {apiError && (
              <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                {apiError}
              </p>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Silver Pomfret (Whole Cleaned)"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600"
                />
                {errors.name && (
                  <p className="text-xs text-red-600 mt-1">{errors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600 bg-white"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="text-xs text-red-600 mt-1">{errors.category}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Price (₹) *
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="950"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600"
                />
                {errors.price && (
                  <p className="text-xs text-red-600 mt-1">{errors.price}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Unit *
                </label>
                <input
                  type="text"
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  placeholder="per kg"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600"
                />
                {errors.unit && (
                  <p className="text-xs text-red-600 mt-1">{errors.unit}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Stock Quantity *
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  placeholder="15"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600"
                />
                {errors.stock && (
                  <p className="text-xs text-red-600 mt-1">{errors.stock}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600 bg-white"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Cut / Preparation
                </label>
                <input
                  type="text"
                  value={form.cutType}
                  onChange={(e) => setForm({ ...form, cutType: e.target.value })}
                  placeholder="e.g., Boneless Fillet"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Origin / Harbour
                </label>
                <input
                  type="text"
                  value={form.origin}
                  onChange={(e) => setForm({ ...form, origin: e.target.value })}
                  placeholder="e.g., Kochi Harbour"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600"
                />
              </div>
            </div>

            {/* Image URL / Preset / Upload */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-6">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Product Image URL *
                </label>
                <input
                  type="text"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="/images/pomfret.jpg or https://..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600"
                />
                {errors.image && (
                  <p className="text-xs text-red-600 mt-1">{errors.image}</p>
                )}
              </div>

              <div className="md:col-span-4">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Or Choose Local Photo
                </label>
                <select
                  value={
                    PRESET_IMAGES.some((p) => p.url === form.image)
                      ? form.image
                      : ''
                  }
                  onChange={(e) => {
                    if (e.target.value) setForm({ ...form, image: e.target.value });
                  }}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600 bg-white"
                >
                  <option value="">Select sample seafood image...</option>
                  {PRESET_IMAGES.map((img) => (
                    <option key={img.url} value={img.url}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFile}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe freshness, texture, and ideal cooking methods..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-ocean-600"
                />
                <span>Featured on Home</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.bestSeller}
                  onChange={(e) =>
                    setForm({ ...form, bestSeller: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-ocean-600"
                />
                <span>Best Seller / Fresh Catch</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={closeForm}
                className="px-4 py-2 text-sm font-medium rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-ocean-700 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          aria-label="Filter products by category"
          className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600"
        >
          <option value="All">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Product Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No products match your filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Unit</th>
                  <th className="py-3 px-4">Stock</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-[200px]">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-11 h-11 rounded-md object-cover bg-slate-100 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-navy-900 truncate">
                            {product.name}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {product.cutType}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                      {product.category}
                    </td>
                    <td className="py-3 px-4 font-semibold text-navy-900 tabular-nums whitespace-nowrap">
                      {formatPrice(product.price)}
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      {product.unit || 'per kg'}
                    </td>
                    <td className="py-3 px-4 tabular-nums whitespace-nowrap">
                      <span
                        className={`font-medium ${
                          product.stock === 0
                            ? 'text-red-600'
                            : product.stock <= 5
                              ? 'text-amber-700'
                              : 'text-slate-800'
                        }`}
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge label={product.status} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditForm(product)}
                          aria-label={`Edit ${product.name}`}
                          className="p-1.5 text-slate-600 hover:text-ocean-700 hover:bg-ocean-50 rounded-md transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          aria-label={`Delete ${product.name}`}
                          className="p-1.5 text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
