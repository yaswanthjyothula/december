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
  AlertCircle, 
  ArrowRight,
  Sparkles
} from 'lucide-react';

export default function WorkflowVisualizer({ shipment, onTriggerAction }) {
  const nodes = [
    {
      id: 'extract',
      name: 'Document Extraction',
      description: 'Multi-modal PDF parsing via Gemini & PyMuPDF',
      icon: FileSearch,
      status: shipment?.extracted_data ? 'Completed' : (shipment?.status === 'UPLOADED' ? 'Processing' : 'Pending'),
      detail: shipment?.extracted_data ? `${(shipment.extracted_data.overall_confidence * 100).toFixed(0)}% confidence` : 'Waiting for PDF upload',
      tab: 'analysis'
    },
    {
      id: 'auditor',
      name: 'Document Auditor',
      description: 'Deterministic cross-document triangulation matrix',
      icon: Scale,
      status: shipment?.audit_report ? (shipment.audit_report.has_discrepancies ? 'Needs Review' : 'Completed') : (shipment?.extracted_data ? 'Processing' : 'Pending'),
      detail: shipment?.audit_report ? (shipment.audit_report.has_discrepancies ? `${shipment.audit_report.total_discrepancies} Discrepancy(ies)` : 'Zero Mismatches') : 'Pending extraction',
      tab: 'analysis'
    },
    {
      id: 'hs',
      name: 'HS Classifier',
      description: 'Curated WCO 6-digit tariff index + GRI reasoning',
      icon: BookOpen,
      status: shipment?.hs_result ? (shipment.hs_result.requires_human_review ? 'Needs Review' : 'Completed') : 'Pending',
      detail: shipment?.hs_result ? `HS: ${shipment.hs_result.suggested_code} (${(shipment.hs_result.confidence_score * 100).toFixed(0)}%)` : 'Pending audit',
      tab: 'hs'
    },
    {
      id: 'sanctions',
      name: 'Sanctions Checker',
      description: 'Fuzzy entity screening against OFAC/UN demo dataset',
      icon: ShieldAlert,
      status: shipment?.sanctions_result ? (shipment.sanctions_result.is_cleared ? 'Completed' : 'Needs Review') : 'Pending',
      detail: shipment?.sanctions_result ? (shipment.sanctions_result.is_cleared ? 'Parties Cleared' : `${shipment.sanctions_result.total_hits} Risk Hit(s)`) : 'Pending classification',
      tab: 'sanctions'
    },
    {
      id: 'decision',
      name: 'Compliance Decision',
      description: 'Risk assessment & compliance gatekeeper',
      icon: CheckCircle2,
      status: shipment?.status === 'AWAITING_APPROVAL' || shipment?.status === 'APPROVED' || shipment?.status === 'REJECTED' ? 'Completed' : 'Pending',
      detail: shipment?.overall_risk_score ? `Risk: ${shipment.overall_risk_score}` : 'Pending checks',
      tab: 'approval'
    },
    {
      id: 'approval',
      name: 'Human Approval (HITL)',
      description: 'Licensed customs broker verification & sign-off',
      icon: UserCheck,
      status: shipment?.status === 'APPROVED' ? 'Completed' : (shipment?.status === 'REJECTED' ? 'Failed' : (shipment?.status === 'AWAITING_APPROVAL' ? 'Needs Review' : 'Pending')),
      detail: shipment?.approval_record ? `${shipment.approval_record.status} by ${shipment.approval_record.reviewer_name}` : 'Awaiting Reviewer Action',
      tab: 'approval'
    },
    {
      id: 'edi',
      name: 'EDI / XML Generator',
      description: 'WCO Data Model v3.0 declaration builder',
      icon: FileCode,
      status: shipment?.customs_xml ? 'Completed' : (shipment?.status === 'APPROVED' ? 'Processing' : 'Pending'),
      detail: shipment?.customs_xml ? 'WCO XML Generated' : 'Blocked until approval',
      tab: 'declaration'
    }
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full text-xs font-semibold">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Completed
          </span>
        );
      case 'Processing':
        return (
          <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full text-xs font-semibold animate-pulse">
            <Clock className="w-3 h-3 text-blue-600 animate-spin" /> Processing
          </span>
        );
      case 'Needs Review':
        return (
          <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-0.5 rounded-full text-xs font-semibold">
            <AlertCircle className="w-3 h-3 text-amber-600" /> Needs Review
          </span>
        );
      case 'Failed':
        return (
          <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-0.5 rounded-full text-xs font-semibold">
            <AlertCircle className="w-3 h-3 text-rose-600" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-500 border border-slate-200 px-2.5 py-0.5 rounded-full text-xs font-medium">
            <Clock className="w-3 h-3 text-slate-400" /> Pending
          </span>
        );
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            LangGraph Autonomous Agent Workflow
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Cyclic state machine orchestrating AI extraction, deterministic validation, tariff reasoning, and Human-in-the-Loop review.
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Overall Pipeline Status</span>
          <div className="text-sm font-bold text-slate-800 mt-0.5 font-mono">
            {shipment?.status || 'IDLE'}
          </div>
        </div>
      </div>

      {/* Visual Pipeline Nodes */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-3 relative">
        {nodes.map((node, index) => {
          const Icon = node.icon;
          const isCurrent = node.status === 'Processing' || node.status === 'Needs Review';
          return (
            <div 
              key={node.id} 
              className="relative flex flex-col cursor-pointer group"
              onClick={() => onTriggerAction && onTriggerAction(node.tab)}
              title={`Click to inspect ${node.name}`}
            >
              <div className={`p-4 rounded-xl border transition-all h-full flex flex-col justify-between group-hover:border-blue-400 group-hover:shadow-xs ${
                isCurrent
                  ? 'border-blue-400 bg-blue-50/40 shadow-sm ring-2 ring-blue-500/20'
                  : node.status === 'Completed'
                  ? 'border-emerald-200 bg-emerald-50/20'
                  : node.status === 'Failed'
                  ? 'border-rose-200 bg-rose-50/20'
                  : 'border-slate-200 bg-slate-50/50'
              }`}>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold text-slate-400 font-mono">STEP 0{index + 1}</span>
                    <div className="p-1.5 rounded-lg bg-white border border-slate-200 shadow-2xs group-hover:border-blue-300">
                      <Icon className={`w-4 h-4 ${
                        node.status === 'Completed' ? 'text-emerald-600' :
                        node.status === 'Needs Review' ? 'text-amber-600' :
                        node.status === 'Failed' ? 'text-rose-600' : 'text-slate-600'
                      }`} />
                    </div>
                  </div>
                  <h3 className="text-xs font-bold text-slate-900 leading-snug group-hover:text-blue-600 transition-colors">{node.name}</h3>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{node.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100">
                  <div className="mb-1.5">{getStatusBadge(node.status)}</div>
                  <div className="text-[11px] font-medium text-slate-600 truncate" title={node.detail}>
                    {node.detail}
                  </div>
                </div>
              </div>

              {/* Connecting Arrow */}
              {index < nodes.length - 1 && (
                <div className="hidden md:flex absolute -right-2 top-1/2 -translate-y-1/2 z-10 text-slate-300 pointer-events-none">
                  <ArrowRight className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Human Approval Gate Alert */}
      {shipment?.status === 'AWAITING_APPROVAL' && (
        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-amber-100 p-2 rounded-lg text-amber-700">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-900">LangGraph Execution Paused at Human Approval Gate</h4>
              <p className="text-xs text-amber-700 mt-0.5">
                The agent has finished auditing and screening. Customs declaration XML is strictly withheld until human sign-off.
              </p>
            </div>
          </div>
          <button
            onClick={() => onTriggerAction && onTriggerAction('approval')}
            className="bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs px-4 py-2 rounded-lg shadow-sm transition-all"
          >
            Go to Approval Center →
          </button>
        </div>
      )}
    </div>
  );
}
