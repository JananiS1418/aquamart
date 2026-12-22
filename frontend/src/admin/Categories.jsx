import { useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import StatusBadge from '../components/StatusBadge';

const CATEGORY_IMAGES = [
  { label: 'Sea Fish (Pomfret)', url: '/images/pomfret.jpg' },
  { label: 'Prawns & Shrimp', url: '/images/tiger-prawns.jpg' },
  { label: 'Crabs & Lobsters', url: '/images/mud-crab.jpg' },
  { label: 'Fillets & Steaks', url: '/images/salmon-fillet.jpg' },
  { label: 'Squid & Shellfish', url: '/images/mussels.jpg' },
  { label: 'Freshwater / Sea Bass', url: '/images/sea-bass.jpg' },
];

export default function Categories() {
  const {
    categories,
    products,
    addCategory,
    updateCategory,
    deleteCategory,
    showNotification,
  } = useStore();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    image: '/images/pomfret.jpg',
    status: 'Active',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      name: '',
      description: '',
      image: '/images/pomfret.jpg',
      status: 'Active',
    });
    setError('');
    setShowForm(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      description: cat.description || '',
      image: cat.image || '/images/pomfret.jpg',
      status: cat.status || 'Active',
    });
    setError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Category name is required.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      description:
        form.description.trim() ||
        'Fresh coastal catch grouped for quick kitchen selection.',
      image: form.image.trim() || '/images/pomfret.jpg',
      status: form.status,
    };

    setSubmitting(true);
    setError('');
    try {
      if (editingId) {
        await updateCategory(editingId, payload);
      } else {
        await addCategory(payload);
      }
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      setError(err.message || 'Could not save category.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (cat) => {
    const linkedCount = products.filter((p) => p.category === cat.name).length;
    const message =
      linkedCount > 0
        ? `Delete "${cat.name}"? ${linkedCount} product(s) currently reference this category.`
        : `Delete category "${cat.name}"?`;

    if (!window.confirm(message)) return;
    try {
      await deleteCategory(cat.id);
    } catch (err) {
      showNotification(err.message || 'Could not delete category', 'info');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-navy-900">
            Category Management
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Organize seafood varieties into clear storefront categories.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-ocean-700 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      {showForm && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-5">
            <h3 className="font-heading text-lg font-bold text-navy-900">
              {editingId ? 'Edit Category' : 'Add Category'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <p className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Dried & Smoked Fish"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Image URL / Sample
                </label>
                <select
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600 bg-white"
                >
                  {CATEGORY_IMAGES.map((img) => (
                    <option key={img.url} value={img.url}>
                      {img.label}
                    </option>
                  ))}
                </select>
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
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Short description shown on the Categories page..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-sm font-medium rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-ocean-700 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Saving...' : editingId ? 'Save Category' : 'Add Category'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {categories.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No categories created yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Products</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {categories.map((cat) => {
                  const count = products.filter(
                    (p) => p.category === cat.name
                  ).length;

                  return (
                    <tr key={cat.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[180px]">
                          <img
                            src={cat.image}
                            alt={cat.name}
                            className="w-11 h-11 rounded-md object-cover bg-slate-100 shrink-0"
                          />
                          <span className="font-semibold text-navy-900">
                            {cat.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600 max-w-md">
                        <p className="line-clamp-2">{cat.description}</p>
                      </td>
                      <td className="py-3 px-4 font-medium text-navy-900 tabular-nums whitespace-nowrap">
                        {count} items
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <StatusBadge label={cat.status} />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(cat)}
                            aria-label={`Edit ${cat.name}`}
                            className="p-1.5 text-slate-600 hover:text-ocean-700 hover:bg-ocean-50 rounded-md cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(cat)}
                            aria-label={`Delete ${cat.name}`}
                            className="p-1.5 text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-md cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
