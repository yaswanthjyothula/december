import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  UserCheck,
  CheckCircle2,
  PlusCircle,
  Search,
  Anchor,
  Scale,
  Eye,
  FileCode,
  X,
  Trash2,
  RefreshCw
} from 'lucide-react';
import { deleteShipment } from '../api';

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

  const totalShipments = shipments?.length || 0;
  const awaitingApproval = shipments?.filter((s) => s.approval_status === 'PENDING').length || 0;
  const approvedCount = shipments?.filter((s) => s.approval_status === 'APPROVED').length || 0;
  const discrepanciesDetected = shipments?.reduce((acc, s) => acc + (s.discrepancy_count || 0), 0) || 0;
  const flaggedShipments = shipments?.filter((s) => (s.discrepancy_count || 0) > 0).length || 0;

  const filteredShipments = useMemo(() => {
    if (!shipments) return [];
    return shipments.filter((s) => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        s.shipment_id.toLowerCase().includes(q) ||
        (s.product_description && s.product_description.toLowerCase().includes(q)) ||
        (s.shipper_name && s.shipper_name.toLowerCase().includes(q)) ||
        (s.consignee_name && s.consignee_name.toLowerCase().includes(q));

      if (!matchesSearch) return false;

      if (statusFilter === 'ALL') return true;
      if (statusFilter === 'PENDING') return s.approval_status === 'PENDING';
      if (statusFilter === 'APPROVED') return s.approval_status === 'APPROVED';
      if (statusFilter === 'DISCREPANCY') return (s.discrepancy_count || 0) > 0;
      return true;
    });
  }, [shipments, searchTerm, statusFilter]);

  const inspectShipment = useMemo(() => {
    if (!quickInspectId) return null;
    if (activeShipment && activeShipment.shipment_id === quickInspectId) {
      return activeShipment;
    }
    return shipments?.find((s) => s.shipment_id === quickInspectId) || null;
  }, [quickInspectId, activeShipment, shipments]);

  const handleDelete = async (e, shipmentId) => {
    e.stopPropagation();
    if (!window.confirm(`Delete shipment dossier ${shipmentId}?`)) return;

    setDeletingId(shipmentId);
    try {
      await deleteShipment(shipmentId);
      if (quickInspectId === shipmentId) setQuickInspectId(null);
      if (onRefreshShipments) onRefreshShipments();
    } catch (err) {
      alert('Could not delete shipment: ' + (err.response?.data?.detail || err.message));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Page Header & Actions */}
      <section className="bg-ledger-sheet border border-ledger-rule px-6 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="max-w-[70ch]">
          <h1 className="text-xl font-semibold tracking-tight text-port-ink">
            Customs audit and clearance ledger
          </h1>
          <p className="text-xs text-port-slate mt-1 leading-relaxed">
            Reconcile Commercial Invoices, Packing Lists, and Bills of Lading before broker sign-off and WCO XML filing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onLoadDemo('DEMO_A_ERROR')}
            disabled={loadingDemo}
            className="px-3 py-2 text-xs font-medium rounded border border-[#FDE68A] bg-[#FFFBEB] text-[#78350F] hover:bg-[#FEF3C7] transition-colors disabled:opacity-50"
          >
            Load Demo A (180 kg mismatch)
          </button>
          <button
            type="button"
            onClick={() => onLoadDemo('DEMO_B_CLEAN')}
            disabled={loadingDemo}
            className="px-3 py-2 text-xs font-medium rounded border border-[#BBF7D0] bg-[#ECFDF3] text-[#14532D] hover:bg-[#DCFCE7] transition-colors disabled:opacity-50"
          >
            Load Demo B (Clean dossier)
          </button>
          <button
            type="button"
            onClick={() => onNavigate('upload')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded bg-port-cobalt hover:bg-port-cobaltHover text-white transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Upload PDF dossier</span>
          </button>
        </div>
      </section>

      {/* Unified KPI Ledger Strip */}
      <section className="bg-ledger-sheet border border-ledger-rule grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-ledger-rule">
        <div className="px-5 py-4">
          <div className="text-xs text-port-slate">Shipments on ledger</div>
          <div className="text-2xl font-semibold text-port-ink tabular-nums mt-1">{totalShipments}</div>
          <div className="text-[11px] text-port-muted mt-0.5">Tri-document dossiers</div>
        </div>

        <div className="px-5 py-4">
          <div className="text-xs text-port-slate">Discrepancies flagged</div>
          <div className="text-2xl font-semibold text-[#881337] tabular-nums mt-1">{discrepanciesDetected}</div>
          <div className="text-[11px] text-port-muted mt-0.5">Weight, count, and party checks</div>
        </div>

        <div className="px-5 py-4">
          <div className="text-xs text-port-slate">Awaiting broker sign-off</div>
          <div className="text-2xl font-semibold text-[#78350F] tabular-nums mt-1">{awaitingApproval}</div>
          <div className="text-[11px] text-port-muted mt-0.5">Held at approval gate</div>
        </div>

        <div className="px-5 py-4">
          <div className="text-xs text-port-slate">Cleared declarations</div>
          <div className="text-2xl font-semibold text-[#14532D] tabular-nums mt-1">{approvedCount}</div>
          <div className="text-[11px] text-port-muted mt-0.5">WCO XML unlocked</div>
        </div>

        <div className="px-5 py-4 col-span-2 sm:col-span-1">
          <div className="text-xs text-port-slate">Sanctions screening</div>
          <div className="text-2xl font-semibold text-port-ink tabular-nums mt-1">100%</div>
          <div className="text-[11px] text-port-muted mt-0.5">UN & OFAC demo list</div>
        </div>
      </section>

      {/* Centerpiece: Live Clearance Queue */}
      <section className="bg-ledger-sheet border border-ledger-rule">
        <div className="px-6 py-4 border-b border-ledger-rule flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-port-ink">Clearance queue</h2>
            <p className="text-xs text-port-slate mt-0.5">
              Select a dossier to preview source PDFs, inspect triangulation discrepancies, or record broker sign-off.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-port-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter by ID, party, or goods..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs rounded border border-ledger-rule bg-ledger-paper focus:bg-white w-56 text-port-ink placeholder:text-port-muted"
              />
            </div>

            <div className="inline-flex border border-ledger-rule rounded overflow-hidden text-xs bg-ledger-paper">
              {[
                { key: 'ALL', label: `All (${totalShipments})` },
                { key: 'PENDING', label: `Needs review (${awaitingApproval})` },
                { key: 'DISCREPANCY', label: `Flagged (${flaggedShipments})` },
                { key: 'APPROVED', label: `Approved (${approvedCount})` }
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`px-2.5 py-1.5 font-medium border-r last:border-r-0 border-ledger-rule transition-colors ${
                    statusFilter === tab.key
                      ? 'bg-port-ink text-white'
                      : 'text-port-slate hover:text-port-ink hover:bg-ledger-well'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {onRefreshShipments && (
              <button
                type="button"
                onClick={onRefreshShipments}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-port-ink bg-ledger-paper hover:bg-ledger-well border border-ledger-rule rounded transition-colors"
                title="Refresh shipment queue"
              >
                <RefreshCw className="w-3.5 h-3.5 text-port-slate" />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-ledger-paper text-port-slate border-b border-ledger-rule font-semibold">
                <th className="py-2.5 px-4">Dossier</th>
                <th className="py-2.5 px-4">Commodity</th>
                <th className="py-2.5 px-4">Shipper & Consignee</th>
                <th className="py-2.5 px-4">Triangulation</th>
                <th className="py-2.5 px-4">Broker status</th>
                <th className="py-2.5 px-4">Customs XML</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ledger-rule">
              {filteredShipments && filteredShipments.length > 0 ? (
                filteredShipments.map((s) => {
                  const hasDiscrepancy = (s.discrepancy_count || 0) > 0;
                  const isApproved = s.approval_status === 'APPROVED';
                  const isRejected = s.approval_status === 'REJECTED';

                  return (
                    <tr
                      key={s.shipment_id}
                      onClick={() => {
                        onSelectShipment(s.shipment_id);
                        setQuickInspectId(s.shipment_id);
                      }}
                      className="hover:bg-ledger-paper/70 transition-colors cursor-pointer group"
                    >
                      <td className="py-3 px-4 align-top">
                        <div className="flex items-center gap-1.5 font-mono font-semibold text-port-cobalt group-hover:underline">
                          <span>{s.shipment_id}</span>
                        </div>
                        <div className="text-[11px] text-port-muted tabular-nums mt-0.5">
                          {new Date(s.created_at).toLocaleDateString()} •{' '}
                          {new Date(s.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>

                      <td className="py-3 px-4 max-w-xs align-top">
                        <div className="truncate font-medium text-port-ink">
                          {s.product_description || 'Electronic control unit'}
                        </div>
                        <div className="text-[11px] font-mono text-port-muted mt-0.5">HS 8537.10</div>
                      </td>

                      <td className="py-3 px-4 text-port-slate align-top max-w-xs">
                        <div className="truncate font-medium text-port-ink">{s.shipper_name || 'Exporter'}</div>
                        <div className="truncate text-[11px] text-port-muted mt-0.5">
                          to {s.consignee_name || 'Importer'}
                        </div>
                      </td>

                      <td className="py-3 px-4 align-top">
                        {hasDiscrepancy ? (
                          <span className="inline-flex items-center gap-1 bg-[#FFF1F2] text-[#881337] border border-[#FECDD3] font-medium px-2 py-0.5 rounded text-[11px] tabular-nums">
                            <AlertTriangle className="w-3 h-3" />
                            {s.discrepancy_count} flagged
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#14532D] font-medium text-[11px]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Aligned
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 align-top">
                        <span
                          className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded border ${
                            isApproved
                              ? 'bg-[#ECFDF3] text-[#14532D] border-[#BBF7D0]'
                              : isRejected
                              ? 'bg-[#FFF1F2] text-[#881337] border-[#FECDD3]'
                              : 'bg-[#FFFBEB] text-[#78350F] border-[#FDE68A]'
                          }`}
                        >
                          {isApproved ? 'Approved' : isRejected ? 'Rejected' : 'Pending'}
                        </span>
                      </td>

                      <td className="py-3 px-4 align-top">
                        {s.has_xml ? (
                          <span className="inline-flex items-center gap-1 text-[#14532D] font-medium text-[11px]">
                            <FileCode className="w-3.5 h-3.5" /> Ready
                          </span>
                        ) : (
                          <span className="text-port-muted text-[11px]">Locked</span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right align-top" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectShipment(s.shipment_id);
                              onNavigate('analysis');
                            }}
                            className="px-2.5 py-1 rounded border border-ledger-rule bg-white hover:bg-ledger-paper text-port-ink font-medium text-xs transition-colors inline-flex items-center gap-1"
                          >
                            <Scale className="w-3 h-3 text-port-slate" />
                            <span>Matrix</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onSelectShipment(s.shipment_id);
                              onNavigate('approval');
                            }}
                            className="px-2.5 py-1 rounded border border-[#FDE68A] bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#78350F] font-medium text-xs transition-colors inline-flex items-center gap-1"
                          >
                            <UserCheck className="w-3 h-3" />
                            <span>Sign off</span>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => handleDelete(e, s.shipment_id)}
                            disabled={deletingId === s.shipment_id}
                            className="p-1.5 rounded text-port-muted hover:text-[#881337] hover:bg-[#FFF1F2] transition-colors"
                            title="Delete dossier"
                            aria-label={`Delete dossier ${s.shipment_id}`}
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
                  <td colSpan={7} className="py-12 px-4 text-center text-port-slate">
                    <p className="text-sm font-medium text-port-ink">No shipment dossiers match this filter</p>
                    <p className="text-xs text-port-muted mt-1">
                      Load Demo A or Demo B above, or upload a trio of shipping PDFs to start auditing.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Secondary Reference Band: Rules & Corridors */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-ledger-sheet border border-ledger-rule p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-port-ink pb-2.5 border-b border-ledger-rule">
              Risk distribution
            </h3>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-port-slate">Flagged discrepancies</span>
                  <span className="font-mono font-medium tabular-nums text-port-ink">{flaggedShipments}</span>
                </div>
                <div className="w-full bg-ledger-well h-1.5">
                  <div
                    className="bg-[#991B1B] h-1.5 transition-all"
                    style={{ width: `${totalShipments > 0 ? (flaggedShipments / totalShipments) * 100 : 0}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-port-slate">Approved and cleared</span>
                  <span className="font-mono font-medium tabular-nums text-port-ink">{approvedCount}</span>
                </div>
                <div className="w-full bg-ledger-well h-1.5">
                  <div
                    className="bg-[#166534] h-1.5 transition-all"
                    style={{ width: `${totalShipments > 0 ? (approvedCount / totalShipments) * 100 : 0}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-port-slate">Pending broker sign-off</span>
                  <span className="font-mono font-medium tabular-nums text-port-ink">{awaitingApproval}</span>
                </div>
                <div className="w-full bg-ledger-well h-1.5">
                  <div
                    className="bg-[#B45309] h-1.5 transition-all"
                    style={{ width: `${totalShipments > 0 ? (awaitingApproval / totalShipments) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-ledger-rule text-[11px] text-port-muted flex justify-between">
            <span>Deterministic audit pass</span>
            <span className="font-mono text-port-ink">&lt; 1.5s</span>
          </div>
        </div>

        <div className="bg-ledger-sheet border border-ledger-rule p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-port-ink pb-2.5 border-b border-ledger-rule">
              Reconciliation tolerances
            </h3>
            <dl className="mt-3 divide-y divide-ledger-rule text-xs">
              <div className="py-2 flex justify-between">
                <dt className="text-port-slate">Gross mass variance</dt>
                <dd className="font-mono font-medium text-port-ink tabular-nums">±0.5%</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-port-slate">Unit quantity count</dt>
                <dd className="font-mono font-medium text-port-ink">Exact match</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-port-slate">Party token similarity</dt>
                <dd className="font-mono font-medium text-port-ink tabular-nums">≥85%</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-port-slate">Tariff standard</dt>
                <dd className="font-mono font-medium text-port-ink">WCO GRI</dd>
              </div>
            </dl>
          </div>
          <div className="mt-4 pt-3 border-t border-ledger-rule text-[11px] text-port-muted">
            Cross-checks Invoice, Packing List, and Bill of Lading before release.
          </div>
        </div>

        <div className="bg-ledger-sheet border border-ledger-rule p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-port-ink pb-2.5 border-b border-ledger-rule">
              Active maritime corridors
            </h3>
            <div className="mt-3 space-y-2.5 text-xs">
              <div className="p-3 bg-ledger-paper border border-ledger-rule flex items-center justify-between gap-2">
                <div>
                  <div className="font-medium text-port-ink flex items-center gap-1.5">
                    <Anchor className="w-3.5 h-3.5 text-port-cobalt shrink-0" />
                    <span>Yantian (CN) to Los Angeles (US)</span>
                  </div>
                  <div className="text-[11px] text-port-muted mt-0.5 font-mono">PACIFIC VOYAGER / 2026E</div>
                </div>
                <span className="text-[11px] font-mono text-port-slate bg-white px-2 py-0.5 border border-ledger-rule">
                  FOB USD
                </span>
              </div>

              <div className="p-3 bg-ledger-paper border border-ledger-rule flex items-center justify-between gap-2">
                <div>
                  <div className="font-medium text-port-ink flex items-center gap-1.5">
                    <Anchor className="w-3.5 h-3.5 text-port-slate shrink-0" />
                    <span>Hamburg (DE) to New York (US)</span>
                  </div>
                  <div className="text-[11px] text-port-muted mt-0.5 font-mono">ATLANTIC TRADER / 112W</div>
                </div>
                <span className="text-[11px] font-mono text-port-slate bg-white px-2 py-0.5 border border-ledger-rule">
                  FOB USD
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-ledger-rule text-[11px] text-port-muted flex justify-between">
            <span>Customs gateway</span>
            <span className="font-mono text-port-ink">US CBP ACE / WCO</span>
          </div>
        </div>
      </section>

      {/* Quick Dossier Inspection Modal */}
      {inspectShipment && (
        <div className="fixed inset-0 z-50 bg-port-ink/60 flex items-center justify-center p-4">
          <div className="bg-ledger-sheet border border-ledger-rule max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-lg">
            <div className="px-5 py-4 bg-port-ink text-white flex items-center justify-between border-b border-[#1E3250]">
              <div>
                <div className="text-[11px] text-[#9FB0C7]">Dossier summary</div>
                <h3 className="text-base font-semibold font-mono flex items-center gap-2.5 mt-0.5">
                  <span>{inspectShipment.shipment_id}</span>
                  <span
                    className={`text-[11px] font-sans font-medium px-2 py-0.5 rounded ${
                      inspectShipment.approval_status === 'APPROVED'
                        ? 'bg-[#166534] text-white'
                        : 'bg-[#B45309] text-white'
                    }`}
                  >
                    {inspectShipment.approval_status}
                  </span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQuickInspectId(null)}
                className="p-1.5 rounded text-[#9FB0C7] hover:text-white hover:bg-[#1E3250]"
                aria-label="Close inspection modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <dl className="bg-ledger-paper border border-ledger-rule divide-y divide-ledger-rule">
                <div className="px-4 py-2.5 flex justify-between gap-4">
                  <dt className="text-port-slate">Commodity</dt>
                  <dd className="font-medium text-port-ink text-right">
                    {inspectShipment.product_description || 'Electronic control unit'}
                  </dd>
                </div>
                <div className="px-4 py-2.5 flex justify-between gap-4">
                  <dt className="text-port-slate">Shipper / Exporter</dt>
                  <dd className="font-medium text-port-ink text-right">
                    {inspectShipment.shipper_name || 'Shenzhen Precision Electronics Ltd'}
                  </dd>
                </div>
                <div className="px-4 py-2.5 flex justify-between gap-4">
                  <dt className="text-port-slate">Consignee / Importer</dt>
                  <dd className="font-medium text-port-ink text-right">
                    {inspectShipment.consignee_name || 'Apex Global Automotive Systems Inc'}
                  </dd>
                </div>
              </dl>

              {onPreviewDocument && (
                <div>
                  <div className="text-xs font-medium text-port-slate mb-2">Source shipping documents</div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      ['invoice', 'Commercial Invoice'],
                      ['packing_list', 'Packing List'],
                      ['bill_of_lading', 'Bill of Lading']
                    ].map(([docType, label]) => (
                      <button
                        key={docType}
                        type="button"
                        onClick={() => onPreviewDocument(docType, label, inspectShipment.shipment_id)}
                        className="bg-white border border-ledger-rule hover:border-port-cobalt text-port-ink px-3 py-1.5 rounded font-medium inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5 text-port-cobalt" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {inspectShipment.discrepancy_count > 0 ? (
                <div className="bg-[#FFF1F2] border border-[#FECDD3] p-4">
                  <div className="font-semibold text-[#881337] flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    <span>{inspectShipment.discrepancy_count} discrepancy flagged during audit</span>
                  </div>
                  <p className="text-port-slate leading-relaxed mt-1">
                    Open the full triangulation matrix to compare values across the Invoice, Packing List, and Bill of Lading before broker sign-off.
                  </p>
                </div>
              ) : (
                <div className="bg-[#ECFDF3] border border-[#BBF7D0] p-4 flex items-center gap-2 text-[#14532D] font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>All weights, unit counts, and trading parties match across shipping documents.</span>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSelectShipment(inspectShipment.shipment_id);
                    onNavigate('analysis');
                    setQuickInspectId(null);
                  }}
                  className="bg-port-cobalt hover:bg-port-cobaltHover text-white font-semibold px-4 py-2 rounded transition-colors"
                >
                  Open triangulation matrix
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectShipment(inspectShipment.shipment_id);
                    onNavigate('approval');
                    setQuickInspectId(null);
                  }}
                  className="bg-port-ink hover:bg-[#192F4F] text-white font-semibold px-4 py-2 rounded transition-colors"
                >
                  Open Broker Sign-Off
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
