import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';

export default function MyRequestsPage() {
  const { user } = useAuth();
  const { state } = useAppData();
  const [selectedId, setSelectedId] = useState(null);

  const myRequests = state.deliveryRequests.filter(
    (r) => r.customerId === user?.id || (r.customerEmail && r.customerEmail.toLowerCase() === user?.email?.toLowerCase())
  );
  const selected = myRequests.find((r) => r.id === selectedId) || null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Delivery Requests"
        description="Track approval status and linked shipment assignments for your submitted delivery requests."
        actions={
          <Link to="/customer/request-delivery" className="px-4 py-2 rounded-md bg-tg-navy text-white text-xs font-medium">
            New Delivery Request
          </Link>
        }
      />

      <div className="bg-white border border-tg-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-tg-bg border-b border-tg-border text-tg-slate font-semibold">
                <th className="py-3 px-4">Request Reference</th>
                <th className="py-3 px-4">Submitted</th>
                <th className="py-3 px-4">Pickup → Destination</th>
                <th className="py-3 px-4">Package</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-tg-border">
              {myRequests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-tg-slate">
                    No delivery requests submitted under your account yet.
                  </td>
                </tr>
              ) : (
                myRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-tg-bg/40">
                    <td className="py-3 px-4 font-mono font-semibold text-tg-navy">{req.id}</td>
                    <td className="py-3 px-4 text-tg-slate font-mono">{new Date(req.submittedAt).toLocaleDateString()}</td>
                    <td className="py-3 px-4 text-slate-800">{req.pickup.city}, {req.pickup.country} → {req.recipient.city}, {req.recipient.country}</td>
                    <td className="py-3 px-4 text-slate-800">{req.packageInfo.description}</td>
                    <td className="py-3 px-4"><StatusBadge status={req.status} /></td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedId(selectedId === req.id ? null : req.id)}
                        className="px-2.5 py-1 rounded border border-tg-border bg-white hover:bg-tg-bg font-medium"
                      >
                        {selectedId === req.id ? 'Hide' : 'View Details'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="bg-white border border-tg-border rounded-lg p-5 space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-tg-border pb-2">
            <h3 className="text-sm font-semibold text-slate-900">Request Details — {selected.id}</h3>
            <StatusBadge status={selected.status} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><span className="text-tg-slate block">Pickup:</span> {selected.pickup.address}, {selected.pickup.city}</div>
            <div><span className="text-tg-slate block">Recipient:</span> {selected.recipient.name} — {selected.recipient.address}, {selected.recipient.city}</div>
            <div><span className="text-tg-slate block">Linked Shipment:</span> <strong className="font-mono text-tg-navy">{selected.linkedShipmentId || 'Pending Approval'}</strong></div>
          </div>
          {selected.linkedShipmentId && (
            <Link to="/customer/track" className="inline-block text-tg-navy font-semibold hover:text-tg-teal">
              Track linked shipment {selected.linkedShipmentId} →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
