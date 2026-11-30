import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';

export default function PaymentHistoryPage() {
  const { user } = useAuth();
  const { state } = useAppData();

  const settled = state.invoices.filter((i) => i.customerId === user?.id && i.status === 'Paid');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment History"
        description="Settled billing records associated exclusively with your account."
      />

      <div className="bg-white border border-tg-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-tg-bg border-b border-tg-border text-tg-slate font-semibold">
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Shipment</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4">Settled Date</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-tg-border">
              {settled.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-tg-slate">No completed payments recorded yet.</td>
                </tr>
              ) : (
                settled.map((inv) => (
                  <tr key={inv.id} className="hover:bg-tg-bg/40">
                    <td className="py-3 px-4 font-mono font-semibold text-tg-navy">{inv.id}</td>
                    <td className="py-3 px-4 font-mono">{inv.shipmentId}</td>
                    <td className="py-3 px-4 text-slate-700">{inv.paymentMethod || 'Wire Transfer'}</td>
                    <td className="py-3 px-4 font-mono text-tg-slate">{inv.paidAt ? new Date(inv.paidAt).toLocaleDateString() : '—'}</td>
                    <td className="py-3 px-4 font-mono font-semibold">${Number(inv.amount).toLocaleString()} {inv.currency}</td>
                    <td className="py-3 px-4"><StatusBadge status="Paid" /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
