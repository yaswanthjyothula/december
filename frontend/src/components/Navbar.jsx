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
    <header className="sticky top-0 z-[100]">
      {/* Brand Masthead (Kaizen Purple-800) */}
      <div className="bg-kz-purple-800 text-white border-b border-kz-purple-700">
        <div className="max-w-[1280px] mx-auto px-6 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 py-3">
            <button
              type="button"
              onClick={() => setCurrentTab('dashboard')}
              className="flex items-center gap-3 text-left"
            >
              <div className="w-9 h-9 rounded-md bg-kz-primary flex items-center justify-center text-white shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[16px] font-semibold leading-6 text-white">
                  Customs Compliance Workbench
                </div>
                <div className="text-[12px] leading-[18px] text-kz-purple-200">
                  Tri-document verification and WCO Data Model v3.0 filing
                </div>
              </div>
            </button>

            <div className="flex flex-wrap items-center gap-3">
              {shipments && shipments.length > 0 && (
                <label className="flex items-center gap-2 bg-white/10 border-2 border-white/25 rounded-md px-3 py-1.5 text-[14px]">
                  <span className="text-kz-purple-200 text-[12px] font-semibold">Dossier</span>
                  <select
                    value={selectedShipmentId || ''}
                    onChange={(e) => setSelectedShipmentId(e.target.value)}
                    className="bg-transparent text-white font-mono text-[13px] focus:outline-none cursor-pointer"
                  >
                    {shipments.map((s) => (
                      <option key={s.shipment_id} value={s.shipment_id} className="bg-kz-purple-800 text-white">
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
                className="px-3 py-2 rounded-md text-[13px] font-medium bg-kz-yellow-100 text-kz-yellow-700 border-2 border-kz-yellow-500 hover:bg-kz-yellow-200 transition-colors disabled:opacity-50"
                title="Load Shipment 001 with a 180 kg gross weight discrepancy"
              >
                Demo A (Mismatch)
              </button>

              <button
                type="button"
                onClick={() => onLoadDemo('DEMO_B_CLEAN')}
                disabled={loadingDemo}
                className="px-3 py-2 rounded-md text-[13px] font-medium bg-kz-green-100 text-kz-green-700 border-2 border-kz-green-500 hover:bg-kz-green-200 transition-colors disabled:opacity-50"
                title="Load Shipment 002 with fully aligned shipping documents"
              >
                Demo B (Clean)
              </button>

              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold ${
                  apiHealthy
                    ? 'bg-kz-green-100 text-kz-green-700'
                    : 'bg-kz-red-100 text-kz-red-700'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    apiHealthy ? 'bg-kz-green-500' : 'bg-kz-red-500'
                  }`}
                />
                <span>{apiHealthy ? 'API online' : 'Connecting'}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Kaizen TabList */}
      <nav aria-label="Primary sections" className="bg-kz-surface-primary border-b border-kz-border-default overflow-x-auto">
        <div className="max-w-[1280px] mx-auto px-6 sm:px-8 flex items-center gap-1" role="tablist">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setCurrentTab(item.id)}
                className={`flex items-center gap-2 px-4 py-3 text-[14px] leading-6 font-medium whitespace-nowrap border-b-2 transition-colors duration-150 ${
                  isActive
                    ? 'border-kz-primary text-kz-primary font-semibold'
                    : 'border-transparent text-kz-text-secondary hover:text-kz-text-primary'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
