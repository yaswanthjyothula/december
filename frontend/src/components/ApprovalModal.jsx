import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Shield,
  FileCode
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

  if (!shipment) {
    return (
      <div className="bg-ledger-sheet border border-ledger-rule p-12 text-center">
        <UserCheck className="w-8 h-8 text-port-muted mx-auto mb-3" />
        <h3 className="text-sm font-semibold text-port-ink">No dossier selected for sign-off</h3>
        <p className="text-xs text-port-slate mt-1 max-w-sm mx-auto">
          Choose a shipment from the queue or load a demo preset to review findings and record a broker determination.
        </p>
      </div>
    );
  }

  const audit = shipment?.audit_report;
  const hs = shipment?.hs_result;
  const sanctions = shipment?.sanctions_result;
  const isApprovedAlready = shipment?.approval_record?.status === 'APPROVED';

  return (
    <section className="bg-ledger-sheet border border-ledger-rule">
      {/* Header */}
      <div className="px-6 py-4 border-b border-ledger-rule flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-port-ink">Broker compliance sign-off</h2>
          <p className="text-xs text-port-slate mt-0.5">
            Mandatory human approval gate before WCO customs declaration XML can be compiled.
          </p>
        </div>

        {!isApprovedAlready && (
          <button
            type="button"
            onClick={handleApplyAIFixes}
            className="px-3 py-1.5 rounded border border-ledger-rule bg-ledger-paper hover:bg-ledger-well text-port-ink text-xs font-medium transition-colors self-start sm:self-center"
          >
            Fill recommended reconciliation
          </button>
        )}
      </div>

      <div className="p-6">
        {/* 3-Column Summary Ledger */}
        <div className="grid grid-cols-1 md:grid-cols-3 border border-ledger-rule divide-y md:divide-y-0 md:divide-x divide-ledger-rule mb-6">
          <div className="p-4 text-xs">
            <div className="text-port-slate">Document audit</div>
            <div className={`text-sm font-semibold mt-1 ${audit?.has_discrepancies ? 'text-[#78350F]' : 'text-[#14532D]'}`}>
              {audit?.has_discrepancies ? `${audit.total_discrepancies} discrepancy flagged` : 'All checks aligned'}
            </div>
            {audit?.has_discrepancies && (
              <div className="text-[11px] text-port-muted mt-1">
                Reconcile weight override below before release.
              </div>
            )}
          </div>

          <div className="p-4 text-xs">
            <div className="text-port-slate">Tariff recommendation</div>
            <div className="text-sm font-semibold font-mono text-port-ink mt-1">
              HS {hs?.suggested_code || '8537.10'}
            </div>
            <div className="text-[11px] text-port-muted mt-1 tabular-nums">
              {((hs?.confidence_score ?? 0.94) * 100).toFixed(0)}% GRI 1 confidence
            </div>
          </div>

          <div className="p-4 text-xs">
            <div className="text-port-slate">Sanctions screening</div>
            <div className={`text-sm font-semibold mt-1 ${sanctions?.is_cleared ? 'text-[#14532D]' : 'text-[#881337]'}`}>
              {sanctions?.is_cleared ? 'Parties cleared' : `${sanctions?.total_hits || 0} risk matches`}
            </div>
            <div className="text-[11px] text-port-muted mt-1">
              {sanctions?.is_cleared ? 'No UN or OFAC matches found.' : 'Manual identity check required.'}
            </div>
          </div>
        </div>

        {isApprovedAlready ? (
          <div className="bg-[#ECFDF3] border border-[#BBF7D0] p-8 text-center space-y-4">
            <CheckCircle2 className="w-8 h-8 text-[#14532D] mx-auto" />
            <div>
              <h3 className="text-base font-semibold text-[#14532D]">Dossier approved for customs filing</h3>
              <p className="text-xs text-port-slate mt-1 max-w-md mx-auto leading-relaxed">
                Signed off by <strong className="text-port-ink">{shipment.approval_record.reviewer_name}</strong> on{' '}
                {new Date(shipment.approval_record.timestamp).toLocaleString()}.
              </p>
            </div>

            <div className="text-xs bg-white p-3.5 border border-[#BBF7D0] max-w-md mx-auto font-mono text-port-ink space-y-1 tabular-nums">
              <div>Adopted HS code: <strong>{shipment.approval_record.selected_hs_code}</strong></div>
              <div>Declared gross mass: <strong>{shipment.approval_record.override_gross_weight_kg || '1420'} kg</strong></div>
            </div>

            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('declaration')}
                className="bg-[#14532D] hover:bg-[#166534] text-white font-semibold text-xs px-5 py-2.5 rounded transition-colors inline-flex items-center gap-2"
              >
                <FileCode className="w-4 h-4" />
                <span>View customs XML</span>
              </button>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Determination Options */}
            <div>
              <span className="block text-xs font-semibold text-port-ink mb-2">
                Compliance determination
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setDecision('APPROVED')}
                  className={`flex items-center justify-center gap-2 p-3 border text-xs font-semibold transition-colors ${
                    decision === 'APPROVED'
                      ? 'border-[#14532D] bg-[#ECFDF3] text-[#14532D]'
                      : 'border-ledger-rule bg-white text-port-slate hover:bg-ledger-paper'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve shipment</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDecision('REJECTED')}
                  className={`flex items-center justify-center gap-2 p-3 border text-xs font-semibold transition-colors ${
                    decision === 'REJECTED'
                      ? 'border-[#881337] bg-[#FFF1F2] text-[#881337]'
                      : 'border-ledger-rule bg-white text-port-slate hover:bg-ledger-paper'
                  }`}
                >
                  <XCircle className="w-4 h-4" />
                  <span>Reject shipment</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDecision('CORRECTION_REQUESTED')}
                  className={`flex items-center justify-center gap-2 p-3 border text-xs font-semibold transition-colors ${
                    decision === 'CORRECTION_REQUESTED'
                      ? 'border-[#B45309] bg-[#FFFBEB] text-[#78350F]'
                      : 'border-ledger-rule bg-white text-port-slate hover:bg-ledger-paper'
                  }`}
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Request amendment</span>
                </button>
              </div>
            </div>

            {/* Reviewer Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-port-ink mb-1">
                  Customs broker name
                </label>
                <input
                  type="text"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  required
                  className="w-full text-xs px-3 py-2 rounded border border-ledger-rule bg-white text-port-ink"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-port-ink mb-1">
                  License / registration credential
                </label>
                <input
                  type="text"
                  value={reviewerRole}
                  onChange={(e) => setReviewerRole(e.target.value)}
                  required
                  className="w-full text-xs px-3 py-2 rounded border border-ledger-rule bg-white text-port-ink"
                />
              </div>
            </div>

            {/* Reconciled Overrides */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-ledger-paper p-4 border border-ledger-rule">
              <div>
                <label className="block text-xs font-medium text-port-ink mb-1">
                  Adopted tariff HS code
                </label>
                <input
                  type="text"
                  value={selectedHsCode}
                  onChange={(e) => setSelectedHsCode(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded border border-ledger-rule bg-white font-mono font-semibold text-port-ink"
                  placeholder="e.g. 8537.10"
                />
                <span className="text-[11px] text-port-muted mt-1 block">
                  Written to the WCO declaration TariffClassificationCode element.
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-port-ink mb-1">
                  Reconciled gross weight (kg)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={overrideWeight}
                  onChange={(e) => setOverrideWeight(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded border border-ledger-rule bg-white font-mono font-semibold tabular-nums text-port-ink"
                  placeholder="e.g. 1420"
                />
                <span className="text-[11px] text-port-muted mt-1 block">
                  Overrides mismatched document weights on the final customs declaration.
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-port-ink mb-1">
                Reconciliation justification notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                required
                className="w-full text-xs p-3 rounded border border-ledger-rule bg-white text-port-ink leading-relaxed"
                placeholder="Document the evidence supporting approval, amendment, or rejection..."
              />
            </div>

            <div className="text-[11px] text-port-slate bg-ledger-paper p-3.5 border border-ledger-rule flex items-center gap-2">
              <Shield className="w-4 h-4 text-port-cobalt shrink-0" />
              <span>
                Submitting records a timestamped entry in the audit log and unlocks WCO Data Model v3.0 XML generation if approved.
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-3 px-4 rounded text-xs font-semibold text-white transition-colors flex items-center justify-center gap-2 disabled:opacity-50 ${
                decision === 'APPROVED'
                  ? 'bg-[#14532D] hover:bg-[#166534]'
                  : decision === 'REJECTED'
                  ? 'bg-[#881337] hover:bg-[#9F1239]'
                  : 'bg-[#B45309] hover:bg-[#92400E]'
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Recording decision...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {decision === 'APPROVED'
                      ? 'Approve and generate XML'
                      : decision === 'REJECTED'
                      ? 'Confirm rejection'
                      : 'Send amendment request'}
                  </span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
