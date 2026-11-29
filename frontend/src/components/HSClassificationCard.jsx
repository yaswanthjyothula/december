import React, { useState } from 'react';
import {
  BookOpen,
  ShieldCheck,
  Check,
  Info,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export default function HSClassificationCard({ hsResult, onSelectCode, onNavigate }) {
  const [selectedCode, setSelectedCode] = useState(hsResult?.suggested_code || '8537.10');
  const [showNotes, setShowNotes] = useState(false);

  if (!hsResult) {
    return (
      <div className="bg-ledger-sheet border border-ledger-rule p-12 text-center">
        <BookOpen className="w-8 h-8 text-port-muted mx-auto mb-3" />
        <h3 className="text-sm font-semibold text-port-ink">No tariff classification recorded</h3>
        <p className="text-xs text-port-slate mt-1 max-w-sm mx-auto">
          Run document analysis to retrieve WCO 6-digit Harmonized System subheading suggestions.
        </p>
      </div>
    );
  }

  const confidencePercent = Math.round((hsResult.confidence_score || 0) * 100);

  const handleSelectCandidate = (code) => {
    setSelectedCode(code);
    if (onSelectCode) {
      onSelectCode(code);
    }
  };

  return (
    <section className="bg-ledger-sheet border border-ledger-rule">
      {/* Header */}
      <div className="px-6 py-4 border-b border-ledger-rule flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-port-ink">Harmonized System tariff classification</h2>
          <p className="text-xs text-port-slate mt-0.5">
            Evaluated under WCO General Rules for the Interpretation (GRI) of the Harmonized System
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-ledger-paper border border-ledger-rule rounded text-xs">
          <ShieldCheck className="w-4 h-4 text-[#14532D]" />
          <span className="text-port-slate">Confidence</span>
          <span className="font-mono font-semibold text-port-ink tabular-nums">{confidencePercent}%</span>
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* Extracted Product Description */}
        <div className="bg-ledger-paper border border-ledger-rule p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="max-w-[70ch]">
            <div className="text-[11px] text-port-muted">Extracted commercial description</div>
            <div className="text-sm font-semibold text-port-ink mt-0.5">
              "{hsResult.product_description}"
            </div>
            {hsResult.declared_code && (
              <div className="text-xs text-port-slate mt-1">
                Invoice declared code: <span className="font-mono font-semibold text-port-ink">{hsResult.declared_code}</span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowNotes(!showNotes)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-port-cobalt hover:text-port-cobaltHover bg-white border border-ledger-rule px-3 py-1.5 rounded self-start sm:self-center shrink-0"
          >
            <Info className="w-3.5 h-3.5" />
            <span>{showNotes ? 'Hide GRI notes' : 'View Section XVI notes'}</span>
            {showNotes ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {showNotes && (
          <div className="p-4 bg-ledger-paper border border-ledger-rule text-xs text-port-ink space-y-2 max-w-[75ch]">
            <div className="font-semibold">WCO Section XVI and Chapter 85 notes</div>
            <p className="leading-relaxed text-port-slate">
              <strong className="text-port-ink">Section XVI Note 2:</strong> Electrical control units incorporating logic circuits and multi-pin connector bases fall under heading 8537 under GRI Rule 1.
            </p>
            <p className="leading-relaxed text-port-slate">
              <strong className="text-port-ink">GRI 3(a):</strong> Where goods appear classifiable under multiple headings, the heading providing the most specific description takes precedence.
            </p>
          </div>
        )}

        {/* Primary Recommended Subheading */}
        <div
          className={`border p-5 transition-colors ${
            selectedCode === hsResult.suggested_code
              ? 'border-port-cobalt bg-[#F8FAFF]'
              : 'border-ledger-rule bg-ledger-sheet'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="max-w-[70ch]">
              <div className="text-xs font-medium text-port-cobalt mb-1">
                Primary recommended 6-digit subheading
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-3xl font-semibold text-port-ink font-mono tabular-nums tracking-tight">
                  {hsResult.suggested_code}
                </span>
                {selectedCode === hsResult.suggested_code && (
                  <span className="text-[11px] bg-[#ECFDF3] text-[#14532D] border border-[#BBF7D0] px-2.5 py-0.5 rounded font-medium inline-flex items-center gap-1">
                    <Check className="w-3 h-3" /> Selected for filing
                  </span>
                )}
              </div>

              <p className="text-xs text-port-slate mt-2.5 leading-relaxed">
                {hsResult.reasoning}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleSelectCandidate(hsResult.suggested_code)}
                className="bg-port-cobalt hover:bg-port-cobaltHover text-white text-xs font-semibold px-4 py-2 rounded transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Select {hsResult.suggested_code}</span>
              </button>

              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('approval')}
                  className="bg-ledger-paper hover:bg-ledger-well border border-ledger-rule text-port-ink text-xs font-medium px-4 py-2 rounded transition-colors"
                >
                  Open Broker Sign-Off
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Alternative Candidates */}
        {hsResult.alternative_candidates && hsResult.alternative_candidates.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-semibold text-port-ink">Alternative tariff subheadings</h3>
              <span className="text-[11px] text-port-muted">Select a candidate to override</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {hsResult.alternative_candidates.map((cand, idx) => {
                const isCurrent = selectedCode === cand.hs_code;
                return (
                  <div
                    key={idx}
                    onClick={() => handleSelectCandidate(cand.hs_code)}
                    className={`p-4 border cursor-pointer flex flex-col justify-between transition-colors ${
                      isCurrent
                        ? 'border-port-cobalt bg-[#F8FAFF]'
                        : 'border-ledger-rule bg-ledger-paper/50 hover:bg-ledger-paper'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-base font-semibold font-mono text-port-ink tabular-nums">
                          {cand.hs_code}
                        </span>
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded tabular-nums ${
                            isCurrent
                              ? 'bg-port-cobalt text-white'
                              : 'bg-white border border-ledger-rule text-port-slate'
                          }`}
                        >
                          {Math.round(cand.confidence_score * 100)}% match
                        </span>
                      </div>
                      <p className="text-xs text-port-slate leading-relaxed line-clamp-2">{cand.description}</p>
                    </div>

                    <div className="mt-3 pt-3 border-t border-ledger-rule flex items-center justify-between text-[11px]">
                      <span className="text-port-muted truncate max-w-[150px]">{cand.supporting_reference}</span>
                      <button
                        type="button"
                        className={`font-medium px-2 py-0.5 rounded transition-colors ${
                          isCurrent
                            ? 'bg-port-cobalt text-white'
                            : 'bg-white border border-ledger-rule text-port-ink hover:bg-ledger-well'
                        }`}
                      >
                        {isCurrent ? 'Selected' : 'Select'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="text-[11px] text-port-muted bg-ledger-paper p-3.5 border border-ledger-rule flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong className="text-port-ink">Advisory notice: </strong>
            HS suggestions assist broker review; legal classification authority rests with the licensed customs broker.
          </span>
          <span className="font-mono">WCO 2026</span>
        </div>
      </div>
    </section>
  );
}
