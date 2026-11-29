import React from 'react';
import { ShieldCheck, ShieldAlert, AlertTriangle, CheckCircle2, AlertCircle, History } from 'lucide-react';

export default function SanctionsCard({ sanctionsResult, onNavigate }) {
  if (!sanctionsResult) {
    return (
      <div className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md p-12 text-center text-[14px] text-kz-text-secondary">
        Run document analysis to initiate sanctions and embargo screening.
      </div>
    );
  }

  const isCleared = sanctionsResult.is_cleared;

  const renderPartyBox = (roleLabel, partyName, hits) => {
    const hasHits = hits && hits.length > 0;
    return (
      <div className="p-6 border-2 border-kz-border-default rounded-md bg-kz-surface-secondary">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[14px] font-semibold text-kz-text-secondary">{roleLabel}</span>
          {hasHits ? (
            <span className="text-[12px] font-semibold bg-kz-red-500 text-white px-2.5 py-0.5 rounded-full">
              Risk match
            </span>
          ) : (
            <span className="text-[12px] font-semibold bg-kz-green-500 text-white px-2.5 py-0.5 rounded-full">
              Cleared
            </span>
          )}
        </div>

        <div className="text-[16px] font-semibold text-kz-text-primary">{partyName || 'N/A'}</div>

        {hasHits ? (
          <div className="mt-4 space-y-3">
            {hits.map((hit, i) => (
              <div key={i} className="p-4 bg-kz-surface-primary rounded-md border-2 border-kz-red-500 text-[14px]">
                <div className="flex items-center justify-between font-semibold text-kz-red-700">
                  <span>Matched: {hit.matched_entity}</span>
                  <span className="font-mono tabular-nums bg-kz-red-100 px-2 py-0.5 rounded-full text-[12px]">
                    {hit.similarity_score}% match
                  </span>
                </div>
                <p className="text-[13px] text-kz-text-primary mt-1.5 leading-5">{hit.reason}</p>
                <div className="text-[12px] text-kz-text-secondary mt-1.5 font-mono">Program: {hit.program}</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[14px] text-kz-text-secondary mt-2">
            No fuzzy or exact matches against the denied party reference list.
          </p>
        )}
      </div>
    );
  };

  return (
    <section className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md">
      <div className="p-6 border-b border-kz-border-default flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          {isCleared ? (
            <ShieldCheck className="w-6 h-6 text-kz-green-500 shrink-0 mt-0.5" />
          ) : (
            <ShieldAlert className="w-6 h-6 text-kz-red-500 shrink-0 mt-0.5" />
          )}
          <div>
            <h1 className="text-[22px] leading-[30px] font-semibold text-kz-text-primary">
              Sanctions and denied party screening
            </h1>
            <p className="text-[14px] text-kz-text-secondary mt-0.5">
              Screened against synthetic UN Security Council and OFAC SDN test datasets
            </p>
          </div>
        </div>

        <div>
          {isCleared ? (
            <span className="inline-flex items-center gap-1.5 bg-kz-green-100 text-kz-green-700 px-3 py-1 rounded-full text-[13px] font-semibold">
              <CheckCircle2 className="w-4 h-4 text-kz-green-500" />
              <span>Parties cleared</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 bg-kz-red-100 text-kz-red-700 px-3 py-1 rounded-full text-[13px] font-semibold">
              <AlertTriangle className="w-4 h-4 text-kz-red-500" />
              <span>Potential match flagged</span>
            </span>
          )}
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div className="bg-kz-yellow-100 border-2 border-kz-yellow-500 rounded-md p-4 text-[14px] text-kz-yellow-700 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-kz-yellow-600 shrink-0 mt-0.5" />
          <p className="leading-5 max-w-[75ch]">
            <strong>Dataset scope: </strong>
            Screening runs against a synthetic compliance test list. Any similarity match is an identity flag requiring manual broker verification, not a legal determination.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {renderPartyBox('Shipper / Exporter', sanctionsResult.shipper_screened, sanctionsResult.shipper_hits)}
          {renderPartyBox('Consignee / Importer', sanctionsResult.consignee_screened, sanctionsResult.consignee_hits)}
        </div>

        {sanctionsResult.embargo_warnings && sanctionsResult.embargo_warnings.length > 0 && (
          <div className="p-4 bg-kz-red-100 border-2 border-kz-red-500 rounded-md space-y-1">
            <h2 className="text-[16px] font-semibold text-kz-red-700">Restricted jurisdiction notice</h2>
            {sanctionsResult.embargo_warnings.map((warn, i) => (
              <p key={i} className="text-[14px] text-kz-red-700">{warn}</p>
            ))}
          </div>
        )}

        {onNavigate && (
          <div className="pt-4 border-t border-kz-border-default flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigate('audit')}
              className="text-[14px] font-medium text-kz-primary hover:text-kz-primary-hover underline inline-flex items-center gap-1.5"
            >
              <History className="w-4 h-4" />
              <span>View screening audit log</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('approval')}
              className="min-h-[44px] bg-kz-primary hover:bg-kz-primary-hover text-white font-medium text-[15px] px-6 py-2.5 rounded-md transition-colors"
            >
              Open Broker Sign-Off
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
