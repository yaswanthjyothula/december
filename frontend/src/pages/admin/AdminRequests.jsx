import React, { useState } from 'react';
import { CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { DEPARTMENTS, ROLES } from '../../config/roles';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';

export default function AdminRequests() {
  const { state, updateDeliveryRequest, convertRequestToShipment } = useAppData();
  const { user } = useAuth();
  const [notice, setNotice] = useState('');

  const customsStaff = state.users.filter((u) => u.role === ROLES.STAFF && u.department === DEPARTMENTS.CUSTOMS && u.active);
  const logisticsStaff = state.users.filter((u) => u.role === ROLES.STAFF && u.department === DEPARTMENTS.LOGISTICS && u.active);

  const handleConvert = (reqId) => {
    const shp = convertRequestToShipment(
      reqId,
      {
        customsStaffId: customsStaff[0]?.id,
        logisticsStaffId: logisticsStaff[0]?.id,
      },
      user
    );
    setNotice(`Approved ${reqId} and created shipment ${shp.id} assigned to Customs & Logistics.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Delivery Request Management"
        description="Review incoming customer delivery requests, assign operations departments, and convert approved requests into shipments."
      />

      {notice && (
        <div className="p-3 rounded-md bg-tg-teal-light border border-tg-teal/30 text-xs text-tg-teal-dark flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="space-y-4">
        {state.deliveryRequests.map((req) => (
          <div key={req.id} className="bg-white border border-tg-border rounded-lg p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-tg-border">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-sm font-semibold text-tg-navy">{req.id}</span>
                  <StatusBadge status={req.status} />
                  {req.linkedShipmentId && (
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-tg-bg border border-tg-border text-tg-navy">
                      Shipment: {req.linkedShipmentId}
                    </span>
                  )}
                </div>
                <p className="text-xs text-tg-slate mt-1">
                  Submitted by <strong className="text-slate-900">{req.customerName}</strong> ({req.company}) on{' '}
                  {new Date(req.submittedAt).toLocaleDateString()}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!req.linkedShipmentId && req.status !== 'Rejected' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleConvert(req.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-tg-teal hover:bg-tg-teal-dark text-white text-xs font-medium"
                    >
                      <span>Approve & Create Shipment</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateDeliveryRequest(req.id, { status: 'Rejected' }, user)
                      }
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-rose-200 bg-rose-50 text-rose-800 text-xs font-medium"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="bg-tg-bg p-3 rounded border border-tg-border space-y-1">
                <div className="text-[11px] font-semibold uppercase text-tg-slate">Pickup Origin</div>
                <div className="font-medium text-slate-900">{req.pickup.city}, {req.pickup.country}</div>
                <div className="text-tg-slate">{req.pickup.address} ({req.pickup.postalCode})</div>
              </div>

              <div className="bg-tg-bg p-3 rounded border border-tg-border space-y-1">
                <div className="text-[11px] font-semibold uppercase text-tg-slate">Destination</div>
                <div className="font-medium text-slate-900">{req.recipient.name}</div>
                <div className="text-tg-slate">{req.recipient.city}, {req.recipient.country}</div>
              </div>

              <div className="bg-tg-bg p-3 rounded border border-tg-border space-y-1">
                <div className="text-[11px] font-semibold uppercase text-tg-slate">Cargo Details</div>
                <div className="font-medium text-slate-900">{req.packageInfo.description}</div>
                <div className="text-tg-slate font-mono">
                  {req.packageInfo.quantity} units · {req.packageInfo.weightKg} kg
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <label className="text-tg-slate">
                  Assign Department:
                  <select
                    value={req.assignedDepartment || ''}
                    onChange={(e) =>
                      updateDeliveryRequest(req.id, { assignedDepartment: e.target.value || null }, user)
                    }
                    className="ml-2 px-2.5 py-1 border border-tg-border rounded bg-white text-slate-800"
                  >
                    <option value="">Unassigned</option>
                    <option value={DEPARTMENTS.CUSTOMS}>Customs</option>
                    <option value={DEPARTMENTS.LOGISTICS}>Logistics</option>
                    <option value={DEPARTMENTS.BILLING}>Billing</option>
                  </select>
                </label>

                <label className="text-tg-slate">
                  Request Status:
                  <select
                    value={req.status}
                    onChange={(e) =>
                      updateDeliveryRequest(req.id, { status: e.target.value }, user)
                    }
                    className="ml-2 px-2.5 py-1 border border-tg-border rounded bg-white text-slate-800"
                  >
                    <option value="Request Submitted">Request Submitted</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Quotation Prepared">Quotation Prepared</option>
                    <option value="Awaiting Customer Confirmation">Awaiting Customer Confirmation</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </label>
              </div>

              <div className="text-[11px] text-tg-slate">
                Supporting Files: <span className="font-mono">{req.supportingDocs?.join(', ') || 'None'}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
