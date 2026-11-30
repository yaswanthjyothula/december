import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import PageHeader from '../../components/common/PageHeader';

export default function CustomerProfilePage() {
  const { user } = useAuth();
  const { updateUserProfile } = useAppData();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    company: user?.company || '',
    address: user?.address || '',
  });
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    updateUserProfile(user.id, form);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        title="Profile & Settings"
        description="Update your contact details and company shipping information."
      />

      {saved && (
        <div className="p-3 bg-tg-teal-light border border-tg-teal/30 rounded-md text-xs text-tg-teal-dark flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Customer profile updated.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-tg-border rounded-lg p-6 space-y-4 text-xs">
        <div>
          <label className="block font-medium text-slate-700 mb-1">Full Name *</label>
          <input required type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
        </div>
        <div>
          <label className="block font-medium text-slate-700 mb-1">Email Address</label>
          <input disabled type="email" value={user?.email || ''} className="w-full px-3 py-2 border border-tg-border rounded-md bg-tg-bg text-tg-slate" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Phone Number</label>
            <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Company</label>
            <input type="text" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
          </div>
        </div>
        <div>
          <label className="block font-medium text-slate-700 mb-1">Primary Delivery / Billing Address</label>
          <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
        </div>
        <button type="submit" className="px-4 py-2 rounded-md bg-tg-navy text-white font-medium">
          Save Profile
        </button>
      </form>
    </div>
  );
}
