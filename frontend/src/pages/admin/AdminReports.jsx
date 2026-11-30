import React from 'react';
import { Download } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import PageHeader from '../../components/common/PageHeader';

export default function AdminReports() {
  const { state } = useAppData();

  const downloadCsv = (filename, headers, rows) => {
    const csv = [headers.join(','), ...rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const approvedShipments = state.shipments.filter((s) => s.complianceStatus === 'APPROVED').length;
  const flaggedShipments = state.shipments.filter((s) => (s.discrepancies || []).length > 0).length;
  const totalBilled = state.invoices.reduce((sum, i) => sum + Number(i.amount || 0), 0);
  const paidTotal = state.invoices.filter((i) => i.status === 'Paid').reduce((sum, i) => sum + Number(i.amount || 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Operational Analytics"
        description="Download operational summaries derived from live prototype shipments, delivery requests, compliance checks, and invoices."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white border border-tg-border rounded-lg p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Shipment & Delivery Summary</h2>
          <div className="text-xs text-slate-700 space-y-1">
            <div>Total Shipments: <strong className="font-mono">{state.shipments.length}</strong></div>
            <div>Delivery Requests Logged: <strong className="font-mono">{state.deliveryRequests.length}</strong></div>
            <div>Delivered Shipments: <strong className="font-mono">{state.shipments.filter((s) => s.trackingStatus === 'Delivered').length}</strong></div>
          </div>
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'tradeguard_shipments_report.csv',
                ['ShipmentID', 'Customer', 'Origin', 'Destination', 'TrackingStatus', 'ComplianceStatus'],
                state.shipments.map((s) => [s.id, s.customerName, s.origin, s.destination, s.trackingStatus, s.complianceStatus])
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-tg-border text-xs font-medium hover:bg-tg-bg"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Shipments CSV</span>
          </button>
        </div>

        <div className="bg-white border border-tg-border rounded-lg p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Compliance & Discrepancy Report</h2>
          <div className="text-xs text-slate-700 space-y-1">
            <div>Approved Dossiers: <strong className="font-mono">{approvedShipments}</strong></div>
            <div>Shipments with Discrepancies: <strong className="font-mono">{flaggedShipments}</strong></div>
            <div>Total Audit Log Entries: <strong className="font-mono">{state.auditLogs.length}</strong></div>
          </div>
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'tradeguard_compliance_report.csv',
                ['ShipmentID', 'Product', 'ComplianceStatus', 'DiscrepancyCount', 'SuggestedHS'],
                state.shipments.map((s) => [
                  s.id,
                  s.productDescription,
                  s.complianceStatus,
                  (s.discrepancies || []).length,
                  s.hsClassification?.approvedCode || s.hsClassification?.suggestedCode || '',
                ])
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-tg-border text-xs font-medium hover:bg-tg-bg"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Compliance CSV</span>
          </button>
        </div>

        <div className="bg-white border border-tg-border rounded-lg p-5 space-y-3 md:col-span-2">
          <h2 className="text-sm font-semibold text-slate-900">Billing & Settlement Summary</h2>
          <div className="text-xs text-slate-700 flex flex-wrap gap-6">
            <div>Total Invoiced: <strong className="font-mono">${totalBilled.toLocaleString()}</strong></div>
            <div>Settled (Paid): <strong className="font-mono text-tg-teal">${paidTotal.toLocaleString()}</strong></div>
            <div>Open Balance: <strong className="font-mono">${(totalBilled - paidTotal).toLocaleString()}</strong></div>
          </div>
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'tradeguard_billing_report.csv',
                ['InvoiceID', 'ShipmentID', 'Customer', 'AmountUSD', 'Status', 'DueDate'],
                state.invoices.map((i) => [i.id, i.shipmentId, i.customerName, i.amount, i.status, i.dueDate])
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-tg-border text-xs font-medium hover:bg-tg-bg"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Billing CSV</span>
          </button>
        </div>
      </div>
    </div>
  );
}
