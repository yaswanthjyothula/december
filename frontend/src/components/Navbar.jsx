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
  GitBranch,
  Sparkles,
  Zap,
  Activity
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
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'upload', label: 'Upload Documents', icon: UploadCloud },
    { id: 'analysis', label: 'Document Analysis', icon: FileText },
    { id: 'hs', label: 'HS Classification', icon: Search },
    { id: 'sanctions', label: 'Sanctions Screening', icon: AlertTriangle },
    { id: 'workflow', label: 'Agent Workflow', icon: GitBranch },
    { id: 'approval', label: 'Approval Center', icon: UserCheck },
    { id: 'declaration', label: 'Customs XML', icon: FileCode },
    { id: 'audit', label: 'Audit Trail', icon: History },
  ];

  return (
    <header className="bg-navy-900 text-white border-b border-navy-800 sticky top-0 z-50 shadow-md">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentTab('dashboard')}>
            <div className="bg-blue-600 p-2 rounded-lg text-white shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                Antigravity Trade Compliance
                <span className="text-xs bg-blue-500/30 text-blue-300 font-semibold px-2 py-0.5 rounded border border-blue-400/30">
                  AI AGENT
                </span>
              </span>
              <p className="text-xs text-slate-400">Autonomous Customs Verification & EDI Filing</p>
            </div>
          </div>

          {/* Quick Demo Loaders & Controls */}
          <div className="flex items-center space-x-3">
            {/* Active Shipment Selector */}
            {shipments && shipments.length > 0 && (
              <div className="flex items-center space-x-2 bg-navy-800 border border-slate-700 rounded-lg px-2.5 py-1 text-xs">
                <span className="text-slate-400 font-medium">Active:</span>
                <select
                  value={selectedShipmentId || ''}
                  onChange={(e) => setSelectedShipmentId(e.target.value)}
                  className="bg-transparent text-white font-mono focus:outline-none cursor-pointer"
                >
                  {shipments.map((s) => (
                    <option key={s.shipment_id} value={s.shipment_id} className="bg-navy-900 text-white">
                      {s.shipment_id} ({s.status})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Demo A Button */}
            <button
              onClick={() => onLoadDemo('DEMO_A_ERROR')}
              disabled={loadingDemo}
              className="flex items-center space-x-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all disabled:opacity-50"
              title="Loads Shipment 001 with planted 180 kg gross weight discrepancy"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Demo A (Mismatch)</span>
            </button>

            {/* Demo B Button */}
            <button
              onClick={() => onLoadDemo('DEMO_B_CLEAN')}
              disabled={loadingDemo}
              className="flex items-center space-x-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all disabled:opacity-50"
              title="Loads Shipment 002 with 100% clean matching data"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Demo B (Clean)</span>
            </button>

            {/* API Health Pill */}
            <div className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
              apiHealthy ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
            }`}>
              <Activity className="w-3 h-3 animate-pulse" />
              <span>{apiHealthy ? 'API Active' : 'API Connecting...'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Nav Tabs */}
      <div className="bg-navy-800/90 border-t border-navy-700/60 overflow-x-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-1 py-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-navy-700/60'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
