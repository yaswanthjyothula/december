import React, { useState } from 'react';
import { Download, CheckCircle2, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';

export default function MyInvoicesPage() {
  const { user } = useAuth();
  const { state, submitInvoiceRequest } = useAppData();

  const myInvoices = state.invoices.filter((i) => i.customerId === user?.id);
  const myShipments = state.shipments.filter((s) => s.customerId === user?.id);
  const myRequests = state.invoiceRequests.filter((r) => r.customerId === user?.id);

  const [detailInvoice, setDetailInvoice] = useState(null);
  const [reqForm, setReqForm] = useState({
    shipmentId: myShipments[0]?.id || '',
    type: 'Invoice Request',
    message: '',
  });
  const [notice, setNotice] = useState('');

  const handleDownloadDemo = (inv) => {
    const content = [
      'TRADEGUARD DEMO INVOICE STATEMENT (PROTOTYPE)',
      `Invoice #: ${inv.id}`,
      `Shipment Ref: ${inv.shipmentId}`,
      `Customer: ${inv.customerName} (${inv.company})`,
      `Status: ${inv.status}`,
      `Due Date: ${inv.dueDate}`,
      '',
      'Line Items:',
      ...(inv.lineItems || []).map((li) => `- ${li.label}: $${Number(li.amount).toFixed(2)} ${inv.currency}`),
      '',
      `Total Amount: $${Number(inv.amount).toFixed(2)} ${inv.currency}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${inv.id}_demo.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRequestSubmit = (e) => {
    e.preventDefault();
    if (!reqForm.message.trim()) return;
    submitInvoiceRequest(reqForm, user);
    setReqForm({ ...reqForm, message: '' });
    setNotice('Your invoice inquiry has been sent to Billing Staff.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Invoices"
        description="Inspect issued invoices for your shipments, download demo statements, or request billing clarification."
      />

      {notice && (
        <div className="p-3 bg-tg-teal-light border border-tg-teal/30 rounded-md text-xs text-tg-teal-dark flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="bg-white border border-tg-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-tg-bg border-b border-tg-border text-tg-slate font-semibold">
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Shipment</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-tg-border">
              {myInvoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-tg-slate">No invoices issued for your account yet.</td>
                </tr>
              ) : (
                myInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-tg-bg/40">
                    <td className="py-3 px-4 font-mono font-semibold text-tg-navy">{inv.id}</td>
                    <td className="py-3 px-4 font-mono">{inv.shipmentId}</td>
                    <td className="py-3 px-4 font-mono font-semibold">${Number(inv.amount).toLocaleString()} {inv.currency}</td>
                    <td className="py-3 px-4 font-mono text-tg-slate">{inv.dueDate}</td>
                    <td className="py-3 px-4"><StatusBadge status={inv.status} /></td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => setDetailInvoice(inv)}
                        className="px-2.5 py-1 rounded border border-tg-border bg-white hover:bg-tg-bg font-medium"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadDemo(inv)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-tg-navy text-white font-medium"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download Demo</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Request / Clarification Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleRequestSubmit} className="lg:col-span-6 bg-white border border-tg-border rounded-lg p-5 space-y-3 text-xs">
          <h2 className="text-sm font-semibold text-slate-900">Request an Invoice or Clarification</h2>
          <p className="text-tg-slate">Official invoices are prepared and issued only by authorized Billing Staff or Administrators.</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Shipment</label>
              <select value={reqForm.shipmentId} onChange={(e) => setReqForm({ ...reqForm, shipmentId: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md bg-white font-mono">
                {myShipments.map((s) => (
                  <option key={s.id} value={s.id}>{s.id}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Request Type</label>
              <select value={reqForm.type} onChange={(e) => setReqForm({ ...reqForm, type: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md bg-white">
                <option value="Invoice Request">Invoice Request</option>
                <option value="Invoice Clarification">Invoice Clarification</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Details *</label>
            <textarea required rows={3} value={reqForm.message} onChange={(e) => setReqForm({ ...reqForm, message: e.target.value })} placeholder="Describe what invoice or line-item clarification you need..." className="w-full px-3 py-2 border border-tg-border rounded-md" />
          </div>
          <button type="submit" className="px-4 py-2 rounded-md bg-tg-navy text-white font-medium">
            Submit Billing Request
          </button>
        </form>

        <div className="lg:col-span-6 bg-white border border-tg-border rounded-lg p-5 space-y-3 text-xs">
          <h2 className="text-sm font-semibold text-slate-900">Your Billing Inquiries ({myRequests.length})</h2>
          {myRequests.length === 0 ? (
            <p className="text-tg-slate">No invoice requests submitted.</p>
          ) : (
            <div className="space-y-2.5">
              {myRequests.map((r) => (
                <div key={r.id} className="p-3 bg-tg-bg border border-tg-border rounded-md space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">{r.type} · <span className="font-mono">{r.shipmentId}</span></span>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="text-slate-700">{r.message}</p>
                  {r.response && <p className="text-tg-teal-dark font-medium">Billing Reply: {r.response}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Invoice Details Modal */}
      {detailInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-tg-border rounded-lg max-w-md w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-tg-border pb-3">
              <h3 className="text-sm font-semibold text-slate-900 font-mono">{detailInvoice.id}</h3>
              <button type="button" onClick={() => setDetailInvoice(null)}><X className="w-4 h-4 text-tg-slate" /></button>
            </div>
            <div className="space-y-1.5">
              <div><span className="text-tg-slate">Shipment:</span> <strong className="font-mono">{detailInvoice.shipmentId}</strong></div>
              <div><span className="text-tg-slate">Due Date:</span> {detailInvoice.dueDate}</div>
              <div><span className="text-tg-slate">Status:</span> <StatusBadge status={detailInvoice.status} /></div>
            </div>
            <div className="border-t border-tg-border pt-3 space-y-1.5">
              {(detailInvoice.lineItems || []).map((li, i) => (
                <div key={i} className="flex justify-between">
                  <span className="text-slate-700">{li.label}</span>
                  <span className="font-mono font-medium">${Number(li.amount).toFixed(2)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2 border-t border-tg-border font-semibold text-slate-900">
                <span>Total</span>
                <span className="font-mono">${Number(detailInvoice.amount).toFixed(2)} {detailInvoice.currency}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
