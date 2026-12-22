import { Outlet } from 'react-router-dom';
import { CheckCircle2, Info } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Navbar from './Navbar';
import Footer from './Footer';

export default function CustomerLayout() {
  const { notification } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />

      {notification && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-md shadow-lg border bg-navy-900 text-white border-navy-800 text-sm max-w-sm"
        >
          {notification.type === 'info' ? (
            <Info className="w-4 h-4 text-sky-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-fresh-600 shrink-0" />
          )}
          <span>{notification.message}</span>
        </div>
      )}
    </div>
  );
}
