import React, { useState } from 'react';
import { 
  BookOpen, 
  CheckCircle, 
  AlertCircle, 
  ExternalLink, 
  ShieldCheck, 
  Check, 
  ArrowRight,
  Info,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export default function HSClassificationCard({ hsResult, onSelectCode, onNavigate }) {
  const [selectedCode, setSelectedCode] = useState(hsResult?.suggested_code || '8537.10');
  const [showNotes, setShowNotes] = useState(false);

  if (!hsResult) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 shadow-xs">
        <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <h3 className="text-sm font-bold text-slate-800">No Classification Result Available</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          Run document analysis to retrieve WCO 6-digit Harmonized System tariff suggestions.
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
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-6 bg-navy-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-xs">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Harmonized System (HS) Classification Agent</h3>
            <p className="text-xs text-slate-400">
              Evaluated under WCO General Rules for the Interpretation (GRI) of the Harmonized System
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">AI Confidence Meter</span>
            <div className="text-base font-bold text-emerald-400 font-mono flex items-center justify-end gap-1">
              <ShieldCheck className="w-4 h-4" />
              {confidencePercent}%
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Product Extracted Text Banner */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Extracted Product Commercial Description
            </span>
            <div className="text-sm font-bold text-slate-900">
              "{hsResult.product_description}"
            </div>
            {hsResult.declared_code && (
              <div className="text-xs text-slate-500 mt-1">
                Printed Invoice Code: <span className="font-mono font-bold text-slate-700">{hsResult.declared_code}</span>
              </div>
            )}
          </div>

          <button
            onClick={() => setShowNotes(!showNotes)}
            className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs self-start sm:self-center"
          >
            <Info className="w-3.5 h-3.5" />
            <span>{showNotes ? 'Hide Tariff Notes' : 'View Section/Chapter Notes'}</span>
            {showNotes ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Expandable Section / Chapter Notes */}
        {showNotes && (
          <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-200 text-xs text-slate-700 space-y-2 animate-in fade-in duration-150">
            <div className="font-bold text-blue-900 uppercase text-[10px] tracking-wider">
              WCO Section XVI & Chapter 85 Notes:
            </div>
            <p className="leading-relaxed">
              <strong>Section XVI Note 2:</strong> Parts of machines are classified according to Section Note 2. Electrical control units with logic circuits and multi-pin connector bases fall under heading 8537 under GRI Rule 1.
            </p>
            <p className="leading-relaxed text-[11px] text-slate-500">
              <strong>GRI 3(a):</strong> When goods are, prima facie, classifiable under two or more headings, the heading which provides the most specific description shall be preferred to headings providing a more general description.
            </p>
          </div>
        )}

        {/* Primary Recommended Subheading */}
        <div className={`border rounded-2xl p-6 transition-all ${
          selectedCode === hsResult.suggested_code
            ? 'border-blue-400 bg-blue-50/30 ring-2 ring-blue-500/20 shadow-xs'
            : 'border-slate-200 bg-white'
        }`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                  Recommended Primary 6-Digit HS Subheading
                </span>
                <span className="text-[10px] bg-blue-600 text-white font-bold px-2 py-0.5 rounded">
                  AI TOP RANKED
                </span>
              </div>

              <div className="text-3xl font-black text-slate-900 font-mono tracking-tight flex items-center gap-3">
                {hsResult.suggested_code}
                {selectedCode === hsResult.suggested_code && (
                  <span className="text-xs bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-full font-sans font-bold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5 text-emerald-600" /> Currently Selected for Filing
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-700 mt-2.5 max-w-2xl leading-relaxed">
                {hsResult.reasoning}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
              <button
                onClick={() => handleSelectCandidate(hsResult.suggested_code)}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Select Code {hsResult.suggested_code}</span>
              </button>

              {onNavigate && (
                <button
                  onClick={() => onNavigate('approval')}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5"
                >
                  <span>Proceed to Sign-Off</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Alternative Candidates */}
        {hsResult.alternative_candidates && hsResult.alternative_candidates.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Alternative Tariff Candidates Considered & Scored
              </h4>
              <span className="text-[11px] text-slate-400">Click any code to adopt it</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {hsResult.alternative_candidates.map((cand, idx) => {
                const isCurrent = selectedCode === cand.hs_code;
                return (
                  <div
                    key={idx}
                    onClick={() => handleSelectCandidate(cand.hs_code)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                      isCurrent
                        ? 'border-blue-500 bg-blue-50/30 ring-2 ring-blue-500/20 shadow-xs'
                        : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-base font-bold font-mono text-slate-900">{cand.hs_code}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isCurrent ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'
                        }`}>
                          {Math.round(cand.confidence_score * 100)}% match
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{cand.description}</p>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-200/80 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 truncate max-w-[140px]">{cand.supporting_reference}</span>
                      <button
                        type="button"
                        className={`font-bold px-2 py-1 rounded transition-colors ${
                          isCurrent ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {isCurrent ? 'Selected' : 'Use Code'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Regulatory Notice */}
        <div className="text-[11px] text-slate-400 bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
          <span>
            <strong>Broker Verification Notice: </strong>
            HS code suggestions are advisory. Final classification authority rests with the licensed customs broker upon declaration submission.
          </span>
          <span className="font-mono text-slate-400 text-[10px]">WCO 2026 Edition</span>
        </div>
      </div>
    </div>
  );
}
