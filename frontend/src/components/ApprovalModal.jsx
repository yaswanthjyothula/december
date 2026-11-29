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
      <div className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md p-12 text-center">
        <UserCheck className="w-8 h-8 text-kz-text-secondary mx-auto mb-3" />
        <h1 className="text-[22px] leading-[30px] font-semibold text-kz-text-primary">
          No dossier selected for sign-off
        </h1>
        <p className="text-[14px] text-kz-text-secondary mt-1.5 max-w-md mx-auto">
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
    <section className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md">
      <div className="p-6 border-b border-kz-border-default flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] leading-[30px] font-semibold text-kz-text-primary">
            Broker compliance sign-off
          </h1>
          <p className="text-[14px] text-kz-text-secondary mt-0.5">
            Mandatory human approval gate before WCO customs declaration XML can be compiled.
          </p>
        </div>

        {!isApprovedAlready && (
          <button
            type="button"
            onClick={handleApplyAIFixes}
            className="min-h-[44px] px-4 py-2 rounded-md border-2 border-kz-border-default bg-kz-surface-primary hover:border-kz-primary hover:text-kz-primary active:bg-kz-purple-100 text-kz-text-primary text-[14px] font-medium transition-colors self-start sm:self-center"
          >
            Fill recommended reconciliation
          </button>
        )}
      </div>

      <div className="p-6">
        {/* 3-Column Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="p-4 bg-kz-surface-secondary border-2 border-kz-border-default rounded-md">
            <div className="text-[12px] font-semibold text-kz-text-secondary">Document audit</div>
            <div className={`text-[16px] font-semibold mt-1 ${audit?.has_discrepancies ? 'text-kz-yellow-700' : 'text-kz-green-700'}`}>
              {audit?.has_discrepancies
                ? `${audit.total_discrepancies} ${audit.total_discrepancies === 1 ? 'discrepancy' : 'discrepancies'} flagged`
                : 'All checks aligned'}
            </div>
            {audit?.has_discrepancies && (
              <div className="text-[12px] text-kz-text-secondary mt-1">
                Reconcile weight override below before release.
              </div>
            )}
          </div>

          <div className="p-4 bg-kz-surface-secondary border-2 border-kz-border-default rounded-md">
            <div className="text-[12px] font-semibold text-kz-text-secondary">Tariff recommendation</div>
            <div className="text-[16px] font-semibold font-mono text-kz-text-primary mt-1">
              HS {hs?.suggested_code || '8537.10'}
            </div>
            <div className="text-[12px] text-kz-text-secondary mt-1 tabular-nums">
              {((hs?.confidence_score ?? 0.94) * 100).toFixed(0)}% GRI 1 confidence
            </div>
          </div>

          <div className="p-4 bg-kz-surface-secondary border-2 border-kz-border-default rounded-md">
            <div className="text-[12px] font-semibold text-kz-text-secondary">Sanctions screening</div>
            <div className={`text-[16px] font-semibold mt-1 ${sanctions?.is_cleared ? 'text-kz-green-700' : 'text-kz-red-700'}`}>
              {sanctions?.is_cleared ? 'Parties cleared' : `${sanctions?.total_hits || 0} risk matches`}
            </div>
            <div className="text-[12px] text-kz-text-secondary mt-1">
              {sanctions?.is_cleared ? 'No UN or OFAC matches found.' : 'Manual identity check required.'}
            </div>
          </div>
        </div>

        {isApprovedAlready ? (
          <div className="bg-kz-green-100 border-2 border-kz-green-500 rounded-md p-8 text-center space-y-4">
            <CheckCircle2 className="w-9 h-9 text-kz-green-500 mx-auto" />
            <div>
              <h2 className="text-[22px] leading-[30px] font-semibold text-kz-green-700">
                Dossier approved for customs filing
              </h2>
              <p className="text-[14px] text-kz-text-primary mt-1 max-w-md mx-auto leading-6">
                Signed off by <strong>{shipment.approval_record.reviewer_name}</strong> on{' '}
                {new Date(shipment.approval_record.timestamp).toLocaleString()}.
              </p>
            </div>

            <div className="text-[14px] bg-kz-surface-primary p-4 rounded-md border-2 border-kz-green-500 max-w-md mx-auto font-mono text-kz-text-primary space-y-1 tabular-nums">
              <div>Adopted HS code: <strong>{shipment.approval_record.selected_hs_code}</strong></div>
              <div>Declared gross mass: <strong>{shipment.approval_record.override_gross_weight_kg || '1420'} kg</strong></div>
            </div>

            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('declaration')}
                className="min-h-[44px] bg-kz-green-600 hover:bg-kz-green-700 text-white font-medium text-[15px] px-6 py-2.5 rounded-md transition-colors inline-flex items-center gap-2"
              >
                <FileCode className="w-4 h-4" />
                <span>View customs XML</span>
              </button>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <span className="block text-[14px] font-semibold text-kz-text-primary mb-2">
                Compliance determination
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setDecision('APPROVED')}
                  className={`min-h-[44px] flex items-center justify-center gap-2 p-3 border-2 rounded-md text-[14px] font-semibold transition-colors ${
                    decision === 'APPROVED'
                      ? 'border-kz-green-500 bg-kz-green-100 text-kz-green-700'
                      : 'border-kz-border-default bg-kz-surface-primary text-kz-text-primary hover:border-kz-gray-400'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve shipment</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDecision('REJECTED')}
                  className={`min-h-[44px] flex items-center justify-center gap-2 p-3 border-2 rounded-md text-[14px] font-semibold transition-colors ${
                    decision === 'REJECTED'
                      ? 'border-kz-red-500 bg-kz-red-100 text-kz-red-700'
                      : 'border-kz-border-default bg-kz-surface-primary text-kz-text-primary hover:border-kz-gray-400'
                  }`}
                >
                  <XCircle className="w-4 h-4" />
                  <span>Reject shipment</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDecision('CORRECTION_REQUESTED')}
                  className={`min-h-[44px] flex items-center justify-center gap-2 p-3 border-2 rounded-md text-[14px] font-semibold transition-colors ${
                    decision === 'CORRECTION_REQUESTED'
                      ? 'border-kz-yellow-500 bg-kz-yellow-100 text-kz-yellow-700'
                      : 'border-kz-border-default bg-kz-surface-primary text-kz-text-primary hover:border-kz-gray-400'
                  }`}
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Request amendment</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="broker-name" className="block text-[14px] font-semibold text-kz-text-primary mb-2">
                  Customs broker name
                </label>
                <input
                  id="broker-name"
                  type="text"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  required
                  className="w-full min-h-[44px] text-[16px] px-4 py-2.5 rounded-md border-2 border-kz-border-default bg-kz-surface-primary text-kz-text-primary focus:border-kz-border-focus"
                />
              </div>

              <div>
                <label htmlFor="broker-role" className="block text-[14px] font-semibold text-kz-text-primary mb-2">
                  License / registration credential
                </label>
                <input
                  id="broker-role"
                  type="text"
                  value={reviewerRole}
                  onChange={(e) => setReviewerRole(e.target.value)}
                  required
                  className="w-full min-h-[44px] text-[16px] px-4 py-2.5 rounded-md border-2 border-kz-border-default bg-kz-surface-primary text-kz-text-primary focus:border-kz-border-focus"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-kz-surface-secondary p-6 rounded-md border-2 border-kz-border-default">
              <div>
                <label htmlFor="hs-code-input" className="block text-[14px] font-semibold text-kz-text-primary mb-2">
                  Adopted tariff HS code
                </label>
                <input
                  id="hs-code-input"
                  type="text"
                  value={selectedHsCode}
                  onChange={(e) => setSelectedHsCode(e.target.value)}
                  className="w-full min-h-[44px] text-[16px] px-4 py-2.5 rounded-md border-2 border-kz-border-default bg-kz-surface-primary font-mono font-semibold text-kz-text-primary focus:border-kz-border-focus"
                  placeholder="e.g. 8537.10"
                />
                <span className="text-[12px] text-kz-text-secondary mt-1.5 block">
                  Written to the WCO declaration TariffClassificationCode element.
                </span>
              </div>

              <div>
                <label htmlFor="weight-override-input" className="block text-[14px] font-semibold text-kz-text-primary mb-2">
                  Reconciled gross weight (kg)
                </label>
                <input
                  id="weight-override-input"
                  type="number"
                  step="0.01"
                  value={overrideWeight}
                  onChange={(e) => setOverrideWeight(e.target.value)}
                  className="w-full min-h-[44px] text-[16px] px-4 py-2.5 rounded-md border-2 border-kz-border-default bg-kz-surface-primary font-mono font-semibold tabular-nums text-kz-text-primary focus:border-kz-border-focus"
                  placeholder="e.g. 1420"
                />
                <span className="text-[12px] text-kz-text-secondary mt-1.5 block">
                  Overrides mismatched document weights on the final customs declaration.
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="audit-notes" className="block text-[14px] font-semibold text-kz-text-primary mb-2">
                Reconciliation justification notes
              </label>
              <textarea
                id="audit-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                required
                className="w-full min-h-[96px] text-[16px] p-4 rounded-md border-2 border-kz-border-default bg-kz-surface-primary text-kz-text-primary leading-6 focus:border-kz-border-focus"
                placeholder="Document the evidence supporting approval, amendment, or rejection..."
              />
            </div>

            <div className="text-[14px] text-kz-text-primary bg-kz-info-light p-4 rounded-md border-2 border-kz-blue-500 flex items-center gap-3">
              <Shield className="w-5 h-5 text-kz-blue-500 shrink-0" />
              <span>
                Submitting records a timestamped entry in the audit log and unlocks WCO Data Model v3.0 XML generation if approved.
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full min-h-[48px] py-3 px-6 rounded-md text-[16px] font-medium text-white transition-colors flex items-center justify-center gap-2 disabled:opacity-50 ${
                decision === 'APPROVED'
                  ? 'bg-kz-primary hover:bg-kz-primary-hover active:bg-kz-primary-active'
                  : decision === 'REJECTED'
                  ? 'bg-kz-red-500 hover:bg-kz-red-600'
                  : 'bg-kz-yellow-600 hover:bg-kz-yellow-700'
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Recording decision...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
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
