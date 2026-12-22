import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, CheckCircle2 } from 'lucide-react';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Please fill out your name, email, and message.');
      return;
    }
    setError('');
    setSubmitted(true);
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="border-b border-slate-200 pb-5 mb-8">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-navy-900">
          Contact Us
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Questions about custom cuts, delivery areas, or bulk restaurant orders? Reach our team below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-6 bg-slate-50 border border-slate-200 rounded-lg p-6">
          <h2 className="font-heading text-lg font-bold text-navy-900">
            Harbour Cold Storage Hub
          </h2>
          <ul className="space-y-4 text-sm text-slate-700">
            <li className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-ocean-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-navy-900">Address</p>
                <p className="text-slate-600">
                  Pier 4 Cold Storage Hub, Willingdon Island, Kochi, Kerala 682003
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-ocean-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-navy-900">Order Desk</p>
                <p className="text-slate-600">+91 484 266 8490</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-ocean-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-navy-900">Email</p>
                <p className="text-slate-600">orders@aquamart.in</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-ocean-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-navy-900">Dispatch Hours</p>
                <p className="text-slate-600">Monday – Sunday: 6:00 AM – 8:00 PM</p>
              </div>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          <h2 className="font-heading text-lg font-bold text-navy-900 mb-4">
            Send a Message
          </h2>

          {submitted && (
            <div className="mb-5 flex items-center gap-2.5 p-3.5 rounded-md bg-fresh-50 border border-fresh-100 text-sm text-fresh-700">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Thanks for reaching out. Our team will respond shortly.</span>
            </div>
          )}

          {error && (
            <p className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3.5 py-2.5">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-msg"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Inquiry Details
              </label>
              <textarea
                id="contact-msg"
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us about your order, delivery pin code, or bulk requirement..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-ocean-600"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-ocean-700 transition-colors cursor-pointer"
            >
              Send Inquiry
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
