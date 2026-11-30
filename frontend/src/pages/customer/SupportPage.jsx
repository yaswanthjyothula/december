import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';

export default function SupportPage() {
  const { user } = useAuth();
  const { state, submitSupportTicket } = useAppData();

  const myShipments = state.shipments.filter((s) => s.customerId === user?.id);
  const myTickets = state.supportTickets.filter((t) => t.customerId === user?.id);

  const [form, setForm] = useState({
    subject: '',
    shipmentId: myShipments[0]?.id || '',
    message: '',
  });
  const [notice, setNotice] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) return;
    const t = submitSupportTicket(form, user);
    setNotice(`Support ticket ${t.id} submitted.`);
    setForm({ ...form, subject: '', message: '' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Help & Operations Support"
        description="Submit compliance questions, document clarifications, or delivery support requests."
      />

      {notice && (
        <div className="p-3 bg-tg-teal-light border border-tg-teal/30 rounded-md text-xs text-tg-teal-dark flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-5 bg-white border border-tg-border rounded-lg p-5 space-y-3 text-xs">
          <h2 className="text-sm font-semibold text-slate-900">Submit Support Request</h2>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Subject *</label>
            <input required type="text" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Related Shipment (Optional)</label>
            <select value={form.shipmentId} onChange={(e) => setForm({ ...form, shipmentId: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md bg-white font-mono">
              <option value="">General Inquiry</option>
              {myShipments.map((s) => <option key={s.id} value={s.id}>{s.id}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Message *</label>
            <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
          </div>
          <button type="submit" className="px-4 py-2 rounded-md bg-tg-navy text-white font-medium">
            Submit Request
          </button>
        </form>

        <div className="lg:col-span-7 bg-white border border-tg-border rounded-lg p-5 space-y-3 text-xs">
          <h2 className="text-sm font-semibold text-slate-900">My Support Requests ({myTickets.length})</h2>
          {myTickets.length === 0 ? (
            <p className="text-tg-slate">No support requests submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {myTickets.map((t) => (
                <div key={t.id} className="p-3.5 bg-tg-bg border border-tg-border rounded-md space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">{t.subject}</span>
                    <StatusBadge status={t.status} />
                  </div>
                  <p className="text-slate-700">{t.message}</p>
                  {t.reply && (
                    <div className="p-2.5 bg-white border border-tg-border rounded text-tg-navy">
                      <strong>Operations Reply:</strong> {t.reply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
