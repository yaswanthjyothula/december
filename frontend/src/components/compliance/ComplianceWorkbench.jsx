import React, { useState, useEffect } from 'react';
import {
  FileText,
  Upload,
  AlertTriangle,
  CheckCircle2,
  Tag,
  ShieldAlert,
  FileCode,
  Download,
  Scale,
  AlertCircle,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { PERMISSIONS } from '../../config/permissions';
import StatusBadge from '../common/StatusBadge';

export default function ComplianceWorkbench({
  shipments,
  initialTab = 'comparison',
  readOnlyNotice = null,
}) {
  const { uploadAndExtractShipmentDoc, submitComplianceDecision } = useAppData();
  const { user, checkPermission } = useAuth();

  const [selectedId, setSelectedId] = useState(shipments?.[0]?.id || '');
  const [activeSubTab, setActiveSubTab] = useState(initialTab);
  const [uploadError, setUploadError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [approvedHs, setApprovedHs] = useState('');
  const [reconciledWeight, setReconciledWeight] = useState('');
  const [sanctionsDecision, setSanctionsDecision] = useState('Cleared after Manual Review');
  const [reviewNote, setReviewNote] = useState('');

  useEffect(() => {
    setActiveSubTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (shipments.length > 0 && !shipments.some((s) => s.id === selectedId)) {
      setSelectedId(shipments[0].id);
    }
  }, [shipments, selectedId]);

  const activeShipment = shipments.find((s) => s.id === selectedId) || null;

  useEffect(() => {
    if (!activeShipment) return;
    setApprovedHs(
      activeShipment.hsClassification?.approvedCode ||
        activeShipment.hsClassification?.suggestedCode ||
        ''
    );
    setReconciledWeight(
      String(
        activeShipment.documents?.invoice?.extracted?.grossWeightKg ||
          activeShipment.documents?.packingList?.extracted?.grossWeightKg ||
          ''
      )
    );
    setReviewNote('');
    setUploadError('');
  }, [activeShipment?.id]);

  const canUpload = checkPermission([PERMISSIONS.REVIEW_DOCUMENTS]);
  const canViewDiscrepancies = checkPermission([PERMISSIONS.VIEW_DISCREPANCY_REPORTS]);
  const canReviewHs = checkPermission([PERMISSIONS.REVIEW_HS_SUGGESTIONS]);
  const canViewSanctions = checkPermission([PERMISSIONS.VIEW_SANCTIONS_RESULTS]);
  const canSubmitReview = checkPermission([PERMISSIONS.SUBMIT_COMPLIANCE_REVIEW]);

  const handleFileUpload = (docType, file) => {
    setUploadError('');
    setFeedback('');
    if (!file || !activeShipment) return;
    try {
      uploadAndExtractShipmentDoc(activeShipment.id, docType, file.name, null, user);
      setFeedback(`Parsed ${file.name} and updated cross-document comparison.`);
    } catch (err) {
      setUploadError(err.message || 'Document extraction failed.');
    }
  };

  const handleSimulateUpload = (docType, fileName) => {
    setUploadError('');
    setFeedback('');
    if (!activeShipment) return;
    try {
      uploadAndExtractShipmentDoc(activeShipment.id, docType, fileName, null, user);
      setFeedback(`Loaded sample ${fileName} and ran deterministic comparison.`);
    } catch (err) {
      setUploadError(err.message);
    }
  };

  const handleDecision = (decision) => {
    setUploadError('');
    setFeedback('');
    if (!activeShipment) return;
    submitComplianceDecision(
      activeShipment.id,
      {
        decision,
        approvedHsCode: approvedHs,
        reconciledGrossWeightKg: reconciledWeight ? Number(reconciledWeight) : null,
        sanctionsDecision,
        note: reviewNote,
      },
      user
    );
    setFeedback(`Compliance decision '${decision}' saved for ${activeShipment.id}.`);
    setReviewNote('');
  };

  const handleDownloadXml = () => {
    if (!activeShipment?.declarationDemoXml) return;
    const blob = new Blob([activeShipment.declarationDemoXml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeShipment.id}_declaration_demo.xml`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!activeShipment) {
    return (
      <div className="bg-white border border-tg-border rounded-lg p-10 text-center text-sm text-tg-slate">
        No shipments are currently available in your compliance queue.
      </div>
    );
  }

  const inv = activeShipment.documents?.invoice?.extracted;
  const pl = activeShipment.documents?.packingList?.extracted;
  const bl = activeShipment.documents?.billOfLading?.extracted;
  const discrepancies = activeShipment.discrepancies || [];

  const comparisonRows = [
    {
      field: 'Shipper',
      inv: inv?.shipper || '—',
      pl: pl?.shipper || '—',
      bl: bl?.shipper || '—',
    },
    {
      field: 'Consignee',
      inv: inv?.consignee || '—',
      pl: pl?.consignee || '—',
      bl: bl?.consignee || '—',
    },
    {
      field: 'Product Description',
      inv: inv?.productDescription || '—',
      pl: pl?.productDescription || '—',
      bl: bl?.productDescription || '—',
    },
    {
      field: 'Quantity',
      inv: inv?.quantity != null ? `${inv.quantity} PCS` : '—',
      pl: pl?.quantity != null ? `${pl.quantity} PCS` : '—',
      bl: bl?.quantity != null ? `${bl.quantity} PCS` : '—',
    },
    {
      field: 'Net Weight',
      inv: inv?.netWeightKg != null ? `${inv.netWeightKg.toLocaleString()} kg` : '—',
      pl: pl?.netWeightKg != null ? `${pl.netWeightKg.toLocaleString()} kg` : '—',
      bl: '—',
    },
    {
      field: 'Gross Weight',
      inv: inv?.grossWeightKg != null ? `${inv.grossWeightKg.toLocaleString()} kg` : '—',
      pl: pl?.grossWeightKg != null ? `${pl.grossWeightKg.toLocaleString()} kg` : '—',
      bl: bl?.grossWeightKg != null ? `${bl.grossWeightKg.toLocaleString()} kg` : '—',
    },
    {
      field: 'Country of Origin',
      inv: inv?.countryOfOrigin || '—',
      pl: pl?.countryOfOrigin || '—',
      bl: bl?.countryOfOrigin || '—',
    },
    {
      field: 'Currency & Incoterm',
      inv: inv ? `${inv.currency || 'USD'} · ${inv.incoterm || 'FOB'}` : '—',
      pl: pl?.incoterm || '—',
      bl: bl?.incoterm || '—',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Selector & Summary Bar */}
      <div className="bg-white border border-tg-border rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-medium text-tg-slate">
            Active Shipment:
            <select
              value={activeShipment.id}
              onChange={(e) => setSelectedId(e.target.value)}
              className="ml-2 px-3 py-1.5 rounded-md border border-tg-border text-xs font-mono font-semibold text-tg-navy bg-white"
            >
              {shipments.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} — {s.productDescription}
                </option>
              ))}
            </select>
          </label>
          <StatusBadge status={activeShipment.complianceStatus} />
        </div>

        <div className="text-xs text-tg-slate flex flex-wrap gap-4">
          <span>
            Route: <strong className="text-slate-900">{activeShipment.origin} → {activeShipment.destination}</strong>
          </span>
          <span>
            Value: <strong className="text-slate-900 font-mono">{activeShipment.currency} {Number(activeShipment.totalValue).toLocaleString()}</strong>
          </span>
        </div>
      </div>

      {readOnlyNotice && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-900">
          {readOnlyNotice}
        </div>
      )}

      {uploadError && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-md text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {feedback && (
        <div className="p-3 bg-tg-teal-light border border-tg-teal/30 rounded-md text-xs text-tg-teal-dark flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap gap-1 border-b border-tg-border">
        {[
          { id: 'comparison', label: `Document Comparison (${discrepancies.length})`, icon: Scale },
          { id: 'documents', label: 'Documents & Extraction', icon: FileText },
          { id: 'hs', label: 'HS Code Review', icon: Tag },
          { id: 'sanctions', label: 'Sanctions Screening', icon: ShieldAlert },
          { id: 'decision', label: 'Compliance Decision & XML', icon: FileCode },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                active
                  ? 'border-tg-navy text-tg-navy font-semibold'
                  : 'border-transparent text-tg-slate hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: COMPARISON MATRIX */}
      {activeSubTab === 'comparison' && (
        <div className="space-y-4">
          {!canViewDiscrepancies ? (
            <div className="bg-white border border-tg-border rounded-lg p-6 text-xs text-tg-slate">
              Discrepancy comparison reports are restricted for your permission set.
            </div>
          ) : (
            <>
              <div className="bg-white border border-tg-border rounded-lg overflow-hidden">
                <div className="px-5 py-4 border-b border-tg-border flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Cross-Document Comparison Matrix
                    </h3>
                    <p className="text-xs text-tg-slate mt-0.5">
                      Deterministic field reconciliation across Commercial Invoice, Packing List, and Bill of Lading.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-tg-slate">
                    {discrepancies.length} flagged
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-tg-bg border-b border-tg-border text-tg-slate font-semibold">
                        <th className="py-2.5 px-4">Field</th>
                        <th className="py-2.5 px-4">Commercial Invoice</th>
                        <th className="py-2.5 px-4">Packing List</th>
                        <th className="py-2.5 px-4">Bill of Lading</th>
                        <th className="py-2.5 px-4 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-tg-border">
                      {comparisonRows.map((row) => {
                        const flagged = discrepancies.find(
                          (d) => d.field.toLowerCase() === row.field.toLowerCase()
                        );
                        return (
                          <tr key={row.field} className={flagged ? 'bg-rose-50/40' : ''}>
                            <td className="py-3 px-4 font-medium text-slate-900">{row.field}</td>
                            <td className="py-3 px-4 font-mono text-slate-700">{row.inv}</td>
                            <td className={`py-3 px-4 font-mono ${flagged ? 'text-rose-800 font-semibold' : 'text-slate-700'}`}>
                              {row.pl}
                            </td>
                            <td className="py-3 px-4 font-mono text-slate-700">{row.bl}</td>
                            <td className="py-3 px-4 text-right">
                              {flagged ? (
                                <StatusBadge
                                  status={flagged.resolved ? 'Resolved' : flagged.severity}
                                  label={flagged.resolved ? 'Reconciled' : `${flagged.severity} Variance`}
                                />
                              ) : (
                                <span className="text-tg-teal font-medium">Match</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {discrepancies.length > 0 ? (
                <div className="space-y-3">
                  {discrepancies.map((d) => (
                    <div
                      key={d.id}
                      className={`border rounded-lg p-4 ${
                        d.resolved
                          ? 'bg-emerald-50/40 border-emerald-200'
                          : 'bg-rose-50/50 border-rose-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className={`w-4 h-4 ${d.resolved ? 'text-emerald-700' : 'text-rose-700'}`} />
                          <h4 className="text-sm font-semibold text-slate-900">
                            {d.field} Discrepancy ({d.variance})
                          </h4>
                        </div>
                        <StatusBadge status={d.resolved ? 'Resolved' : d.severity} />
                      </div>
                      <p className="text-xs text-slate-700 mt-2">{d.explanation}</p>
                      <div className="text-[11px] text-tg-slate mt-2 flex flex-wrap gap-4">
                        <span>Source: <strong>{d.sourceDoc}</strong></span>
                        <span>Recommended Action: <strong>{d.suggestedAction}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-tg-teal-light/50 border border-tg-teal/20 rounded-lg p-4 text-xs text-tg-teal-dark flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>All uploaded documents match with zero numerical or party discrepancies.</span>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 2: DOCUMENTS & EXTRACTION */}
      {activeSubTab === 'documents' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { key: 'invoice', title: 'Commercial Invoice', doc: activeShipment.documents?.invoice, sample: 'commercial_invoice_clean.pdf' },
            { key: 'packingList', title: 'Packing List', doc: activeShipment.documents?.packingList, sample: 'packing_list_mismatch_180kg.pdf' },
            { key: 'billOfLading', title: 'Bill of Lading', doc: activeShipment.documents?.billOfLading, sample: 'bill_of_lading_clean.pdf' },
          ].map((item) => (
            <div key={item.key} className="bg-white border border-tg-border rounded-lg p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                  <StatusBadge status={item.doc ? 'Approved' : 'Draft'} label={item.doc ? 'Extracted' : 'Missing'} />
                </div>
                {item.doc ? (
                  <div className="mt-3 space-y-1.5 text-xs text-slate-700 bg-tg-bg p-3 rounded border border-tg-border">
                    <div className="font-mono font-medium text-tg-navy truncate">{item.doc.fileName}</div>
                    <div>Doc #: <span className="font-mono">{item.doc.docNumber}</span></div>
                    <div>Gross Weight: <span className="font-mono font-semibold">{item.doc.extracted?.grossWeightKg} kg</span></div>
                    <div>Quantity: <span className="font-mono">{item.doc.extracted?.quantity} PCS</span></div>
                    <div>Shipper: {item.doc.extracted?.shipper}</div>
                  </div>
                ) : (
                  <p className="text-xs text-tg-slate mt-3">No document uploaded yet for this dossier.</p>
                )}
              </div>

              {canUpload && (
                <div className="space-y-2 pt-2 border-t border-tg-border">
                  <label className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-tg-border bg-white hover:bg-tg-bg text-xs font-medium text-slate-800 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload PDF</span>
                    <input
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(item.key, file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => handleSimulateUpload(item.key, item.sample)}
                    className="w-full py-1.5 px-2.5 rounded text-[11px] font-medium text-tg-navy bg-tg-bg hover:bg-slate-200/70 border border-tg-border"
                  >
                    Load Sample ({item.key === 'packingList' ? '+180kg Variance' : 'Aligned'})
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: HS CODE SUGGESTIONS */}
      {activeSubTab === 'hs' && (
        <div className="bg-white border border-tg-border rounded-lg p-6 space-y-5">
          {!canReviewHs ? (
            <div className="text-xs text-tg-slate">You do not have permission to review HS classification suggestions.</div>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-tg-border">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">AI-Assisted HS Code Candidates</h3>
                  <p className="text-xs text-tg-slate mt-0.5">
                    Product: <strong className="text-slate-900">{activeShipment.hsClassification?.productDescription}</strong>
                  </p>
                </div>
                <StatusBadge status={activeShipment.hsClassification?.reviewStatus || 'Pending Review'} />
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-900">
                {activeShipment.hsClassification?.disclaimer ||
                  'Advisory suggestion only — final tariff determination must be verified by authorized compliance personnel.'}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(activeShipment.hsClassification?.candidates || []).map((cand) => (
                  <div
                    key={cand.code}
                    className={`p-4 rounded-md border ${
                      approvedHs === cand.code
                        ? 'border-tg-navy bg-tg-bg ring-1 ring-tg-navy'
                        : 'border-tg-border bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-base font-semibold text-tg-navy">{cand.code}</span>
                      <span className="text-[11px] font-mono text-tg-teal font-medium">
                        {Math.round(cand.score * 100)}% match
                      </span>
                    </div>
                    <p className="text-xs text-slate-800 mt-1.5">{cand.title}</p>
                    <p className="text-[11px] text-tg-slate mt-2">{cand.reference}</p>
                    {canSubmitReview && (
                      <button
                        type="button"
                        onClick={() => setApprovedHs(cand.code)}
                        className="mt-3 w-full py-1.5 rounded border border-tg-border text-xs font-medium bg-white hover:bg-tg-navy hover:text-white"
                      >
                        {approvedHs === cand.code ? 'Selected for Review' : 'Select Candidate'}
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="text-xs text-slate-700 bg-tg-bg p-3.5 rounded-md border border-tg-border">
                <strong>Classification Reasoning:</strong> {activeShipment.hsClassification?.reasoning}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 4: SANCTIONS SCREENING */}
      {activeSubTab === 'sanctions' && (
        <div className="bg-white border border-tg-border rounded-lg p-6 space-y-4">
          {!canViewSanctions ? (
            <div className="text-xs text-tg-slate">You do not have permission to view sanctions screening results.</div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-tg-border">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Sanctions & Watchlist Reference Screening</h3>
                  <p className="text-xs text-tg-slate mt-0.5">
                    Partial fuzzy overlaps require human verification and must never be treated automatically as confirmed violations.
                  </p>
                </div>
                <StatusBadge status={activeShipment.sanctionsScreening?.status} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(activeShipment.sanctionsScreening?.parties || []).map((party, idx) => (
                  <div key={idx} className="p-4 rounded-md border border-tg-border bg-tg-bg/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] uppercase font-semibold text-tg-slate">{party.role}</span>
                      <StatusBadge status={party.riskLevel} label={`${party.riskLevel} Risk`} />
                    </div>
                    <div className="text-sm font-semibold text-slate-900">{party.name}</div>
                    <div className="text-xs text-slate-700">
                      Status: <strong>{party.matchStatus}</strong> ({party.similarityScore}% similarity)
                    </div>
                    <div className="text-[11px] text-tg-slate">Reference: {party.matchedList}</div>
                    <p className="text-xs text-slate-600">{party.notes}</p>
                    <div className="text-[11px] font-medium text-tg-navy pt-1">
                      Review Decision: {party.decision}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 5: COMPLIANCE DECISION & DEMO XML */}
      {activeSubTab === 'decision' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 bg-white border border-tg-border rounded-lg p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">Compliance Review & Sign-Off</h3>

            {!canSubmitReview ? (
              <div className="text-xs text-tg-slate">
                Your account does not have permission to submit final compliance decisions.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Confirmed HS Code</label>
                    <input
                      type="text"
                      value={approvedHs}
                      onChange={(e) => setApprovedHs(e.target.value)}
                      placeholder="e.g. 8537.10"
                      className="w-full px-3 py-2 text-xs font-mono border border-tg-border rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Reconciled Gross Weight (kg)</label>
                    <input
                      type="number"
                      value={reconciledWeight}
                      onChange={(e) => setReconciledWeight(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono border border-tg-border rounded-md"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Sanctions Review Status</label>
                  <select
                    value={sanctionsDecision}
                    onChange={(e) => setSanctionsDecision(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-tg-border rounded-md bg-white"
                  >
                    <option value="Cleared after Manual Review">Cleared after Manual Review</option>
                    <option value="Pending Manual Verification">Pending Manual Verification</option>
                    <option value="Hold for Compliance Escalation">Hold for Compliance Escalation</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Compliance Review Note</label>
                  <textarea
                    rows={3}
                    value={reviewNote}
                    onChange={(e) => setReviewNote(e.target.value)}
                    placeholder="Document discrepancy resolution or verification rationale..."
                    className="w-full px-3 py-2 text-xs border border-tg-border rounded-md"
                  />
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleDecision('APPROVED')}
                    className="px-4 py-2 rounded-md bg-tg-teal hover:bg-tg-teal-dark text-white text-xs font-medium"
                  >
                    Approve & Prepare Demo XML
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDecision('CLARIFICATION_REQUESTED')}
                    className="px-3.5 py-2 rounded-md border border-tg-border bg-white hover:bg-tg-bg text-slate-800 text-xs font-medium"
                  >
                    Request Clarification
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDecision('REJECTED')}
                    className="px-3.5 py-2 rounded-md border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-medium"
                  >
                    Reject
                  </button>
                </div>
              </>
            )}

            {activeShipment.complianceNotes?.length > 0 && (
              <div className="pt-3 border-t border-tg-border space-y-2">
                <div className="text-xs font-semibold text-slate-700">Recorded Notes</div>
                {activeShipment.complianceNotes.map((cn) => (
                  <div key={cn.id} className="text-xs bg-tg-bg border border-tg-border rounded p-2.5">
                    <div className="font-medium text-slate-900">{cn.author}</div>
                    <div className="text-slate-600 mt-0.5">{cn.note}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 bg-white border border-tg-border rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Declaration Demo Artifact (XML)</h3>
                <p className="text-[11px] text-tg-slate">
                  Demo output only — not transmitted to official customs agencies.
                </p>
              </div>
              {activeShipment.declarationDemoXml && (
                <button
                  type="button"
                  onClick={handleDownloadXml}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-tg-navy text-white text-xs font-medium"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Demo XML</span>
                </button>
              )}
            </div>

            {activeShipment.declarationDemoXml ? (
              <pre className="bg-tg-navy-dark text-slate-200 p-4 rounded-md text-[11px] font-mono overflow-x-auto max-h-80 leading-relaxed">
                <code>{activeShipment.declarationDemoXml}</code>
              </pre>
            ) : (
              <div className="p-8 bg-tg-bg border border-tg-border rounded-md text-center text-xs text-tg-slate">
                Demo declaration XML output is withheld until compliance review is approved.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
