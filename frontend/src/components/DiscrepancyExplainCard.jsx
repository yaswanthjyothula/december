import React from 'react';
import { AlertTriangle, AlertCircle, Info, ArrowUpRight, Scale } from 'lucide-react';

export default function DiscrepancyExplainCard({ discrepancy }) {
  const getSeverityStyle = (severity) => {
    switch (severity) {
      case 'HIGH':
        return {
          bg: 'bg-rose-50 border-rose-200 text-rose-900',
          badge: 'bg-rose-600 text-white',
          icon: AlertTriangle,
          iconColor: 'text-rose-600'
        };
      case 'MEDIUM':
        return {
          bg: 'bg-amber-50 border-amber-200 text-amber-900',
          badge: 'bg-amber-600 text-white',
          icon: AlertCircle,
          iconColor: 'text-amber-600'
        };
      default:
        return {
          bg: 'bg-blue-50 border-blue-200 text-blue-900',
          badge: 'bg-blue-600 text-white',
          icon: Info,
          iconColor: 'text-blue-600'
        };
    }
  };

  const style = getSeverityStyle(discrepancy.severity);
  const Icon = style.icon;

  return (
    <div className={`rounded-xl border p-5 transition-all shadow-2xs ${style.bg}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-white/80 border border-current/10 shadow-2xs">
            <Icon className={`w-5 h-5 ${style.iconColor}`} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">{discrepancy.field_name} Discrepancy</h4>
            <p className="text-xs text-slate-500">Source: {discrepancy.source_documents.join(' vs ')}</p>
          </div>
        </div>

        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${style.badge}`}>
          {discrepancy.severity} SEVERITY
        </span>
      </div>

      {/* Numerical/Value Values Box */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2 bg-white/90 p-3 rounded-lg border border-slate-200/80 text-xs font-mono">
        <div>
          <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Commercial Invoice</span>
          <span className="font-bold text-slate-800">{discrepancy.invoice_value || 'Not Stated'}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Packing List</span>
          <span className="font-bold text-slate-800">{discrepancy.packing_list_value || 'Not Stated'}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Bill of Lading</span>
          <span className="font-bold text-slate-800">{discrepancy.bill_of_lading_value || 'Not Stated'}</span>
        </div>
      </div>

      {/* Regulatory Context Explanation */}
      <div className="mt-3 text-xs leading-relaxed text-slate-700">
        <span className="font-bold text-slate-900">Legal & Operational Impact: </span>
        {discrepancy.explanation}
      </div>

      {/* Action Recommendation */}
      {discrepancy.suggested_action && (
        <div className="mt-3 pt-3 border-t border-current/10 flex items-center justify-between text-xs font-medium">
          <div className="flex items-center gap-1.5 text-slate-800">
            <Scale className="w-4 h-4 text-slate-500" />
            <span>Recommended Broker Action: {discrepancy.suggested_action}</span>
          </div>
        </div>
      )}
    </div>
  );
}
