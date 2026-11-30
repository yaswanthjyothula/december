import React, { useState } from 'react';
import { Plus, CheckCircle2, X } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';

export default function AdminBilling() {
  const { state, createOrUpdateInvoice, resolveInvoiceRequest } = useAppData();
  const { user } = useAuth();
  const [createOpen, setCreateOpen] = useState(false);
  const [notice, setNotice] = useState('');

  const [invForm, setInvForm] = useState({
    shipmentId: state.shipments[0]?.id || '',
    amount: 2800,
    status: 'Draft',
    dueDate: '2026-12-20',
    notes: '',
  });

  const handleCreate = (e) => {
    e.preventDefault();
    const shp = state.shipments.find((s) => s.id === invForm.shipmentId);
    const customer = state.users.find((u) => u.id === shp?.customerId);
    createOrUpdateInvoice(
      {
        shipmentId: invForm.shipmentId,
        customerId: shp?.customerId || '',
        customerName: shp?.customerName || 'Customer',
        company: customer?.company || shp?.consignee || 'Customer Account',
        amount: Number(invForm.amount) || 0,
        currency: 'USD',
        status: invForm.status,
        dueDate: invForm.dueDate,
        lineItems: [{ label: `Freight & Compliance Services (${invForm.shipmentId})`, amount: Number(invForm.amount) || 0 }],
        notes: invForm.notes || 'Prepared by TradeGuard billing administration.',
      },
      user
    );
    setCreateOpen(false);
    setNotice(`Prepared ${invForm.status.toLowerCase()} invoice for ${invForm.shipmentId}.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices & Billing Management"
        description="Prepare draft invoices, issue official customer billing statements, track payments, and respond to invoice requests."
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-tg-navy hover:bg-tg-navy-dark text-white text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Prepare Invoice</span>
          </button>
        }
      />

      {notice && (
        <div className="p-3 bg-tg-teal-light border border-tg-teal/30 rounded-md text-xs text-tg-teal-dark flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Invoices Table */}
      <div className="bg-white border border-tg-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-tg-bg border-b border-tg-border text-tg-slate font-semibold">
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Shipment</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-tg-border">
              {state.invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-tg-bg/40">
                  <td className="py-3 px-4 font-mono font-semibold text-tg-navy">{inv.id}</td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-900">{inv.customerName}</div>
                    <div className="text-[11px] text-tg-slate">{inv.company}</div>
                  </td>
                  <td className="py-3 px-4 font-mono">{inv.shipmentId}</td>
                  <td className="py-3 px-4 font-mono font-semibold">${Number(inv.amount).toLocaleString()} {inv.currency}</td>
                  <td className="py-3 px-4 font-mono text-tg-slate">{inv.dueDate}</td>
                  <td className="py-3 px-4"><StatusBadge status={inv.status} /></td>
                  <td className="py-3 px-4 text-right space-x-1.5">
                    {inv.status === 'Draft' && (
                      <button
                        type="button"
                        onClick={() => createOrUpdateInvoice({ ...inv, status: 'Issued' }, user)}
                        className="px-2.5 py-1 rounded bg-tg-navy text-white text-[11px] font-medium"
                      >
                        Issue Invoice
                      </button>
                    )}
                    {(inv.status === 'Issued' || inv.status === 'Overdue') && (
                      <button
                        type="button"
                        onClick={() => createOrUpdateInvoice({ ...inv, status: 'Paid' }, user)}
                        className="px-2.5 py-1 rounded bg-tg-teal text-white text-[11px] font-medium"
                      >
                        Mark Paid
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Invoice Requests */}
      <div className="bg-white border border-tg-border rounded-lg p-5 space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Customer Invoice Inquiries ({state.invoiceRequests.length})</h2>
        {state.invoiceRequests.length === 0 ? (
          <p className="text-xs text-tg-slate">No open customer invoice requests.</p>
        ) : (
          <div className="space-y-3">
            {state.invoiceRequests.map((req) => (
              <div key={req.id} className="p-3.5 bg-tg-bg border border-tg-border rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold text-slate-900">
                    {req.type} · <span className="font-mono text-tg-navy">{req.shipmentId}</span> ({req.customerName})
                  </div>
                  <p className="text-slate-700 mt-1">{req.message}</p>
                  {req.response && <p className="text-tg-teal-dark mt-1 font-medium">Reply: {req.response}</p>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge status={req.status} />
                  {req.status === 'Open' && (
                    <button
                      type="button"
                      onClick={() =>
                        resolveInvoiceRequest(
                          req.id,
                          { status: 'Resolved', response: 'Reviewed and confirmed by billing desk.' },
                          user
                        )
                      }
                      className="px-3 py-1.5 rounded bg-white border border-tg-border hover:bg-tg-navy hover:text-white font-medium"
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Invoice Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-tg-border rounded-lg max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-tg-border">
              <h3 className="text-sm font-semibold text-slate-900">Prepare Invoice</h3>
              <button type="button" onClick={() => setCreateOpen(false)}><X className="w-4 h-4 text-tg-slate" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Shipment Reference</label>
                <select value={invForm.shipmentId} onChange={(e) => setInvForm({ ...invForm, shipmentId: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md bg-white font-mono">
                  {state.shipments.map((s) => (
                    <option key={s.id} value={s.id}>{s.id} ({s.customerName})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Amount (USD) *</label>
                  <input required type="number" min="1" step="0.01" value={invForm.amount} onChange={(e) => setInvForm({ ...invForm, amount: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md font-mono" />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Initial Status</label>
                  <select value={invForm.status} onChange={(e) => setInvForm({ ...invForm, status: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md bg-white">
                    <option value="Draft">Draft</option>
                    <option value="Issued">Issued</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Due Date</label>
                <input type="date" value={invForm.dueDate} onChange={(e) => setInvForm({ ...invForm, dueDate: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Notes</label>
                <textarea rows={2} value={invForm.notes} onChange={(e) => setInvForm({ ...invForm, notes: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setCreateOpen(false)} className="px-3.5 py-2 rounded-md border border-tg-border">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-md bg-tg-navy text-white font-medium">Create Invoice</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
