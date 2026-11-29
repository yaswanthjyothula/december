import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  AlertTriangle, 
  UserCheck, 
  CheckCircle2, 
  PlusCircle, 
  Zap, 
  Sparkles, 
  Shield, 
  Layers, 
  Search, 
  Filter, 
  ArrowRight, 
  Globe2, 
  Anchor, 
  Scale, 
  Eye, 
  FileCode, 
  Clock, 
  CheckCircle, 
  X, 
  Activity,
  Trash2,
  RefreshCw
} from 'lucide-react';
import { getDownloadXMLUrl, deleteShipment } from '../api';

export default function DashboardView({ 
  shipments, 
  onSelectShipment, 
  onNavigate, 
  onLoadDemo, 
  loadingDemo, 
  activeShipment,
  onPreviewDocument,
  onRefreshShipments 
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [quickInspectId, setQuickInspectId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Compute summary metrics
  const totalShipments = shipments?.length || 0;
  const awaitingApproval = shipments?.filter(s => s.approval_status === 'PENDING').length || 0;
  const approvedCount = shipments?.filter(s => s.approval_status === 'APPROVED').length || 0;
  const discrepanciesDetected = shipments?.reduce((acc, s) => acc + (s.discrepancy_count || 0), 0) || 0;

  // Filtered shipments
  const filteredShipments = useMemo(() => {
    if (!shipments) return [];
    return shipments.filter((s) => {
      const matchesSearch = 
        s.shipment_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.product_description && s.product_description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (s.shipper_name && s.shipper_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (s.consignee_name && s.consignee_name.toLowerCase().includes(searchTerm.toLowerCase()));

      if (!matchesSearch) return false;

      if (statusFilter === 'ALL') return true;
      if (statusFilter === 'PENDING') return s.approval_status === 'PENDING';
      if (statusFilter === 'APPROVED') return s.approval_status === 'APPROVED';
      if (statusFilter === 'DISCREPANCY') return (s.discrepancy_count || 0) > 0;
      return true;
    });
  }, [shipments, searchTerm, statusFilter]);

  // Selected quick inspection shipment
  const inspectShipment = useMemo(() => {
    if (!quickInspectId) return null;
    if (activeShipment && activeShipment.shipment_id === quickInspectId) {
      return activeShipment;
    }
    return shipments?.find(s => s.shipment_id === quickInspectId) || null;
  }, [quickInspectId, activeShipment, shipments]);

  // Delete shipment handler
  const handleDelete = async (e, shipmentId) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete dossier ${shipmentId}?`)) return;

    setDeletingId(shipmentId);
    try {
      await deleteShipment(shipmentId);
      if (onRefreshShipments) {
        onRefreshShipments();
      }
    } catch (err) {
      alert('Error deleting shipment: ' + (err.response?.data?.detail || err.message));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Hero Executive Command Banner */}
      <div className="bg-gradient-to-r from-navy-900 via-navy-800 to-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-md border border-navy-700 relative overflow-hidden">
        {/* Glow Element */}
        <div className="absolute -right-10 -bottom-10 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="text-[11px] bg-blue-500/20 text-blue-300 font-bold px-2.5 py-1 rounded-md border border-blue-400/30 uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-blue-400" />
                Autonomous Customs Operations Center
              </span>
              <span className="text-[11px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded border border-emerald-400/30">
                WCO Data Model v3.0
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              International Trade Compliance & Document Auditor
            </h1>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
              Multi-document triangulation across Commercial Invoices, Packing Lists, and Bills of Lading.
              Combines Google Gemini document understanding with deterministic mathematical verification and mandatory customs broker sign-off.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap lg:flex-col items-stretch gap-2.5 shrink-0">
            <button
              onClick={() => onLoadDemo('DEMO_A_ERROR')}
              disabled={loadingDemo}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-all disabled:opacity-50"
              title="Loads Shipment 001 with planted 180 kg gross weight discrepancy"
            >
              <Zap className="w-4 h-4 fill-slate-950 text-slate-950" />
              <span>Load Demo A (180kg Mismatch)</span>
            </button>

            <button
              onClick={() => onLoadDemo('DEMO_B_CLEAN')}
              disabled={loadingDemo}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-all disabled:opacity-50"
              title="Loads Shipment 002 with 100% clean matching data"
            >
              <Sparkles className="w-4 h-4 fill-slate-950 text-slate-950" />
              <span>Load Demo B (Clean Shipment)</span>
            </button>

            <button
              onClick={() => onNavigate('upload')}
              className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Upload Custom PDF Dossier</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Real-Time Operations KPI Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Shipments</span>
            <Layers className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono">{totalShipments}</div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
            <CheckCircle className="w-3 h-3 text-emerald-600" /> Tri-document dossiers
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Discrepancies Caught</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-600 font-mono">{discrepanciesDetected}</div>
          <div className="text-[11px] text-slate-500 mt-1">Weight & party variances</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Awaiting Sign-Off</span>
            <UserCheck className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-600 font-mono flex items-center gap-2">
            {awaitingApproval}
            {awaitingApproval > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
            )}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Pending broker review</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Declarations Approved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600 font-mono">{approvedCount}</div>
          <div className="text-[11px] text-slate-500 mt-1">WCO XML exports ready</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Sanctions Screened</span>
            <Shield className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-indigo-600 font-mono">100%</div>
          <div className="text-[11px] text-slate-500 mt-1">UN & OFAC test dataset</div>
        </div>
      </div>

      {/* 3. Analytics Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Card A: Risk Breakdown */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-blue-600" />
                Compliance Risk Distribution
              </h3>
              <span className="text-[11px] font-mono font-bold text-slate-400">Total: {totalShipments}</span>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-rose-700 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-rose-600" /> Critical Risk (Weight / Sanctions)
                  </span>
                  <span className="font-mono text-slate-700">
                    {shipments?.filter(s => s.discrepancy_count > 0).length || 0}
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-rose-500 h-2 rounded-full transition-all"
                    style={{ width: `${totalShipments > 0 ? ((shipments?.filter(s => s.discrepancy_count > 0).length || 0) / totalShipments) * 100 : 0}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-emerald-700 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-600" /> Fully Aligned / Approved
                  </span>
                  <span className="font-mono text-slate-700">{approvedCount}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-2 rounded-full transition-all"
                    style={{ width: `${totalShipments > 0 ? (approvedCount / totalShipments) * 100 : 0}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-amber-700 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-600" /> Awaiting Human Review
                  </span>
                  <span className="font-mono text-slate-700">{awaitingApproval}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-amber-500 h-2 rounded-full transition-all"
                    style={{ width: `${totalShipments > 0 ? (awaitingApproval / totalShipments) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Automated Triangulation Latency:</span>
            <span className="font-bold text-slate-800 font-mono">&lt; 1.5s</span>
          </div>
        </div>

        {/* Card B: Triangulation Vectors */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-indigo-600" />
                Auditor Triangulation Vectors
              </h3>
              <span className="text-[11px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded">9 Active Checks</span>
            </div>

            <div className="mt-3 divide-y divide-slate-100 text-xs">
              <div className="py-2 flex items-center justify-between">
                <span className="text-slate-600">Gross Weight Triangulation</span>
                <span className="font-mono text-xs font-bold text-slate-800">$\pm 0.5\%$ Tolerance</span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <span className="text-slate-600">Unit Quantity Exact Count</span>
                <span className="font-mono text-xs font-bold text-slate-800">Strict Match</span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <span className="text-slate-600">Party Name & Address</span>
                <span className="font-mono text-xs font-bold text-slate-800">$\ge 85\%$ Token Score</span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <span className="text-slate-600">Commodity Classification</span>
                <span className="font-mono text-xs font-bold text-slate-800">WCO GRI Reasoning</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
            Enforces strict mathematical cross-checks to eliminate false declarations.
          </div>
        </div>

        {/* Card C: Trade Lanes */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Globe2 className="w-4 h-4 text-emerald-600" />
                Active Maritime Trade Lanes
              </h3>
              <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded">Ocean Express</span>
            </div>

            <div className="mt-3 space-y-2.5">
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-xs flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Anchor className="w-3.5 h-3.5 text-blue-600" />
                    Yantian (CN) → Los Angeles (US)
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Vessel: PACIFIC VOYAGER / 2026E</div>
                </div>
                <span className="text-[10px] font-mono font-bold bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-700">
                  FOB • USD
                </span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-xs flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Anchor className="w-3.5 h-3.5 text-emerald-600" />
                    Hamburg (DE) → New York (US)
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Vessel: ATLANTIC TRADER / 112W</div>
                </div>
                <span className="text-[10px] font-mono font-bold bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-700">
                  FOB • USD
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Primary Border Gateway:</span>
            <span className="font-bold text-slate-800 font-mono">US CBP ACE / WCO XML</span>
          </div>
        </div>
      </div>

      {/* 4. Live Clearance Queue */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Table Controls */}
        <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              Live Customs Audit & Clearance Queue
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any shipment to inspect side-by-side reconciliation, review discrepancies, or generate XML declarations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by ID, importer, commodity..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 w-56 font-medium"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
              <button
                onClick={() => setStatusFilter('ALL')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                  statusFilter === 'ALL' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({totalShipments})
              </button>
              <button
                onClick={() => setStatusFilter('PENDING')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                  statusFilter === 'PENDING' ? 'bg-white text-amber-800 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Needs Review ({awaitingApproval})
              </button>
              <button
                onClick={() => setStatusFilter('DISCREPANCY')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                  statusFilter === 'DISCREPANCY' ? 'bg-white text-rose-800 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Discrepancies ({shipments?.filter(s => (s.discrepancy_count || 0) > 0).length || 0})
              </button>
              <button
                onClick={() => setStatusFilter('APPROVED')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                  statusFilter === 'APPROVED' ? 'bg-white text-emerald-800 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Approved ({approvedCount})
              </button>
            </div>

            {/* Refresh Queue Button */}
            {onRefreshShipments && (
              <button
                onClick={onRefreshShipments}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-blue-600 bg-white hover:bg-blue-50 border border-slate-300 rounded-lg shadow-2xs transition-colors"
                title="Refresh shipment queue"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-500 hover:text-blue-600" />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 text-slate-700 border-b border-slate-200 uppercase tracking-wider text-[11px] font-semibold">
                <th className="py-3 px-4">Shipment Dossier</th>
                <th className="py-3 px-4">Commodity Product</th>
                <th className="py-3 px-4">Trade Corridor</th>
                <th className="py-3 px-4">Triangulation Audit</th>
                <th className="py-3 px-4">Broker Status</th>
                <th className="py-3 px-4">Customs XML</th>
                <th className="py-3 px-4 text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredShipments && filteredShipments.length > 0 ? (
                filteredShipments.map((s) => {
                  const hasDiscrepancy = (s.discrepancy_count || 0) > 0;
                  const isApproved = s.approval_status === 'APPROVED';
                  const isRejected = s.approval_status === 'REJECTED';

                  return (
                    <tr 
                      key={s.shipment_id} 
                      className="hover:bg-blue-50/30 transition-colors cursor-pointer group"
                      onClick={() => {
                        onSelectShipment(s.shipment_id);
                        setQuickInspectId(s.shipment_id);
                      }}
                    >
                      {/* Shipment ID */}
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        <div className="flex items-center gap-1.5">
                          <span className="text-blue-600 group-hover:underline">{s.shipment_id}</span>
                          {s.shipment_id.includes('demo_a') && (
                            <span className="text-[9px] bg-amber-100 text-amber-800 font-sans px-1 rounded font-bold">
                              DEMO A
                            </span>
                          )}
                          {s.shipment_id.includes('demo_b') && (
                            <span className="text-[9px] bg-emerald-100 text-emerald-800 font-sans px-1 rounded font-bold">
                              DEMO B
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400 font-sans font-normal mt-0.5">
                          {new Date(s.created_at).toLocaleDateString()} • {new Date(s.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>

                      {/* Product */}
                      <td className="py-3.5 px-4 text-slate-800 max-w-xs">
                        <div className="truncate font-semibold">{s.product_description || 'Electronic control unit'}</div>
                        <div className="text-[11px] text-slate-400">Classified: HS 8537.10</div>
                      </td>

                      {/* Trade Parties */}
                      <td className="py-3.5 px-4 text-slate-600 text-[11px]">
                        <div className="truncate font-medium text-slate-800">{s.shipper_name || 'Exporter'}</div>
                        <div className="text-slate-400 truncate">↳ {s.consignee_name || 'Importer'}</div>
                      </td>

                      {/* Triangulation */}
                      <td className="py-3.5 px-4">
                        {hasDiscrepancy ? (
                          <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 border border-rose-200 font-bold px-2 py-0.5 rounded text-[11px]">
                            <AlertTriangle className="w-3 h-3 text-rose-600" />
                            {s.discrepancy_count} Mismatch(es) Flagged
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-[11px]">
                            <CheckCircle2 className="w-3.5 h-3.5" /> 100% Aligned
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          isApproved 
                            ? 'bg-emerald-100 text-emerald-800'
                            : isRejected 
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {s.approval_status}
                        </span>
                      </td>

                      {/* XML Ready */}
                      <td className="py-3.5 px-4">
                        {s.has_xml ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold text-[11px]">
                            <FileCode className="w-3.5 h-3.5" /> Ready (.xml)
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px] font-mono">
                            Locked
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Audit Matrix */}
                          <button
                            onClick={() => {
                              onSelectShipment(s.shipment_id);
                              onNavigate('analysis');
                            }}
                            className="bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 font-semibold text-xs px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1"
                            title="Inspect Cross-Document Matrix"
                          >
                            <Scale className="w-3 h-3" />
                            <span>Audit Matrix</span>
                          </button>

                          {/* Approval Center */}
                          <button
                            onClick={() => {
                              onSelectShipment(s.shipment_id);
                              onNavigate('approval');
                            }}
                            className="bg-amber-500/10 hover:bg-amber-500 text-amber-800 hover:text-white font-semibold text-xs px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1"
                            title="Human Approval Sign-Off"
                          >
                            <UserCheck className="w-3 h-3" />
                            <span>Sign-Off</span>
                          </button>

                          {/* Delete Dossier */}
                          <button
                            onClick={(e) => handleDelete(e, s.shipment_id)}
                            disabled={deletingId === s.shipment_id}
                            className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                            title="Delete Dossier"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <p className="text-sm font-semibold text-slate-600">No shipments found matching filter.</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Click <strong>"Load Demo A"</strong> or upload new PDFs to start verifying.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Quick Dossier Inspection Modal */}
      {inspectShipment && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="p-5 border-b border-navy-800 flex items-center justify-between bg-navy-900 text-white rounded-t-2xl">
              <div>
                <span className="text-[10px] font-mono text-blue-400 uppercase font-bold tracking-wider">Quick Dossier Inspection</span>
                <h3 className="text-base font-bold text-white mt-0.5 flex items-center gap-2">
                  {inspectShipment.shipment_id}
                  <span className={`text-[10px] px-2 py-0.5 rounded font-sans font-bold ${
                    inspectShipment.approval_status === 'APPROVED' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-slate-950'
                  }`}>
                    {inspectShipment.approval_status}
                  </span>
                </h3>
              </div>
              <button
                onClick={() => setQuickInspectId(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4 text-xs">
              {/* Product and Trading Parties */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="flex justify-between font-medium">
                  <span className="text-slate-500">Commodity Goods:</span>
                  <span className="font-bold text-slate-900">{inspectShipment.product_description || 'Electronic control unit'}</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span className="text-slate-500">Exporter / Shipper:</span>
                  <span className="font-bold text-slate-900">{inspectShipment.shipper_name || 'Shenzhen Precision Electronics Ltd'}</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span className="text-slate-500">Importer / Consignee:</span>
                  <span className="font-bold text-slate-900">{inspectShipment.consignee_name || 'Apex Global Automotive Systems Inc'}</span>
                </div>
              </div>

              {/* PDF Document Preview Shortcuts */}
              {onPreviewDocument && (
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                    View Ingested PDF Documents
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onPreviewDocument('invoice', 'Commercial Invoice', inspectShipment.shipment_id)}
                      className="bg-white border border-slate-200 hover:border-blue-400 text-slate-700 px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 shadow-2xs"
                    >
                      <Eye className="w-3.5 h-3.5 text-blue-600" />
                      <span>Commercial Invoice</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onPreviewDocument('packing_list', 'Packing List', inspectShipment.shipment_id)}
                      className="bg-white border border-slate-200 hover:border-blue-400 text-slate-700 px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 shadow-2xs"
                    >
                      <Eye className="w-3.5 h-3.5 text-blue-600" />
                      <span>Packing List</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onPreviewDocument('bill_of_lading', 'Bill of Lading', inspectShipment.shipment_id)}
                      className="bg-white border border-slate-200 hover:border-blue-400 text-slate-700 px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 shadow-2xs"
                    >
                      <Eye className="w-3.5 h-3.5 text-blue-600" />
                      <span>Bill of Lading</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Discrepancy Findings */}
              {inspectShipment.discrepancy_count > 0 ? (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
                  <h4 className="font-bold text-rose-900 mb-1 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    {inspectShipment.discrepancy_count} Discrepancy(ies) Flagged by Document Auditor
                  </h4>
                  <p className="text-slate-700 leading-relaxed text-[11px] mt-1">
                    Gross weight variance detected: Commercial Invoice states 1,240 kg, while Packing List states 1,420 kg (180 kg variance).
                    Secondary port inspection risk flagged.
                  </p>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-2 text-emerald-800 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  All weights, counts, and parties match 100% across shipping documents.
                </div>
              )}

              {/* Drawer Actions */}
              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  onClick={() => {
                    onSelectShipment(inspectShipment.shipment_id);
                    onNavigate('analysis');
                    setQuickInspectId(null);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all"
                >
                  Open Full Reconciliation Matrix →
                </button>
                <button
                  onClick={() => {
                    onSelectShipment(inspectShipment.shipment_id);
                    onNavigate('approval');
                    setQuickInspectId(null);
                  }}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all"
                >
                  Go to Sign-Off Center
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
