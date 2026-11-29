import React from 'react';
import { AlertTriangle, AlertCircle, Info, Scale } from 'lucide-react';

export default function DiscrepancyExplainCard({ discrepancy, onNavigate }) {
  const getSeverityStyle = (severity) => {
    switch (severity) {
      case 'HIGH':
        return {
          container: 'bg-kz-red-100 border-kz-red-500',
          badge: 'bg-kz-red-500 text-white',
          icon: AlertTriangle,
          iconColor: 'text-kz-red-600',
          label: 'High severity'
        };
      case 'MEDIUM':
        return {
          container: 'bg-kz-yellow-100 border-kz-yellow-500',
          badge: 'bg-kz-yellow-500 text-kz-gray-600',
          icon: AlertCircle,
          iconColor: 'text-kz-yellow-700',
          label: 'Medium severity'
        };
      default:
        return {
          container: 'bg-kz-blue-100 border-kz-blue-500',
          badge: 'bg-kz-blue-500 text-white',
          icon: Info,
          iconColor: 'text-kz-blue-500',
          label: 'Notice'
        };
    }
  };

  const style = getSeverityStyle(discrepancy.severity);
  const Icon = style.icon;

  return (
    <div className={`border-2 rounded-md p-6 ${style.container}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${style.iconColor}`} />
          <div>
            <h3 className="text-[18px] leading-6 font-semibold text-kz-text-primary">
              {discrepancy.field_name} discrepancy
            </h3>
            <p className="text-[13px] text-kz-text-secondary mt-0.5">
              Compared across {discrepancy.source_documents.join(' and ')}
            </p>
          </div>
        </div>

        <span className={`text-[12px] font-semibold px-3 py-0.5 rounded-full ${style.badge}`}>
          {style.label}
        </span>
      </div>

      {/* Document Values Comparison */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 bg-kz-surface-primary border-2 border-kz-border-default rounded-md divide-y sm:divide-y-0 sm:divide-x divide-kz-border-default">
        <div className="p-3">
          <span className="text-[12px] font-semibold text-kz-text-secondary block">Commercial Invoice</span>
          <span className="font-mono text-[14px] font-semibold text-kz-text-primary tabular-nums mt-0.5 block">
            {discrepancy.invoice_value || 'Not stated'}
          </span>
        </div>
        <div className="p-3">
          <span className="text-[12px] font-semibold text-kz-text-secondary block">Packing List</span>
          <span className="font-mono text-[14px] font-semibold text-kz-text-primary tabular-nums mt-0.5 block">
            {discrepancy.packing_list_value || 'Not stated'}
          </span>
        </div>
        <div className="p-3">
          <span className="text-[12px] font-semibold text-kz-text-secondary block">Bill of Lading</span>
          <span className="font-mono text-[14px] font-semibold text-kz-text-primary tabular-nums mt-0.5 block">
            {discrepancy.bill_of_lading_value || 'Not stated'}
          </span>
        </div>
      </div>

      <p className="mt-4 text-[14px] leading-6 text-kz-text-primary max-w-[75ch]">
        <strong>Operational impact: </strong>
        {discrepancy.explanation}
      </p>

      {discrepancy.suggested_action && (
        <div className="mt-4 pt-3 border-t border-kz-border-default flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[14px]">
          <div className="flex items-start gap-2 text-kz-text-primary">
            <Scale className="w-4 h-4 text-kz-text-secondary shrink-0 mt-1" />
            <span>
              <strong>Recommended action: </strong>
              {discrepancy.suggested_action}
            </span>
          </div>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('approval')}
              className="bg-kz-primary hover:bg-kz-primary-hover text-white font-medium text-[14px] px-4 py-2 rounded-md transition-colors shrink-0 self-end sm:self-auto"
            >
              Resolve in Broker Sign-Off
            </button>
          )}
        </div>
      )}
    </div>
  );
}
