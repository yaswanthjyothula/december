import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { DEPARTMENTS, ROLES, SHIPMENT_TIMELINE_STEPS } from '../../config/roles';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';

export default function AdminLogistics() {
  const { state, addLogisticsUpdate, createOrUpdateShipment } = useAppData();
  const { user } = useAuth();
  const logisticsStaff = state.users.filter((u) => u.role === ROLES.STAFF && u.department === DEPARTMENTS.LOGISTICS);
  const [selectedId, setSelectedId] = useState(state.shipments[0]?.id || '');
  const [status, setStatus] = useState('In Transit');
  const [location, setLocation] = useState('');
  const [note, setNote] = useState('');
  const [notice, setNotice] = useState('');

  const active = state.shipments.find((s) => s.id === selectedId) || state.shipments[0];

  const handleMilestoneSubmit = (e) => {
    e.preventDefault();
    if (!active) return;
    addLogisticsUpdate(active.id, { status, location, note }, user);
    setNotice(`Recorded milestone '${status}' for ${active.id}.`);
    setLocation('');
    setNote('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Logistics Management"
        description="Monitor pickup schedules, assign logistics coordinators, and record transit milestones."
      />

      {notice && (
        <div className="p-3 bg-tg-teal-light border border-tg-teal/30 rounded-md text-xs text-tg-teal-dark flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {active && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-tg-border rounded-lg p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">Record Milestone Update</h2>

            <div className="text-xs">
              <label className="block font-medium text-slate-700 mb-1">Shipment</label>
              <select
                value={active.id}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full px-3 py-2 border border-tg-border rounded-md bg-white font-mono"
              >
                {state.shipments.map((s) => (
                  <option key={s.id} value={s.id}>{s.id} — {s.trackingStatus}</option>
                ))}
              </select>
            </div>

            <div className="text-xs">
              <label className="block font-medium text-slate-700 mb-1">Assigned Logistics Coordinator</label>
              <select
                value={active.assignedLogisticsId || ''}
                onChange={(e) => createOrUpdateShipment({ ...active, assignedLogisticsId: e.target.value }, user)}
                className="w-full px-3 py-2 border border-tg-border rounded-md bg-white"
              >
                {logisticsStaff.map((st) => (
                  <option key={st.id} value={st.id}>{st.name} ({st.employeeId})</option>
                ))}
              </select>
            </div>

            <form onSubmit={handleMilestoneSubmit} className="space-y-3 text-xs pt-2 border-t border-tg-border">
              <div>
                <label className="block font-medium text-slate-700 mb-1">New Milestone Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full px-3 py-2 border border-tg-border rounded-md bg-white">
                  {SHIPMENT_TIMELINE_STEPS.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Location / Hub</label>
                <input required type="text" placeholder="e.g. Port of Los Angeles" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full px-3 py-2 border border-tg-border rounded-md" />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Delivery Note</label>
                <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} className="w-full px-3 py-2 border border-tg-border rounded-md" />
              </div>
              <button type="submit" className="w-full py-2 rounded-md bg-tg-navy hover:bg-tg-navy-dark text-white font-medium">
                Save Milestone Update
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white border border-tg-border rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-tg-border pb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Recorded Milestones — {active.id}</h2>
                <p className="text-xs text-tg-slate">{active.origin} → {active.destination} · {active.vessel}</p>
              </div>
              <StatusBadge status={active.trackingStatus} />
            </div>

            <div className="space-y-3">
              {active.milestones.map((m, idx) => (
                <div key={idx} className="p-3 bg-tg-bg border border-tg-border rounded-md text-xs flex items-start justify-between gap-4">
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
          </div>
        </div>
      )}
    </div>
  );
}
