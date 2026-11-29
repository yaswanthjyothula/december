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
      <div className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md p-12 text-center">
        <BookOpen className="w-8 h-8 text-kz-text-secondary mx-auto mb-3" />
        <h1 className="text-[22px] leading-[30px] font-semibold text-kz-text-primary">
          No tariff classification recorded
        </h1>
        <p className="text-[14px] text-kz-text-secondary mt-1.5 max-w-md mx-auto">
          Run document analysis to retrieve WCO 6-digit Harmonized System subheading suggestions.
        </p>
      </div>
    );
  }

  const confidencePercent = Number.isFinite(hsResult.confidence_score)
    ? Math.round(hsResult.confidence_score * 100)
    : 0;

  const handleSelectCandidate = (code) => {
    setSelectedCode(code);
    if (onSelectCode) {
      onSelectCode(code);
    }
  };

  return (
    <section className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md">
      <div className="p-6 border-b border-kz-border-default flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] leading-[30px] font-semibold text-kz-text-primary">
            Harmonized System tariff classification
          </h1>
          <p className="text-[14px] text-kz-text-secondary mt-1">
            Evaluated under WCO General Rules for the Interpretation (GRI) of the Harmonized System
          </p>
        </div>

        <span className="inline-flex items-center gap-2 px-3 py-1 bg-kz-green-100 text-kz-green-700 rounded-full text-[13px] font-semibold self-start sm:self-center">
          <ShieldCheck className="w-4 h-4 text-kz-green-500" />
          <span>Confidence</span>
          <span className="font-mono tabular-nums">{confidencePercent}%</span>
        </span>
      </div>

      <div className="p-6 space-y-6">
        {/* Kaizen Well: Product Description */}
        <div className="bg-kz-surface-secondary border-2 border-kz-border-default rounded-md p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="max-w-[70ch]">
            <div className="text-[12px] font-semibold text-kz-text-secondary">Extracted commercial description</div>
            <div className="text-[16px] font-semibold text-kz-text-primary mt-1">
              "{hsResult.product_description}"
            </div>
            {hsResult.declared_code && (
              <div className="text-[14px] text-kz-text-secondary mt-1">
                Invoice declared code: <span className="font-mono font-semibold text-kz-text-primary">{hsResult.declared_code}</span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowNotes(!showNotes)}
            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-kz-text-primary hover:text-kz-primary hover:border-kz-primary bg-kz-surface-primary border-2 border-kz-border-default px-4 py-2 rounded-md self-start sm:self-center shrink-0 transition-colors"
          >
            <Info className="w-4 h-4" />
            <span>{showNotes ? 'Hide GRI notes' : 'View Section XVI notes'}</span>
            {showNotes ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {showNotes && (
          <div className="p-6 bg-kz-blue-100 border-2 border-kz-blue-500 rounded-md text-[14px] text-kz-text-primary space-y-2 max-w-[75ch]">
            <h2 className="text-[16px] font-semibold text-kz-blue-700">WCO Section XVI and Chapter 85 notes</h2>
            <p className="leading-6">
              <strong>Section XVI Note 2:</strong> Electrical control units incorporating logic circuits and multi-pin connector bases fall under heading 8537 under GRI Rule 1.
            </p>
            <p className="leading-6">
              <strong>GRI 3(a):</strong> Where goods appear classifiable under multiple headings, the heading providing the most specific description takes precedence.
            </p>
          </div>
        )}

        {/* Primary Recommended Subheading */}
        <div
          className={`border-2 rounded-md p-6 transition-colors ${
            selectedCode === hsResult.suggested_code
              ? 'border-kz-primary bg-kz-purple-100/50'
              : 'border-kz-border-default bg-kz-surface-primary'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="max-w-[70ch]">
              <div className="text-[14px] font-semibold text-kz-primary mb-1">
                Primary recommended 6-digit subheading
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[34px] leading-[42px] font-semibold text-kz-text-primary font-mono tabular-nums">
                  {hsResult.suggested_code}
                </span>
                {selectedCode === hsResult.suggested_code && (
                  <span className="text-[12px] bg-kz-green-500 text-white px-3 py-0.5 rounded-full font-semibold inline-flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Selected for filing
                  </span>
                )}
              </div>

              <p className="text-[14px] text-kz-text-primary mt-3 leading-6">
                {hsResult.reasoning}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => handleSelectCandidate(hsResult.suggested_code)}
                className="min-h-[44px] bg-kz-primary hover:bg-kz-primary-hover active:bg-kz-primary-active text-white text-[15px] font-medium px-5 py-2.5 rounded-md transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Select {hsResult.suggested_code}</span>
              </button>

              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('approval')}
                  className="min-h-[44px] bg-kz-surface-primary hover:border-kz-primary hover:text-kz-primary border-2 border-kz-border-default text-kz-text-primary text-[14px] font-medium px-5 py-2.5 rounded-md transition-colors"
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
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[16px] font-semibold text-kz-text-primary">Alternative tariff subheadings</h2>
              <span className="text-[12px] text-kz-text-secondary">Select a candidate to override</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {hsResult.alternative_candidates.map((cand, idx) => {
                const isCurrent = selectedCode === cand.hs_code;
                return (
                  <div
                    key={idx}
                    onClick={() => handleSelectCandidate(cand.hs_code)}
                    className={`p-5 border-2 rounded-md cursor-pointer flex flex-col justify-between transition-colors ${
                      isCurrent
                        ? 'border-kz-primary bg-kz-purple-100/50'
                        : 'border-kz-border-default bg-kz-surface-primary hover:border-kz-gray-400'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[18px] font-semibold font-mono text-kz-text-primary tabular-nums">
                          {cand.hs_code}
                        </span>
                        <span
                          className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full tabular-nums ${
                            isCurrent
                              ? 'bg-kz-primary text-white'
                              : 'bg-kz-surface-tertiary text-kz-text-primary'
                          }`}
                        >
                          {Math.round(cand.confidence_score * 100)}% match
                        </span>
                      </div>
                      <p className="text-[14px] text-kz-text-secondary leading-5 line-clamp-2">{cand.description}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-kz-border-default flex items-center justify-between text-[13px]">
                      <span className="text-kz-text-secondary truncate max-w-[150px]">{cand.supporting_reference}</span>
                      <button
                        type="button"
                        className={`font-medium px-3 py-1 rounded-md transition-colors ${
                          isCurrent
                            ? 'bg-kz-primary text-white'
                            : 'bg-kz-surface-primary border-2 border-kz-border-default text-kz-text-primary hover:border-kz-primary'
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

        <div className="text-[12px] text-kz-text-secondary bg-kz-surface-secondary p-4 rounded-md border border-kz-border-default flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong className="text-kz-text-primary">Advisory notice: </strong>
            HS suggestions assist broker review; legal classification authority rests with the licensed customs broker.
          </span>
          <span className="font-mono">WCO 2026</span>
        </div>
      </div>
    </section>
  );
}
