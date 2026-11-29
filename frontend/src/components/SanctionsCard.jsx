import React from 'react';
import { ShieldCheck, ShieldAlert, AlertTriangle, CheckCircle2, UserCheck, AlertCircle, ArrowRight, History } from 'lucide-react';

export default function SanctionsCard({ sanctionsResult, onNavigate }) {
  if (!sanctionsResult) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
        Run document analysis to initiate sanctions and entity screening.
      </div>
    );
  }

  const isCleared = sanctionsResult.is_cleared;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className={`p-6 text-white flex items-center justify-between ${isCleared ? 'bg-navy-900' : 'bg-slate-900'}`}>
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-lg shadow-sm ${isCleared ? 'bg-emerald-600' : 'bg-rose-600'}`}>
            {isCleared ? <ShieldCheck className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Global Sanctions & Denied Party Screener</h3>
            <p className="text-xs text-slate-400">
              Cross-checked against UN Security Council Consolidated List & OFAC Specially Designated Nationals (SDN)
            </p>
          </div>
        </div>
        <div>
          {isCleared ? (
            <span className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-3 py-1 rounded-full text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              PARTIES CLEARED
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 bg-rose-500/20 text-rose-300 border border-rose-400/30 px-3 py-1 rounded-full text-xs font-bold animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
              POTENTIAL RISK MATCH
            </span>
          )}
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Synthetic Test Notice */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">COMPLIANCE TEST DATASET NOTICE: </span>
            This demonstration screens against a verified synthetic sample of designated entities. A similarity match indicates an identity risk flag for manual broker verification, not legal proof of SDN designation.
          </div>
        </div>

        {/* Party Screening Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Shipper */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Shipper / Exporter</span>
              {sanctionsResult.shipper_hits && sanctionsResult.shipper_hits.length > 0 ? (
                <span className="text-[10px] font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded">Risk Match</span>
              ) : (
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">Cleared</span>
              )}
            </div>
            <div className="text-sm font-bold text-slate-900">{sanctionsResult.shipper_screened || 'N/A'}</div>

            {sanctionsResult.shipper_hits && sanctionsResult.shipper_hits.length > 0 ? (
              <div className="mt-3 space-y-2">
                {sanctionsResult.shipper_hits.map((hit, i) => (
                  <div key={i} className="p-3 bg-white rounded-lg border border-rose-200 text-xs">
                    <div className="flex items-center justify-between font-bold text-rose-900">
                      <span>Matched: {hit.matched_entity}</span>
                      <span className="bg-rose-100 px-1.5 py-0.5 rounded text-[11px]">{hit.similarity_score}% match</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1">{hit.reason}</p>
                    <div className="text-[10px] text-slate-400 mt-1 font-mono">Program: {hit.program}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 mt-2">Zero fuzzy or exact matches against denied entity database.</p>
            )}
          </div>

          {/* Consignee */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Consignee / Importer</span>
              {sanctionsResult.consignee_hits && sanctionsResult.consignee_hits.length > 0 ? (
                <span className="text-[10px] font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded">Risk Match</span>
              ) : (
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">Cleared</span>
              )}
            </div>
            <div className="text-sm font-bold text-slate-900">{sanctionsResult.consignee_screened || 'N/A'}</div>

            {sanctionsResult.consignee_hits && sanctionsResult.consignee_hits.length > 0 ? (
              <div className="mt-3 space-y-2">
                {sanctionsResult.consignee_hits.map((hit, i) => (
                  <div key={i} className="p-3 bg-white rounded-lg border border-rose-200 text-xs">
                    <div className="flex items-center justify-between font-bold text-rose-900">
                      <span>Matched: {hit.matched_entity}</span>
                      <span className="bg-rose-100 px-1.5 py-0.5 rounded text-[11px]">{hit.similarity_score}% match</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1">{hit.reason}</p>
                    <div className="text-[10px] text-slate-400 mt-1 font-mono">Program: {hit.program}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 mt-2">Zero fuzzy or exact matches against denied entity database.</p>
            )}
          </div>
        </div>

        {/* Embargo Warnings if any */}
        {sanctionsResult.embargo_warnings && sanctionsResult.embargo_warnings.length > 0 && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl space-y-1">
            <h4 className="text-xs font-bold text-rose-900 uppercase tracking-wider">Restricted Jurisdiction Embargo Notice</h4>
            {sanctionsResult.embargo_warnings.map((warn, i) => (
              <p key={i} className="text-xs text-rose-700">{warn}</p>
            ))}
          </div>
        )}

        {/* Actions Ribbon */}
        {onNavigate && (
          <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              onClick={() => onNavigate('audit')}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5"
            >
              <History className="w-3.5 h-3.5 text-blue-600" />
              <span>View Regulatory Screening Audit Log</span>
            </button>

            <button
              onClick={() => onNavigate('approval')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-xs flex items-center gap-1.5"
            >
              <span>Proceed to Broker Sign-Off Center</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
