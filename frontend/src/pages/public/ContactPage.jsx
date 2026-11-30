import React, { useState } from 'react';
import { Mail, Phone, MapPin, CheckCircle2 } from 'lucide-react';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', company: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-tg-teal">Contact Operations</p>
            <h1 className="text-2xl font-semibold text-tg-navy-dark mt-1">Speak with the TradeGuard team</h1>
            <p className="text-xs text-tg-slate mt-2 leading-relaxed">
              Questions regarding shipment compliance workflows, customs documentation intake, or enterprise onboarding.
            </p>
          </div>

          <div className="bg-white border border-tg-border rounded-lg p-5 space-y-3 text-xs text-slate-700">
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-tg-navy" />
              <span>operations@tradeguard.demo</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-tg-navy" />
              <span>+1 (312) 555-0100</span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-tg-navy" />
              <span>200 W Madison St, Suite 1400, Chicago, IL</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-tg-border rounded-lg p-6">
          {submitted ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-tg-teal mx-auto" />
              <h2 className="text-base font-semibold text-slate-900">Inquiry Recorded</h2>
              <p className="text-xs text-tg-slate max-w-md mx-auto">
                Thank you, {form.name}. Your prototype contact message has been logged for demonstration review.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setForm({ name: '', email: '', company: '', message: '' });
                }}
                className="px-4 py-2 rounded-md border border-tg-border text-xs font-medium text-slate-700 hover:bg-tg-bg"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-base font-semibold text-slate-900">Send a Message</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-tg-border rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Work Email *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-tg-border rounded-md"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Company / Organization</label>
                <input
                  type="text"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-tg-border rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Message *</label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-tg-border rounded-md"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-md bg-tg-navy hover:bg-tg-navy-dark text-white text-xs font-medium"
              >
                Submit Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
