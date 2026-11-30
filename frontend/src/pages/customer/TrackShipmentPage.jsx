import React, { useState } from 'react';
import { Search, CheckCircle2, MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';

export default function TrackShipmentPage() {
  const { user } = useAuth();
  const { state } = useAppData();

  // Strictly isolated to the logged-in customer's own shipments
  const myShipments = state.shipments.filter((s) => s.customerId === user?.id);
  const [searchRef, setSearchRef] = useState(myShipments[0]?.id || '');

  const normalized = searchRef.trim().toLowerCase();
  const matched = myShipments.find((s) => s.id.toLowerCase() === normalized) || null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Track Shipment"
        description="Search your shipment reference to inspect recorded pickup, transit, customs, and delivery milestones."
      />

      <div className="bg-white border border-tg-border rounded-lg p-5 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-tg-slate absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchRef}
            onChange={(e) => setSearchRef(e.target.value)}
            placeholder="Enter your shipment reference (e.g. TG-SHP-2026-001)"
            className="w-full pl-9 pr-3 py-2 text-xs font-mono border border-tg-border rounded-md"
          />
        </div>

        <select
          value={matched?.id || ''}
          onChange={(e) => setSearchRef(e.target.value)}
          className="px-3 py-2 text-xs border border-tg-border rounded-md bg-white font-mono"
        >
          <option value="">Select from your shipments</option>
          {myShipments.map((s) => (
            <option key={s.id} value={s.id}>{s.id} ({s.trackingStatus})</option>
          ))}
        </select>
      </div>

      {!matched ? (
        <div className="bg-white border border-tg-border rounded-lg p-10 text-center text-xs text-tg-slate">
          No shipment matching <span className="font-mono font-semibold">{searchRef || '—'}</span> was found under your customer account.
        </div>
      ) : (
        <div className="bg-white border border-tg-border rounded-lg p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-tg-border">
            <div>
              <div className="font-mono text-base font-semibold text-tg-navy">{matched.id}</div>
              <p className="text-xs text-tg-slate mt-0.5">
                {matched.productDescription} · {matched.origin} → {matched.destination}
              </p>
            </div>
            <StatusBadge status={matched.trackingStatus} />
          </div>

          {/* Only render milestones that have actually been recorded */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-tg-slate">
              Recorded Shipment Milestones ({matched.milestones.length})
            </h3>
            <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-px before:bg-tg-border">
              {matched.milestones.map((m, i) => (
                <div key={i} className="relative flex items-start gap-3">
                  <div className="absolute -left-6 mt-1.5 w-5 h-5 rounded-full bg-white border border-tg-teal flex items-center justify-center text-tg-teal">
                    <CheckCircle2 className="w-3 h-3" />
                  </div>
                  <div className="flex-1 bg-tg-bg border border-tg-border rounded-md p-3.5 text-xs flex flex-wrap justify-between gap-2">
                    <div>
                      <div className="font-semibold text-slate-900">{m.status}</div>
                      <p className="text-slate-600 mt-0.5">{m.note}</p>
                      <div className="text-[11px] text-tg-slate mt-1 inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span>{m.location}</span>
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-tg-slate">
                      {new Date(m.timestamp).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
