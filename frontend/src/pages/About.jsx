import { Link } from 'react-router-dom';
import { Anchor, Snowflake, Scissors, ShieldCheck, ArrowRight } from 'lucide-react';

export default function About() {
  return (
    <div>
      <section className="bg-navy-900 text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold max-w-2xl">
            About AquaMart
          </h1>
          <p className="mt-3 text-base text-slate-300 max-w-2xl leading-relaxed">
            AquaMart partners directly with coastal fishermen and cold-chain hubs so households and kitchens receive clean, chemical-free seafood within hours of landing.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
          <img
            src="/images/hero-seafood.jpg"
            alt="Coastal seafood market display"
            className="w-full h-80 object-cover"
          />
        </div>
        <div className="lg:col-span-6 space-y-4">
          <h2 className="font-heading text-2xl font-bold text-navy-900">
            How Our Cold Chain Works
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Traditional seafood passes through multiple middlemen before reaching retail counters. At AquaMart, every batch is graded at our Willingdon Island hub at dawn, tested for zero chemical preservatives, trimmed to your requested cut, and vacuum-sealed over crushed ice.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
            {[
              { icon: Anchor, label: 'Direct Coastal Procurement' },
              { icon: Snowflake, label: 'Strict 0–4°C Temperature Log' },
              { icon: Scissors, label: 'Custom Fishmonger Cuts' },
              { icon: ShieldCheck, label: 'Food-Safe Vacuum Sealing' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-2.5 p-3 border border-slate-200 rounded-md bg-slate-50"
                >
                  <Icon className="w-4 h-4 text-ocean-700 shrink-0" />
                  <span className="text-sm font-medium text-navy-900">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="pt-4">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-ocean-700"
            >
              <span>Explore Today’s Catch</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
