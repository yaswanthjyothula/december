import React from 'react';
import {
  ShieldCheck,
  FileText,
  AlertTriangle,
  Search,
  UserCheck,
  FileCode,
  History,
  LayoutDashboard,
  UploadCloud,
  GitBranch
} from 'lucide-react';

export default function Navbar({
  currentTab,
  setCurrentTab,
  shipments,
  selectedShipmentId,
  setSelectedShipmentId,
  onLoadDemo,
  loadingDemo,
  apiHealthy
}) {
  const navItems = [
    { id: 'dashboard', label: 'Queue & Overview', icon: LayoutDashboard },
    { id: 'upload', label: 'Ingest Documents', icon: UploadCloud },
    { id: 'analysis', label: 'Triangulation Matrix', icon: FileText },
    { id: 'hs', label: 'HS Classification', icon: Search },
    { id: 'sanctions', label: 'Sanctions Check', icon: AlertTriangle },
    { id: 'workflow', label: 'Pipeline State', icon: GitBranch },
    { id: 'approval', label: 'Broker Sign-Off', icon: UserCheck },
    { id: 'declaration', label: 'WCO XML', icon: FileCode },
    { id: 'audit', label: 'Audit Log', icon: History },
  ];

  return (
    <header className="sticky top-0 z-40">
      {/* Top Admiralty Masthead */}
      <div className="bg-port-ink text-white border-b border-[#1E3250]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 min-h-[56px]">
            {/* Brand */}
            <button
              type="button"
              onClick={() => setCurrentTab('dashboard')}
              className="flex items-center gap-3 text-left group"
            >
              <div className="w-8 h-8 rounded bg-port-cobalt flex items-center justify-center text-white shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold tracking-tight text-white leading-tight">
                  Customs Compliance Workbench
                </div>
                <div className="text-[11px] text-[#9FB0C7] leading-tight">
                  Tri-document verification and WCO Data Model v3.0 filing
                </div>
              </div>
            </button>

            {/* Controls */}
            <div className="flex flex-wrap items-center gap-2">
              {shipments && shipments.length > 0 && (
                <label className="flex items-center gap-2 bg-[#162944] border border-[#284064] rounded px-2.5 py-1 text-xs">
                  <span className="text-[#9FB0C7]">Dossier</span>
                  <select
                    value={selectedShipmentId || ''}
                    onChange={(e) => setSelectedShipmentId(e.target.value)}
                    className="bg-transparent text-white font-mono text-xs focus:outline-none cursor-pointer"
                  >
                    {shipments.map((s) => (
                      <option key={s.shipment_id} value={s.shipment_id} className="bg-port-ink text-white">
                        {s.shipment_id} ({s.status})
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <button
                type="button"
                onClick={() => onLoadDemo('DEMO_A_ERROR')}
                disabled={loadingDemo}
                className="px-2.5 py-1.5 rounded text-xs font-medium bg-[#2A2212] text-[#FCD34D] border border-[#6E5116] hover:bg-[#3A2E17] transition-colors disabled:opacity-50"
                title="Load Shipment 001 with a 180 kg gross weight discrepancy"
              >
                Demo A (Mismatch)
              </button>

              <button
                type="button"
                onClick={() => onLoadDemo('DEMO_B_CLEAN')}
                disabled={loadingDemo}
                className="px-2.5 py-1.5 rounded text-xs font-medium bg-[#102A22] text-[#86EFAC] border border-[#1E5641] hover:bg-[#16392E] transition-colors disabled:opacity-50"
                title="Load Shipment 002 with fully aligned shipping documents"
              >
                Demo B (Clean)
              </button>

              <div
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium border ${
                  apiHealthy
                    ? 'bg-[#102A22] text-[#86EFAC] border-[#1E5641]'
                    : 'bg-[#2E131B] text-[#FDA4AF] border-[#662333]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    apiHealthy ? 'bg-[#4ADE80]' : 'bg-[#FB7185]'
                  }`}
                />
                <span>{apiHealthy ? 'Backend online' : 'Connecting'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Architectural Tab Bar */}
      <nav className="bg-ledger-sheet border-b border-ledger-rule overflow-x-auto">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurrentTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-2.5 text-xs whitespace-nowrap border-b-2 transition-colors ${
                  isActive
                    ? 'border-port-cobalt text-port-ink font-semibold'
                    : 'border-transparent text-port-slate hover:text-port-ink hover:border-ledger-rule font-medium'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-port-cobalt' : 'text-port-muted'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
