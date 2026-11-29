import React, { useState, useMemo, useEffect } from 'react';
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

  useEffect(() => {
    if (!inspectShipment) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setQuickInspectId(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inspectShipment]);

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
    <div className="space-y-6">
      {/* TitleBlock Card (Kaizen heading-1 + primary/secondary actions) */}
      <section className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-[70ch]">
          <h1 className="text-[28px] sm:text-[34px] leading-[36px] sm:leading-[42px] font-medium text-kz-text-primary">
            Customs audit and clearance ledger
          </h1>
          <p className="text-[14px] leading-[20px] text-kz-text-secondary mt-2">
            Reconcile Commercial Invoices, Packing Lists, and Bills of Lading before licensed broker sign-off and WCO XML filing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onLoadDemo('DEMO_A_ERROR')}
            disabled={loadingDemo}
            className="min-h-[44px] px-4 py-2 text-[14px] font-medium rounded-md border-2 border-kz-border-default bg-kz-surface-primary text-kz-text-primary hover:border-kz-primary hover:text-kz-primary active:bg-kz-purple-100 transition-colors disabled:opacity-50"
          >
            Demo A (180 kg mismatch)
          </button>
          <button
            type="button"
            onClick={() => onLoadDemo('DEMO_B_CLEAN')}
            disabled={loadingDemo}
            className="min-h-[44px] px-4 py-2 text-[14px] font-medium rounded-md border-2 border-kz-border-default bg-kz-surface-primary text-kz-text-primary hover:border-kz-primary hover:text-kz-primary active:bg-kz-purple-100 transition-colors disabled:opacity-50"
          >
            Demo B (Clean dossier)
          </button>
          <button
            type="button"
            onClick={() => onNavigate('upload')}
            className="min-h-[44px] inline-flex items-center gap-2 px-6 py-3 text-[16px] font-medium rounded-md bg-kz-primary hover:bg-kz-primary-hover active:bg-kz-primary-active text-white transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Upload PDF dossier</span>
          </button>
        </div>
      </section>

      {/* KPI Summary Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md p-4">
          <div className="text-[14px] font-semibold text-kz-text-secondary">Shipments</div>
          <div className="text-[28px] leading-[36px] font-semibold text-kz-text-primary tabular-nums mt-1">
            {totalShipments}
          </div>
          <div className="text-[12px] text-kz-text-secondary mt-1">Tri-document dossiers</div>
        </div>

        <div className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md p-4">
          <div className="text-[14px] font-semibold text-kz-text-secondary">Discrepancies</div>
          <div className="text-[28px] leading-[36px] font-semibold text-kz-red-600 tabular-nums mt-1">
            {discrepanciesDetected}
          </div>
          <div className="text-[12px] text-kz-text-secondary mt-1">Weight & party checks</div>
        </div>

        <div className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md p-4">
          <div className="text-[14px] font-semibold text-kz-text-secondary">Pending sign-off</div>
          <div className="text-[28px] leading-[36px] font-semibold text-kz-yellow-700 tabular-nums mt-1">
            {awaitingApproval}
          </div>
          <div className="text-[12px] text-kz-text-secondary mt-1">Held at approval gate</div>
        </div>

        <div className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md p-4">
          <div className="text-[14px] font-semibold text-kz-text-secondary">Cleared XML</div>
          <div className="text-[28px] leading-[36px] font-semibold text-kz-green-600 tabular-nums mt-1">
            {approvedCount}
          </div>
          <div className="text-[12px] text-kz-text-secondary mt-1">Declarations unlocked</div>
        </div>

        <div className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md p-4 col-span-2 sm:col-span-1">
          <div className="text-[14px] font-semibold text-kz-text-secondary">Sanctions check</div>
          <div className="text-[28px] leading-[36px] font-semibold text-kz-blue-500 tabular-nums mt-1">100%</div>
          <div className="text-[12px] text-kz-text-secondary mt-1">UN & OFAC test list</div>
        </div>
      </section>

      {/* Kaizen Table Container */}
      <section className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md overflow-hidden">
        <div className="p-6 border-b border-kz-border-default flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-[22px] leading-[30px] font-semibold text-kz-text-primary">Clearance queue</h2>
            <p className="text-[14px] leading-[18px] text-kz-text-secondary mt-1">
              Click a row to inspect source PDFs, review discrepancies, or record broker sign-off.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Kaizen SearchField */}
            <div className="relative">
              <Search className="w-4 h-4 text-kz-text-secondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                aria-label="Filter shipments"
                placeholder="Search ID, party, or goods..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="min-h-[44px] pl-10 pr-4 py-2 text-[14px] rounded-md border-2 border-kz-border-default bg-kz-surface-primary text-kz-text-primary focus:border-kz-border-focus w-60"
              />
            </div>

            <div className="inline-flex border-2 border-kz-border-default rounded-md overflow-hidden text-[13px] bg-kz-surface-secondary">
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
                  className={`min-h-[40px] px-3 py-1.5 font-medium border-r last:border-r-0 border-kz-border-default transition-colors ${
                    statusFilter === tab.key
                      ? 'bg-kz-primary text-white'
                      : 'text-kz-text-primary hover:bg-kz-purple-100'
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
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 text-[14px] font-medium text-kz-text-primary bg-kz-surface-primary hover:border-kz-primary hover:text-kz-primary active:bg-kz-purple-100 border-2 border-kz-border-default rounded-md transition-colors"
                title="Refresh shipment queue"
              >
                <RefreshCw className="w-4 h-4" />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-kz-surface-secondary text-kz-text-primary border-b border-kz-border-default text-[14px] leading-6 font-semibold">
                <th className="py-3 px-4">Dossier</th>
                <th className="py-3 px-4">Commodity</th>
                <th className="py-3 px-4">Shipper & Consignee</th>
                <th className="py-3 px-4">Triangulation</th>
                <th className="py-3 px-4">Broker status</th>
                <th className="py-3 px-4">Customs XML</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-kz-border-default text-[14px] leading-6">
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
                      className="bg-kz-surface-primary hover:bg-kz-surface-secondary transition-colors cursor-pointer group"
                    >
                      <td className="py-4 px-4 align-top">
                        <div className="font-mono font-semibold text-kz-primary group-hover:underline">
                          {s.shipment_id}
                        </div>
                        <div className="text-[12px] leading-[18px] text-kz-text-secondary tabular-nums mt-0.5">
                          {new Date(s.created_at).toLocaleDateString()} •{' '}
                          {new Date(s.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>

                      <td className="py-4 px-4 max-w-[220px] align-top">
                        <div className="truncate font-semibold text-kz-text-primary" title={s.product_description || 'Electronic control unit'}>
                          {s.product_description || 'Electronic control unit'}
                        </div>
                        <div className="text-[12px] font-mono text-kz-text-secondary mt-0.5">HS 8537.10</div>
                      </td>

                      <td className="py-4 px-4 align-top max-w-[220px]">
                        <div className="truncate font-medium text-kz-text-primary" title={s.shipper_name || 'Exporter'}>
                          {s.shipper_name || 'Exporter'}
                        </div>
                        <div className="truncate text-[12px] text-kz-text-secondary mt-0.5" title={s.consignee_name || 'Importer'}>
                          to {s.consignee_name || 'Importer'}
                        </div>
                      </td>

                      <td className="py-4 px-4 align-top">
                        {hasDiscrepancy ? (
                          <span className="inline-flex items-center gap-1 bg-kz-red-100 text-kz-red-700 font-semibold px-2.5 py-0.5 rounded-full text-[12px] tabular-nums">
                            <AlertTriangle className="w-3.5 h-3.5 text-kz-red-500" />
                            <span>{s.discrepancy_count} flagged</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-kz-green-100 text-kz-green-700 font-semibold px-2.5 py-0.5 rounded-full text-[12px]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-kz-green-500" />
                            <span>Aligned</span>
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4 align-top">
                        <span
                          className={`inline-block text-[12px] font-semibold px-2.5 py-0.5 rounded-full ${
                            isApproved
                              ? 'bg-kz-green-500 text-white'
                              : isRejected
                              ? 'bg-kz-red-500 text-white'
                              : 'bg-kz-yellow-500 text-kz-gray-600'
                          }`}
                        >
                          {isApproved ? 'Approved' : isRejected ? 'Rejected' : 'Pending'}
                        </span>
                      </td>

                      <td className="py-4 px-4 align-top">
                        {s.has_xml ? (
                          <span className="inline-flex items-center gap-1 text-kz-green-600 font-semibold text-[13px]">
                            <FileCode className="w-4 h-4" /> Ready
                          </span>
                        ) : (
                          <span className="text-kz-text-secondary text-[13px]">Locked</span>
                        )}
                      </td>

                      <td className="py-4 px-4 text-right align-top" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectShipment(s.shipment_id);
                              onNavigate('analysis');
                            }}
                            className="px-3 py-1.5 rounded-md border-2 border-kz-border-default bg-kz-surface-primary hover:border-kz-primary hover:text-kz-primary text-kz-text-primary font-medium text-[13px] transition-colors inline-flex items-center gap-1.5"
                          >
                            <Scale className="w-3.5 h-3.5" />
                            <span>Matrix</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onSelectShipment(s.shipment_id);
                              onNavigate('approval');
                            }}
                            className="px-3 py-1.5 rounded-md bg-kz-purple-100 hover:bg-kz-primary text-kz-primary-hover hover:text-white font-medium text-[13px] transition-colors inline-flex items-center gap-1.5"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Sign off</span>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => handleDelete(e, s.shipment_id)}
                            disabled={deletingId === s.shipment_id}
                            className="p-2 rounded-md text-kz-text-secondary hover:text-kz-red-600 hover:bg-kz-red-100 transition-colors"
                            title="Delete dossier"
                            aria-label={`Delete dossier ${s.shipment_id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 px-6 text-center text-kz-text-secondary">
                    <p className="text-[16px] font-semibold text-kz-text-primary">No shipment dossiers match this filter</p>
                    <p className="text-[14px] text-kz-text-secondary mt-1">
                      Load Demo A or Demo B above, or upload a trio of shipping PDFs to start auditing.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Secondary Cards (Kaizen Data Viz & Reference) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-[18px] leading-6 font-semibold text-kz-text-primary pb-3 border-b border-kz-border-default">
              Risk distribution
            </h3>
            <div className="mt-4 space-y-4 text-[14px]">
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-kz-text-primary">Flagged discrepancies</span>
                  <span className="font-mono font-semibold tabular-nums text-kz-text-primary">{flaggedShipments}</span>
                </div>
                <div className="w-full bg-kz-gray-300 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-kz-viz-unfavorable h-2 rounded-full w-full origin-left transition-transform duration-300 ease-[var(--ease-out)]"
                    style={{ transform: `scaleX(${totalShipments > 0 ? flaggedShipments / totalShipments : 0})` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-kz-text-primary">Approved and cleared</span>
                  <span className="font-mono font-semibold tabular-nums text-kz-text-primary">{approvedCount}</span>
                </div>
                <div className="w-full bg-kz-gray-300 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-kz-viz-favorable h-2 rounded-full w-full origin-left transition-transform duration-300 ease-[var(--ease-out)]"
                    style={{ transform: `scaleX(${totalShipments > 0 ? approvedCount / totalShipments : 0})` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-kz-text-primary">Pending broker sign-off</span>
                  <span className="font-mono font-semibold tabular-nums text-kz-text-primary">{awaitingApproval}</span>
                </div>
                <div className="w-full bg-kz-gray-300 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-kz-warning h-2 rounded-full w-full origin-left transition-transform duration-300 ease-[var(--ease-out)]"
                    style={{ transform: `scaleX(${totalShipments > 0 ? awaitingApproval / totalShipments : 0})` }}
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-kz-border-default text-[12px] text-kz-text-secondary flex justify-between">
            <span>Deterministic audit pass</span>
            <span className="font-mono text-kz-text-primary">&lt; 1.5s</span>
          </div>
        </div>

        <div className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-[18px] leading-6 font-semibold text-kz-text-primary pb-3 border-b border-kz-border-default">
              Reconciliation tolerances
            </h3>
            <dl className="mt-3 divide-y divide-kz-border-default text-[14px]">
              <div className="py-2.5 flex justify-between">
                <dt className="text-kz-text-secondary">Gross mass variance</dt>
                <dd className="font-mono font-semibold text-kz-text-primary tabular-nums">±0.5%</dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-kz-text-secondary">Unit quantity count</dt>
                <dd className="font-mono font-semibold text-kz-text-primary">Exact match</dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-kz-text-secondary">Party token similarity</dt>
                <dd className="font-mono font-semibold text-kz-text-primary tabular-nums">≥85%</dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-kz-text-secondary">Tariff standard</dt>
                <dd className="font-mono font-semibold text-kz-text-primary">WCO GRI</dd>
              </div>
            </dl>
          </div>
          <div className="mt-4 pt-3 border-t border-kz-border-default text-[12px] text-kz-text-secondary">
            Cross-checks Invoice, Packing List, and Bill of Lading before release.
          </div>
        </div>

        <div className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-[18px] leading-6 font-semibold text-kz-text-primary pb-3 border-b border-kz-border-default">
              Active maritime corridors
            </h3>
            <div className="mt-4 space-y-3 text-[14px]">
              <div className="p-3 bg-kz-surface-secondary border border-kz-border-default rounded-md flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-kz-text-primary flex items-center gap-1.5">
                    <Anchor className="w-4 h-4 text-kz-primary shrink-0" />
                    <span>Yantian (CN) to Los Angeles (US)</span>
                  </div>
                  <div className="text-[12px] text-kz-text-secondary mt-0.5 font-mono">PACIFIC VOYAGER / 2026E</div>
                </div>
                <span className="text-[12px] font-mono text-kz-text-primary bg-white px-2 py-0.5 rounded-sm border border-kz-border-default">
                  FOB USD
                </span>
              </div>

              <div className="p-3 bg-kz-surface-secondary border border-kz-border-default rounded-md flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-kz-text-primary flex items-center gap-1.5">
                    <Anchor className="w-4 h-4 text-kz-blue-500 shrink-0" />
                    <span>Hamburg (DE) to New York (US)</span>
                  </div>
                  <div className="text-[12px] text-kz-text-secondary mt-0.5 font-mono">ATLANTIC TRADER / 112W</div>
                </div>
                <span className="text-[12px] font-mono text-kz-text-primary bg-white px-2 py-0.5 rounded-sm border border-kz-border-default">
                  FOB USD
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-kz-border-default text-[12px] text-kz-text-secondary flex justify-between">
            <span>Customs gateway</span>
            <span className="font-mono text-kz-text-primary">US CBP ACE / WCO</span>
          </div>
        </div>
      </section>

      {/* Kaizen Modal (rounded-lg, p-8, backdrop blur 2px) */}
      {inspectShipment && (
        <div
          className="fixed inset-0 z-[1000] bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setQuickInspectId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-inspect-title"
            onClick={(e) => e.stopPropagation()}
            className="kz-modal-enter kz-modal-scroll bg-kz-surface-primary rounded-lg p-8 max-w-[600px] w-full max-h-[90dvh] overflow-y-auto shadow-xl border border-kz-border-default"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-kz-border-default">
              <div>
                <div className="text-[12px] font-semibold text-kz-text-secondary">Dossier summary</div>
                <h2 id="quick-inspect-title" className="text-[22px] leading-[30px] font-semibold text-kz-text-primary font-mono flex items-center gap-3 mt-1">
                  <span>{inspectShipment.shipment_id}</span>
                  <span
                    className={`text-[12px] font-sans font-semibold px-2.5 py-0.5 rounded-full ${
                      inspectShipment.approval_status === 'APPROVED'
                        ? 'bg-kz-green-500 text-white'
                        : 'bg-kz-yellow-500 text-kz-gray-600'
                    }`}
                  >
                    {inspectShipment.approval_status}
                  </span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setQuickInspectId(null)}
                className="p-2 rounded-full text-kz-text-secondary hover:bg-kz-surface-secondary hover:text-kz-text-primary"
                aria-label="Close inspection modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-6 space-y-5 text-[14px]">
              <dl className="bg-kz-surface-secondary border-2 border-kz-border-default rounded-md divide-y divide-kz-border-default">
                <div className="px-4 py-3 flex justify-between gap-4">
                  <dt className="text-kz-text-secondary">Commodity</dt>
                  <dd className="font-semibold text-kz-text-primary text-right">
                    {inspectShipment.product_description || 'Electronic control unit'}
                  </dd>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4">
                  <dt className="text-kz-text-secondary">Shipper / Exporter</dt>
                  <dd className="font-semibold text-kz-text-primary text-right">
                    {inspectShipment.shipper_name || 'Shenzhen Precision Electronics Ltd'}
                  </dd>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4">
                  <dt className="text-kz-text-secondary">Consignee / Importer</dt>
                  <dd className="font-semibold text-kz-text-primary text-right">
                    {inspectShipment.consignee_name || 'Apex Global Automotive Systems Inc'}
                  </dd>
                </div>
              </dl>

              {onPreviewDocument && (
                <div>
                  <div className="text-[14px] font-semibold text-kz-text-primary mb-2">Source shipping documents</div>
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
                        className="bg-kz-surface-primary border-2 border-kz-border-default hover:border-kz-primary hover:text-kz-primary text-kz-text-primary px-3 py-2 rounded-md font-medium text-[13px] inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {inspectShipment.discrepancy_count > 0 ? (
                <div className="bg-kz-red-100 border-2 border-kz-red-500 rounded-md p-4">
                  <div className="font-semibold text-kz-red-700 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-kz-red-500 shrink-0" />
                    <span>
                      {inspectShipment.discrepancy_count}{' '}
                      {inspectShipment.discrepancy_count === 1 ? 'discrepancy' : 'discrepancies'} flagged during audit
                    </span>
                  </div>
                  <p className="text-kz-text-primary leading-relaxed mt-1 text-[13px]">
                    Open the triangulation matrix to compare values across documents before broker sign-off.
                  </p>
                </div>
              ) : (
                <div className="bg-kz-green-100 border-2 border-kz-green-500 rounded-md p-4 flex items-center gap-2 text-kz-green-700 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-kz-green-500 shrink-0" />
                  <span>All weights, unit counts, and trading parties match across shipping documents.</span>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onSelectShipment(inspectShipment.shipment_id);
                    onNavigate('analysis');
                    setQuickInspectId(null);
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-md border-2 border-kz-border-default bg-kz-surface-primary hover:border-kz-primary hover:text-kz-primary text-kz-text-primary font-medium text-[14px] transition-colors"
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
                  className="min-h-[44px] px-6 py-2 rounded-md bg-kz-primary hover:bg-kz-primary-hover active:bg-kz-primary-active text-white font-medium text-[14px] transition-colors"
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
