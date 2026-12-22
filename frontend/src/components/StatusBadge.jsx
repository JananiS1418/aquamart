const STYLE_MAP = {
  // Stock & product status
  'In Stock': 'bg-fresh-50 text-fresh-700 border-fresh-100',
  'Low Stock': 'bg-amber-50 text-amber-800 border-amber-200',
  'Out of Stock': 'bg-red-50 text-red-700 border-red-200',
  Active: 'bg-fresh-50 text-fresh-700 border-fresh-100',
  Inactive: 'bg-slate-100 text-slate-600 border-slate-200',

  // Order & payment statuses
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-ocean-50 text-ocean-700 border-ocean-100',
  Processing: 'bg-sky-50 text-sky-800 border-sky-200',
  Shipped: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Delivered: 'bg-fresh-50 text-fresh-700 border-fresh-100',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
  Paid: 'bg-fresh-50 text-fresh-700 border-fresh-100',
  Failed: 'bg-red-50 text-red-700 border-red-200',
  Refunded: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function StatusBadge({ label, className = '' }) {
  const tone =
    STYLE_MAP[label] || 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium border rounded-md whitespace-nowrap ${tone} ${className}`}
    >
      {label}
    </span>
  );
}
