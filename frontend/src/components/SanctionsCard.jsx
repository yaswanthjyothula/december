import React from 'react';
import { ShieldCheck, ShieldAlert, AlertTriangle, CheckCircle2, AlertCircle, History } from 'lucide-react';

export default function SanctionsCard({ sanctionsResult, onNavigate }) {
  if (!sanctionsResult) {
    return (
      <div className="bg-ledger-sheet border border-ledger-rule p-12 text-center text-xs text-port-slate">
        Run document analysis to initiate sanctions and embargo screening.
      </div>
    );
  }

  const isCleared = sanctionsResult.is_cleared;

  const renderPartyBox = (roleLabel, partyName, hits) => {
    const hasHits = hits && hits.length > 0;
    return (
      <div className="p-4 border border-ledger-rule bg-ledger-paper/60">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-port-slate">{roleLabel}</span>
          {hasHits ? (
            <span className="text-[11px] font-semibold bg-[#FFF1F2] text-[#881337] border border-[#FECDD3] px-2 py-0.5 rounded">
              Risk match
            </span>
          ) : (
            <span className="text-[11px] font-semibold bg-[#ECFDF3] text-[#14532D] border border-[#BBF7D0] px-2 py-0.5 rounded">
              Cleared
            </span>
          )}
        </div>

        <div className="text-sm font-semibold text-port-ink">{partyName || 'N/A'}</div>

        {hasHits ? (
          <div className="mt-3 space-y-2">
            {hits.map((hit, i) => (
              <div key={i} className="p-3 bg-white border border-[#FECDD3] text-xs">
                <div className="flex items-center justify-between font-semibold text-[#881337]">
                  <span>Matched: {hit.matched_entity}</span>
                  <span className="font-mono tabular-nums bg-[#FFF1F2] px-1.5 py-0.5 rounded text-[11px]">
                    {hit.similarity_score}% match
                  </span>
                </div>
                <p className="text-[11px] text-port-slate mt-1 leading-relaxed">{hit.reason}</p>
                <div className="text-[11px] text-port-muted mt-1 font-mono">Program: {hit.program}</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-port-slate mt-2">
            No fuzzy or exact matches against the denied party reference list.
          </p>
        )}
      </div>
    );
  };

  return (
    <section className="bg-ledger-sheet border border-ledger-rule">
      {/* Header */}
      <div className="px-6 py-4 border-b border-ledger-rule flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          {isCleared ? (
            <ShieldCheck className="w-5 h-5 text-[#14532D] shrink-0 mt-0.5" />
          ) : (
            <ShieldAlert className="w-5 h-5 text-[#881337] shrink-0 mt-0.5" />
          )}
          <div>
            <h2 className="text-base font-semibold text-port-ink">Sanctions and denied party screening</h2>
            <p className="text-xs text-port-slate mt-0.5">
              Screened against synthetic UN Security Council and OFAC SDN test datasets
            </p>
          </div>
        </div>

        <div>
          {isCleared ? (
            <span className="inline-flex items-center gap-1.5 bg-[#ECFDF3] text-[#14532D] border border-[#BBF7D0] px-3 py-1 rounded text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Parties cleared</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 bg-[#FFF1F2] text-[#881337] border border-[#FECDD3] px-3 py-1 rounded text-xs font-semibold">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Potential match flagged</span>
            </span>
          )}
        </div>
      </div>

      <div className="p-6 space-y-5">
        <div className="bg-[#FFFBEB] border border-[#FDE68A] p-3.5 text-xs text-[#78350F] flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="leading-relaxed max-w-[75ch]">
            <span className="font-semibold">Dataset scope: </span>
            Screening runs against a synthetic compliance test list. Any similarity match is an identity flag requiring manual broker verification, not a legal determination.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderPartyBox('Shipper / Exporter', sanctionsResult.shipper_screened, sanctionsResult.shipper_hits)}
          {renderPartyBox('Consignee / Importer', sanctionsResult.consignee_screened, sanctionsResult.consignee_hits)}
        </div>

        {sanctionsResult.embargo_warnings && sanctionsResult.embargo_warnings.length > 0 && (
          <div className="p-4 bg-[#FFF1F2] border border-[#FECDD3] space-y-1">
            <h3 className="text-xs font-semibold text-[#881337]">Restricted jurisdiction notice</h3>
            {sanctionsResult.embargo_warnings.map((warn, i) => (
              <p key={i} className="text-xs text-[#881337]">{warn}</p>
            ))}
          </div>
        )}

        {onNavigate && (
          <div className="pt-3 border-t border-ledger-rule flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigate('audit')}
              className="text-xs font-medium text-port-slate hover:text-port-ink inline-flex items-center gap-1.5"
            >
              <History className="w-3.5 h-3.5 text-port-cobalt" />
              <span>View screening audit log</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('approval')}
              className="bg-port-cobalt hover:bg-port-cobaltHover text-white font-semibold text-xs px-4 py-2 rounded transition-colors"
            >
              Open Broker Sign-Off
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
