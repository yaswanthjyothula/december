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
          <span className="inline-flex items-center gap-1 bg-kz-green-100 text-kz-green-700 px-2 py-0.5 rounded-full text-[11px] font-semibold">
            <CheckCircle2 className="w-3 h-3 text-kz-green-500" /> Completed
          </span>
        );
      case 'Processing':
        return (
          <span className="inline-flex items-center gap-1 bg-kz-purple-100 text-kz-primary-hover px-2 py-0.5 rounded-full text-[11px] font-semibold">
            <Clock className="w-3 h-3 text-kz-primary" /> In progress
          </span>
        );
      case 'Needs Review':
        return (
          <span className="inline-flex items-center gap-1 bg-kz-yellow-100 text-kz-yellow-700 px-2 py-0.5 rounded-full text-[11px] font-semibold">
            <AlertCircle className="w-3 h-3 text-kz-yellow-600" /> Review needed
          </span>
        );
      case 'Failed':
        return (
          <span className="inline-flex items-center gap-1 bg-kz-red-100 text-kz-red-700 px-2 py-0.5 rounded-full text-[11px] font-semibold">
            <AlertCircle className="w-3 h-3 text-kz-red-500" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 bg-kz-surface-tertiary text-kz-text-secondary px-2 py-0.5 rounded-full text-[11px] font-medium">
            <Clock className="w-3 h-3" /> Pending
          </span>
        );
    }
  };

  return (
    <section className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md overflow-hidden">
      <div className="p-6 border-b border-kz-border-default flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[22px] leading-[30px] font-semibold text-kz-text-primary">
            LangGraph verification sequence
          </h2>
          <p className="text-[14px] text-kz-text-secondary mt-0.5">
            Ordered state progression from document extraction through mandatory broker sign-off. Select any step to inspect.
          </p>
        </div>
        <div className="text-[13px] flex items-center gap-2">
          <span className="text-kz-text-secondary font-semibold">State</span>
          <span className="font-mono font-semibold text-kz-primary-hover bg-kz-purple-100 px-3 py-1 rounded-full">
            {shipment?.status || 'IDLE'}
          </span>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-7 gap-3">
        {nodes.map((node, index) => {
          const Icon = node.icon;
          const isCurrent = node.status === 'Processing' || node.status === 'Needs Review';
          const isComplete = node.status === 'Completed';
          const isFailed = node.status === 'Failed';

          return (
            <button
              key={node.id}
              type="button"
              onClick={() => onTriggerAction && onTriggerAction(node.tab)}
              className={`p-4 border-2 rounded-md flex flex-col justify-between text-left transition-colors ${
                isCurrent
                  ? 'border-kz-primary bg-kz-purple-100/50'
                  : isComplete
                  ? 'border-kz-green-500 bg-kz-green-100/30 hover:border-kz-primary'
                  : isFailed
                  ? 'border-kz-red-500 bg-kz-red-100/50'
                  : 'border-kz-border-default bg-kz-surface-primary hover:border-kz-gray-400'
              }`}
              title={`Inspect ${node.name}`}
            >
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-semibold tabular-nums ${
                      isComplete
                        ? 'bg-kz-green-500 text-white'
                        : isCurrent
                        ? 'bg-kz-primary text-white'
                        : isFailed
                        ? 'bg-kz-red-500 text-white'
                        : 'border-2 border-kz-border-default text-kz-text-secondary'
                    }`}
                  >
                    {index + 1}
                  </span>
                  <Icon
                    className={`w-4 h-4 ${
                      isComplete
                        ? 'text-kz-green-500'
                        : isCurrent
                        ? 'text-kz-primary'
                        : isFailed
                        ? 'text-kz-red-500'
                        : 'text-kz-text-secondary'
                    }`}
                  />
                </div>
                <h3 className="text-[14px] font-semibold text-kz-text-primary leading-5">{node.name}</h3>
                <p className="text-[12px] text-kz-text-secondary mt-1 leading-[18px]">{node.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-kz-border-default w-full">
                <div className="mb-1.5">{getStatusBadge(node.status)}</div>
                <div className="text-[12px] text-kz-text-primary truncate" title={node.detail}>
                  {node.detail}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {shipment?.status === 'AWAITING_APPROVAL' && (
        <div className="mx-6 mb-6 p-4 bg-kz-yellow-100 border-2 border-kz-yellow-500 rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <UserCheck className="w-5 h-5 text-kz-yellow-700 shrink-0 mt-0.5" />
            <div className="text-[14px]">
              <strong className="text-kz-yellow-700">Paused at human approval gate. </strong>
              <span className="text-kz-text-primary">
                Customs XML generation stays locked until a licensed broker approves or rejects this dossier.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onTriggerAction && onTriggerAction('approval')}
            className="min-h-[40px] bg-kz-primary hover:bg-kz-primary-hover text-white font-medium text-[14px] px-5 py-2 rounded-md transition-colors shrink-0"
          >
            Open Broker Sign-Off
          </button>
        </div>
      )}
    </section>
  );
}
