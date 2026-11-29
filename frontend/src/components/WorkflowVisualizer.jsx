import React from 'react';
import {
  FileSearch,
  Scale,
  BookOpen,
  ShieldAlert,
  CheckCircle2,
  UserCheck,
  FileCode,
  Clock,
  AlertCircle
} from 'lucide-react';

export default function WorkflowVisualizer({ shipment, onTriggerAction }) {
  const nodes = [
    {
      id: 'extract',
      name: 'Document extraction',
      description: 'PDF parsing via Gemini and PyMuPDF',
      icon: FileSearch,
      status: shipment?.extracted_data ? 'Completed' : shipment?.status === 'UPLOADED' ? 'Processing' : 'Pending',
      detail: shipment?.extracted_data
        ? `${(shipment.extracted_data.overall_confidence * 100).toFixed(0)}% confidence`
        : 'Waiting for PDFs',
      tab: 'analysis'
    },
    {
      id: 'auditor',
      name: 'Document auditor',
      description: 'Cross-document numerical checks',
      icon: Scale,
      status: shipment?.audit_report
        ? shipment.audit_report.has_discrepancies
          ? 'Needs Review'
          : 'Completed'
        : shipment?.extracted_data
        ? 'Processing'
        : 'Pending',
      detail: shipment?.audit_report
        ? shipment.audit_report.has_discrepancies
          ? `${shipment.audit_report.total_discrepancies} flagged`
          : 'No mismatches'
        : 'Pending extraction',
      tab: 'analysis'
    },
    {
      id: 'hs',
      name: 'HS classifier',
      description: 'WCO 6-digit tariff and GRI reasoning',
      icon: BookOpen,
      status: shipment?.hs_result ? (shipment.hs_result.requires_human_review ? 'Needs Review' : 'Completed') : 'Pending',
      detail: shipment?.hs_result
        ? `HS ${shipment.hs_result.suggested_code} (${(shipment.hs_result.confidence_score * 100).toFixed(0)}%)`
        : 'Pending audit',
      tab: 'hs'
    },
    {
      id: 'sanctions',
      name: 'Sanctions screener',
      description: 'Fuzzy party screening vs test SDN list',
      icon: ShieldAlert,
      status: shipment?.sanctions_result
        ? shipment.sanctions_result.is_cleared
          ? 'Completed'
          : 'Needs Review'
        : 'Pending',
      detail: shipment?.sanctions_result
        ? shipment.sanctions_result.is_cleared
          ? 'Parties cleared'
          : `${shipment.sanctions_result.total_hits} risk match`
        : 'Pending classification',
      tab: 'sanctions'
    },
    {
      id: 'decision',
      name: 'Risk synthesis',
      description: 'Aggregated dossier risk posture',
      icon: CheckCircle2,
      status:
        shipment?.status === 'AWAITING_APPROVAL' ||
        shipment?.status === 'APPROVED' ||
        shipment?.status === 'REJECTED'
          ? 'Completed'
          : 'Pending',
      detail: shipment?.overall_risk_score ? `Risk: ${shipment.overall_risk_score}` : 'Pending checks',
      tab: 'approval'
    },
    {
      id: 'approval',
      name: 'Broker sign-off',
      description: 'Mandatory human approval gate',
      icon: UserCheck,
      status:
        shipment?.status === 'APPROVED'
          ? 'Completed'
          : shipment?.status === 'REJECTED'
          ? 'Failed'
          : shipment?.status === 'AWAITING_APPROVAL'
          ? 'Needs Review'
          : 'Pending',
      detail: shipment?.approval_record
        ? `${shipment.approval_record.status} by ${shipment.approval_record.reviewer_name}`
        : 'Awaiting broker',
      tab: 'approval'
    },
    {
      id: 'edi',
      name: 'WCO XML release',
      description: 'Customs declaration export',
      icon: FileCode,
      status: shipment?.customs_xml ? 'Completed' : shipment?.status === 'APPROVED' ? 'Processing' : 'Pending',
      detail: shipment?.customs_xml ? 'XML generated' : 'Locked until sign-off',
      tab: 'declaration'
    }
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1 text-[#14532D] text-[11px] font-medium">
            <CheckCircle2 className="w-3 h-3" /> Completed
          </span>
        );
      case 'Processing':
        return (
          <span className="inline-flex items-center gap-1 text-port-cobalt text-[11px] font-medium">
            <Clock className="w-3 h-3" /> In progress
          </span>
        );
      case 'Needs Review':
        return (
          <span className="inline-flex items-center gap-1 text-[#78350F] text-[11px] font-semibold">
            <AlertCircle className="w-3 h-3" /> Review needed
          </span>
        );
      case 'Failed':
        return (
          <span className="inline-flex items-center gap-1 text-[#881337] text-[11px] font-semibold">
            <AlertCircle className="w-3 h-3" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-port-muted text-[11px]">
            <Clock className="w-3 h-3" /> Pending
          </span>
        );
    }
  };

  return (
    <section className="bg-ledger-sheet border border-ledger-rule">
      <div className="px-6 py-4 border-b border-ledger-rule flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-port-ink">LangGraph verification sequence</h2>
          <p className="text-xs text-port-slate mt-0.5">
            Ordered state progression from document extraction through mandatory broker sign-off. Select any step to inspect.
          </p>
        </div>
        <div className="text-xs">
          <span className="text-port-muted mr-2">State</span>
          <span className="font-mono font-semibold text-port-ink bg-ledger-paper border border-ledger-rule px-2.5 py-1 rounded">
            {shipment?.status || 'IDLE'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-7 divide-y md:divide-y-0 md:divide-x divide-ledger-rule">
        {nodes.map((node, index) => {
          const Icon = node.icon;
          const isCurrent = node.status === 'Processing' || node.status === 'Needs Review';
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => onTriggerAction && onTriggerAction(node.tab)}
              className={`p-4 flex flex-col justify-between text-left transition-colors hover:bg-ledger-paper ${
                isCurrent
                  ? 'bg-[#FFFBEB]/60'
                  : node.status === 'Failed'
                  ? 'bg-[#FFF1F2]/60'
                  : 'bg-ledger-sheet'
              }`}
              title={`Inspect ${node.name}`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono text-port-muted tabular-nums">0{index + 1}</span>
                  <Icon
                    className={`w-4 h-4 ${
                      node.status === 'Completed'
                        ? 'text-[#14532D]'
                        : node.status === 'Needs Review'
                        ? 'text-[#B45309]'
                        : node.status === 'Failed'
                        ? 'text-[#881337]'
                        : 'text-port-muted'
                    }`}
                  />
                </div>
                <h3 className="text-xs font-semibold text-port-ink leading-snug">{node.name}</h3>
                <p className="text-[11px] text-port-slate mt-1 leading-relaxed">{node.description}</p>
              </div>

              <div className="mt-4 pt-2.5 border-t border-ledger-rule w-full">
                <div className="mb-1">{getStatusBadge(node.status)}</div>
                <div className="text-[11px] text-port-slate truncate" title={node.detail}>
                  {node.detail}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {shipment?.status === 'AWAITING_APPROVAL' && (
        <div className="px-6 py-3.5 bg-[#FFFBEB] border-t border-[#FDE68A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <UserCheck className="w-4 h-4 text-[#78350F] shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-semibold text-[#78350F]">Paused at human approval gate. </span>
              <span className="text-port-slate">
                Customs XML generation stays locked until a licensed broker approves or rejects this dossier.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onTriggerAction && onTriggerAction('approval')}
            className="bg-port-ink hover:bg-port-cobalt text-white font-semibold text-xs px-4 py-2 rounded transition-colors shrink-0"
          >
            Open Broker Sign-Off
          </button>
        </div>
      )}
    </section>
  );
}
