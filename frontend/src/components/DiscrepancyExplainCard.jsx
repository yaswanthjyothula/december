import React from 'react';
import { AlertTriangle, AlertCircle, Info, Scale } from 'lucide-react';

export default function DiscrepancyExplainCard({ discrepancy, onNavigate }) {
  const getSeverityStyle = (severity) => {
    switch (severity) {
      case 'HIGH':
        return {
          container: 'bg-[#FFF1F2] border-[#FECDD3]',
          badge: 'bg-[#881337] text-white',
          icon: AlertTriangle,
          iconColor: 'text-[#881337]',
          label: 'High severity'
        };
      case 'MEDIUM':
        return {
          container: 'bg-[#FFFBEB] border-[#FDE68A]',
          badge: 'bg-[#B45309] text-white',
          icon: AlertCircle,
          iconColor: 'text-[#B45309]',
          label: 'Medium severity'
        };
      default:
        return {
          container: 'bg-ledger-paper border-ledger-rule',
          badge: 'bg-port-ink text-white',
          icon: Info,
          iconColor: 'text-port-cobalt',
          label: 'Notice'
        };
    }
  };

  const style = getSeverityStyle(discrepancy.severity);
  const Icon = style.icon;

  return (
    <div className={`border p-5 ${style.container}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${style.iconColor}`} />
          <div>
            <h4 className="text-sm font-semibold text-port-ink">{discrepancy.field_name} discrepancy</h4>
            <p className="text-xs text-port-slate mt-0.5">
              Compared across {discrepancy.source_documents.join(' and ')}
            </p>
          </div>
        </div>

        <span className={`text-[11px] font-medium px-2.5 py-0.5 rounded ${style.badge}`}>
          {style.label}
        </span>
      </div>

      {/* Document Values Comparison */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 bg-ledger-sheet border border-ledger-rule divide-y sm:divide-y-0 sm:divide-x divide-ledger-rule text-xs">
        <div className="p-3">
          <span className="text-[11px] text-port-muted block">Commercial Invoice</span>
          <span className="font-mono font-semibold text-port-ink tabular-nums mt-0.5 block">
            {discrepancy.invoice_value || 'Not stated'}
          </span>
        </div>
        <div className="p-3">
          <span className="text-[11px] text-port-muted block">Packing List</span>
          <span className="font-mono font-semibold text-port-ink tabular-nums mt-0.5 block">
            {discrepancy.packing_list_value || 'Not stated'}
          </span>
        </div>
        <div className="p-3">
          <span className="text-[11px] text-port-muted block">Bill of Lading</span>
          <span className="font-mono font-semibold text-port-ink tabular-nums mt-0.5 block">
            {discrepancy.bill_of_lading_value || 'Not stated'}
          </span>
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-port-ink max-w-[75ch]">
        <span className="font-semibold">Operational impact: </span>
        {discrepancy.explanation}
      </p>

      {discrepancy.suggested_action && (
        <div className="mt-3 pt-3 border-t border-black/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
          <div className="flex items-start gap-2 text-port-ink">
            <Scale className="w-3.5 h-3.5 text-port-slate shrink-0 mt-0.5" />
            <span>
              <span className="font-semibold">Recommended action: </span>
              {discrepancy.suggested_action}
            </span>
          </div>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('approval')}
              className="bg-port-ink hover:bg-port-cobalt text-white font-semibold text-xs px-3 py-1.5 rounded transition-colors shrink-0 self-end sm:self-auto"
            >
              Resolve in Broker Sign-Off
            </button>
          )}
        </div>
      )}
    </div>
  );
}
