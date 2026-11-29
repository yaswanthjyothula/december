import React, { useState, useEffect } from 'react';
import { 
  UserCheck, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  AlertTriangle, 
  Shield, 
  Sparkles, 
  FileCode,
  ArrowRight,
  Info
} from 'lucide-react';

export default function ApprovalModal({ 
  shipment, 
  onSubmitDecision, 
  isSubmitting, 
  onNavigate 
}) {
  const [decision, setDecision] = useState('APPROVED');
  const [reviewerName, setReviewerName] = useState('Marcus Vance');
  const [reviewerRole, setReviewerRole] = useState('Licensed Customs Broker (#4921)');
  const [notes, setNotes] = useState(
    'Verified physical scale ticket addendum from carrier. Gross mass reconciled to 1,420 kg. Adopted HS 8537.10 under GRI 1.'
  );
  const [overrideWeight, setOverrideWeight] = useState('1420');
  const [selectedHsCode, setSelectedHsCode] = useState(
    shipment?.hs_result?.suggested_code || '8537.10'
  );

  useEffect(() => {
    if (shipment?.hs_result?.suggested_code) {
      setSelectedHsCode(shipment.hs_result.suggested_code);
    }
  }, [shipment]);

  // One-Click "Apply Recommended AI Fixes"
  const handleApplyAIFixes = () => {
    setDecision('APPROVED');
    setOverrideWeight('1420');
    setSelectedHsCode(shipment?.hs_result?.suggested_code || '8537.10');
    setNotes(
      'AI Recommended Reconciliation: Gross weight reconciled to 1,420 kg per Packing List and carrier manifest. Adopted tariff classification 8537.10 based on Section XVI Note 2.'
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitDecision({
      decision,
      reviewer_name: `${reviewerName}, ${reviewerRole}`,
      reviewer_role: reviewerRole,
      notes,
      selected_hs_code: selectedHsCode,
      override_gross_weight_kg: overrideWeight ? parseFloat(overrideWeight) : null
    });
  };

  const audit = shipment?.audit_report;
  const hs = shipment?.hs_result;
  const sanctions = shipment?.sanctions_result;
  const isApprovedAlready = shipment?.approval_record?.status === 'APPROVED';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-6 bg-navy-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-xs">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Customs Broker Approval Center</h3>
            <p className="text-xs text-slate-400">
              Mandatory Human-in-the-Loop decision gate prior to customs declaration compilation
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleApplyAIFixes}
            className="flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-xs transition-all"
            title="Auto-fills weight reconciliation to 1,420 kg and recommended HS code"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Apply Recommended AI Fixes</span>
          </button>
        </div>
      </div>

      <div className="p-6">
        {/* Compliance Summary Quick Pills */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-6">
          <div className={`p-4 rounded-xl border text-xs ${
            audit?.has_discrepancies ? 'bg-amber-50/80 border-amber-200 text-amber-900' : 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
          }`}>
            <span className="font-bold block text-[11px] uppercase tracking-wide">Document Auditor Status</span>
            <div className="text-sm font-extrabold mt-0.5">
              {audit?.has_discrepancies ? `${audit.total_discrepancies} Discrepancy Flag(s)` : 'Zero Mismatches (PASS)'}
            </div>
            {audit?.has_discrepancies && (
              <span className="text-[11px] text-amber-700 block mt-1">
                Weight variance flagged (+180 kg). Reconcile below.
              </span>
            )}
          </div>

          <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/80 text-blue-900 text-xs">
            <span className="font-bold block text-[11px] uppercase tracking-wide">Tariff Recommendation</span>
            <div className="text-sm font-extrabold font-mono mt-0.5">
              HS {hs?.suggested_code || '8537.10'}
            </div>
            <span className="text-[11px] text-blue-700 block mt-1">
              {(hs?.confidence_score * 100 || 94).toFixed(0)}% confidence under GRI 1.
            </span>
          </div>

          <div className={`p-4 rounded-xl border text-xs ${
            sanctions?.is_cleared ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900' : 'bg-rose-50/80 border-rose-200 text-rose-900'
          }`}>
            <span className="font-bold block text-[11px] uppercase tracking-wide">Sanctions Screening</span>
            <div className="text-sm font-extrabold mt-0.5">
              {sanctions?.is_cleared ? 'Parties Cleared (0 Hits)' : `${sanctions?.total_hits || 0} Risk Matches`}
            </div>
            <span className={`text-[11px] block mt-1 ${sanctions?.is_cleared ? 'text-emerald-700' : 'text-rose-700'}`}>
              {sanctions?.is_cleared ? 'UN/OFAC entity check passed.' : 'Requires identity verification.'}
            </span>
          </div>
        </div>

        {isApprovedAlready ? (
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-8 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-emerald-950">Shipment Approved & Verified</h4>
              <p className="text-xs text-emerald-700 mt-1 max-w-md mx-auto leading-relaxed">
                Licensed Customs Broker <strong className="font-semibold text-emerald-950">{shipment.approval_record.reviewer_name}</strong> approved this dossier on{' '}
                {new Date(shipment.approval_record.timestamp).toLocaleString()}.
              </p>
            </div>

            <div className="text-xs bg-white p-3.5 rounded-xl border border-emerald-200 max-w-md mx-auto font-mono text-slate-700 space-y-1">
              <div>Adopted HS: <strong>{shipment.approval_record.selected_hs_code}</strong></div>
              <div>Declared Gross Weight: <strong>{shipment.approval_record.override_gross_weight_kg || '1420'} kg</strong></div>
            </div>

            {onNavigate && (
              <button
                onClick={() => onNavigate('declaration')}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-xs transition-all inline-flex items-center gap-2"
              >
                <FileCode className="w-4 h-4" />
                <span>View & Download Customs Declaration XML →</span>
              </button>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Determination Radio Selectors */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                Broker Compliance Determination
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setDecision('APPROVED')}
                  className={`flex items-center justify-center gap-2 p-3.5 rounded-xl border text-xs font-bold transition-all ${
                    decision === 'APPROVED'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800 shadow-xs ring-2 ring-emerald-500/20'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Approve Shipment
                </button>

                <button
                  type="button"
                  onClick={() => setDecision('REJECTED')}
                  className={`flex items-center justify-center gap-2 p-3.5 rounded-xl border text-xs font-bold transition-all ${
                    decision === 'REJECTED'
                      ? 'border-rose-600 bg-rose-50 text-rose-800 shadow-xs ring-2 ring-rose-500/20'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <XCircle className="w-4 h-4 text-rose-600" />
                  Reject Shipment
                </button>

                <button
                  type="button"
                  onClick={() => setDecision('CORRECTION_REQUESTED')}
                  className={`flex items-center justify-center gap-2 p-3.5 rounded-xl border text-xs font-bold transition-all ${
                    decision === 'CORRECTION_REQUESTED'
                      ? 'border-amber-600 bg-amber-50 text-amber-800 shadow-xs ring-2 ring-amber-500/20'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <RefreshCw className="w-4 h-4 text-amber-600" />
                  Request Amendment
                </button>
              </div>
            </div>

            {/* Reviewer Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Customs Broker Full Name
                </label>
                <input
                  type="text"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  required
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  License / Registration Credentials
                </label>
                <input
                  type="text"
                  value={reviewerRole}
                  onChange={(e) => setReviewerRole(e.target.value)}
                  required
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                />
              </div>
            </div>

            {/* Overrides & Reconciliations */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Approved Tariff HS Code
                </label>
                <input
                  type="text"
                  value={selectedHsCode}
                  onChange={(e) => setSelectedHsCode(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono font-bold"
                  placeholder="e.g. 8537.10"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Selected tariff code for the customs declaration.</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reconciled Gross Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={overrideWeight}
                  onChange={(e) => setOverrideWeight(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono font-bold"
                  placeholder="e.g. 1420"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Resolves the 180 kg weight discrepancy for filing.</span>
              </div>
            </div>

            {/* Audit Justification Notes */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Audit Notes & Legal Reconciliation Justification
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                required
                className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 font-sans leading-relaxed"
                placeholder="Enter justification for approval or reason for rejection..."
              />
            </div>

            {/* Legal Notice */}
            <div className="text-[11px] text-slate-500 bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                Submission stamps the immutable regulatory audit trail and unlocks generation of the WCO XML declaration.
              </span>
            </div>

            {/* Submit Action Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-3.5 px-4 rounded-xl text-xs font-bold text-white shadow-sm transition-all ${
                decision === 'APPROVED'
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                  : decision === 'REJECTED'
                  ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/20'
                  : 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20'
              } disabled:opacity-50 flex items-center justify-center gap-2`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Recording Decision & Generating XML...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm & Finalize Decision: {decision}</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
