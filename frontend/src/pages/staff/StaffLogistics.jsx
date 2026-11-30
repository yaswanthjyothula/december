import React, { useState } from 'react';
import { CheckCircle2, Truck } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { SHIPMENT_TIMELINE_STEPS } from '../../config/roles';
import { PERMISSIONS } from '../../config/permissions';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';

export default function StaffLogistics() {
  const { state, addLogisticsUpdate } = useAppData();
  const { user, checkPermission } = useAuth();

  const assignedDeliveries = state.shipments.filter((s) => s.assignedLogisticsId === user?.id || !s.assignedLogisticsId);
  const [selectedId, setSelectedId] = useState(assignedDeliveries[0]?.id || '');
  const [status, setStatus] = useState('In Transit');
  const [location, setLocation] = useState('');
  const [vessel, setVessel] = useState('');
  const [note, setNote] = useState('');
  const [notice, setNotice] = useState('');

  const active = assignedDeliveries.find((s) => s.id === selectedId) || assignedDeliveries[0] || null;
  const canUpdate = checkPermission([PERMISSIONS.UPDATE_DELIVERY_STATUS]);

  const handleUpdate = (e) => {
    e.preventDefault();
    if (!active) return;
    addLogisticsUpdate(active.id, { status, location, note, vessel }, user);
    setNotice(`Delivery milestone '${status}' recorded for ${active.id}.`);
    setLocation('');
    setNote('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Logistics & Delivery Operations"
        description="Manage assigned pickups, transport carriers, transit milestones, and delivery confirmations."
      />

      {notice && (
        <div className="p-3 bg-tg-teal-light border border-tg-teal/30 rounded-md text-xs text-tg-teal-dark flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {assignedDeliveries.length === 0 ? (
        <div className="bg-white border border-tg-border rounded-lg p-10 text-center text-xs text-tg-slate">
          No deliveries are currently assigned to your coordinator account.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-tg-border rounded-lg p-4 space-y-3">
              <h2 className="text-sm font-semibold text-slate-900">Assigned Deliveries ({assignedDeliveries.length})</h2>
              <div className="space-y-2">
                {assignedDeliveries.map((shp) => (
                  <button
                    key={shp.id}
                    type="button"
                    onClick={() => setSelectedId(shp.id)}
                    className={`w-full text-left p-3 rounded-md border text-xs ${
                      active?.id === shp.id
                        ? 'border-tg-navy bg-tg-bg'
                        : 'border-tg-border bg-white hover:bg-tg-bg/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold text-tg-navy">{shp.id}</span>
                      <StatusBadge status={shp.trackingStatus} />
                    </div>
                    <div className="text-slate-800 font-medium mt-1">{shp.productDescription}</div>
                    <div className="text-[11px] text-tg-slate mt-0.5">{shp.origin} → {shp.destination}</div>
                  </button>
                ))}
              </div>
            </div>

            {active && canUpdate && (
              <form onSubmit={handleUpdate} className="bg-white border border-tg-border rounded-lg p-5 space-y-3 text-xs">
                <div className="flex items-center gap-2 pb-2 border-b border-tg-border">
                  <Truck className="w-4 h-4 text-tg-navy" />
                  <h3 className="text-sm font-semibold text-slate-900">Update Transit Milestone</h3>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Milestone Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full px-3 py-2 border border-tg-border rounded-md bg-white">
                    {SHIPMENT_TIMELINE_STEPS.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Current Port / City *</label>
                  <input required type="text" placeholder="e.g. Detroit Hub / Terminal 2" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full px-3 py-2 border border-tg-border rounded-md" />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Carrier / Vessel Reference (Optional)</label>
                  <input type="text" placeholder={active.vessel} value={vessel} onChange={(e) => setVessel(e.target.value)} className="w-full px-3 py-2 border border-tg-border rounded-md" />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Delivery Note</label>
                  <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} className="w-full px-3 py-2 border border-tg-border rounded-md" />
                </div>
                <button type="submit" className="w-full py-2 rounded-md bg-tg-navy hover:bg-tg-navy-dark text-white font-medium">
                  Record Delivery Update
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-7 bg-white border border-tg-border rounded-lg p-5 space-y-4">
            {active && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-tg-border">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">Delivery Timeline — {active.id}</h2>
                    <p className="text-xs text-tg-slate">Consignee: {active.consignee} · {active.vessel}</p>
                  </div>
                  <StatusBadge status={active.trackingStatus} />
                </div>
                <div className="space-y-3">
                  {active.milestones.map((m, idx) => (
                    <div key={idx} className="p-3 bg-tg-bg border border-tg-border rounded-md text-xs flex justify-between gap-4">
                      <div>
                        <div className="font-semibold text-slate-900">{m.status}</div>
                        <div className="text-slate-600 mt-0.5">{m.note}</div>
                        <div className="text-[11px] text-tg-slate mt-1">Location: {m.location}</div>
                      </div>
                      <span className="font-mono text-[11px] text-tg-slate whitespace-nowrap">
                        {new Date(m.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
