import React, { useState } from 'react';
import { History, CheckCircle2, Shield, UserCheck, FileSearch, Scale, FileCode, Clock, Download, Copy, Check } from 'lucide-react';

export default function AuditTimeline({ auditLogs }) {
  const [copied, setCopied] = useState(false);

  const handleExportJSON = () => {
    if (!auditLogs || auditLogs.length === 0) return;
    const blob = new Blob([JSON.stringify(auditLogs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit_trail_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyLogs = () => {
    if (!auditLogs || auditLogs.length === 0) return;
    navigator.clipboard.writeText(JSON.stringify(auditLogs, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  if (!auditLogs || auditLogs.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
        <History className="w-8 h-8 text-slate-400 mx-auto mb-2" />
        <h3 className="text-sm font-semibold text-slate-700">No Audit Trail Recorded Yet</h3>
        <p className="text-xs text-slate-500 mt-1">Actions taken across this shipment will be immutably recorded here.</p>
      </div>
    );
  }

  const getActionIcon = (action) => {
    if (action.includes('UPLOAD')) return FileSearch;
    if (action.includes('AUDIT')) return Scale;
    if (action.includes('CLASSIFICATION')) return Shield;
    if (action.includes('SANCTIONS')) return Shield;
    if (action.includes('DECISION') || action.includes('APPROVED')) return UserCheck;
    if (action.includes('XML')) return FileCode;
    return Clock;
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <History className="w-5 h-5 text-blue-600" />
            Immutable Regulatory Audit Trail
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Cryptographically timestamped chronological log of all AI agent decisions and human broker determinations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
            {auditLogs.length} Events Logged
          </span>

          <button
            onClick={handleCopyLogs}
            className="flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-md transition-colors"
            title="Copy audit trail JSON to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1 text-xs font-semibold text-white bg-slate-900 hover:bg-blue-600 px-3 py-1 rounded-md transition-colors shadow-2xs"
            title="Download audit trail as JSON file"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
        {auditLogs.map((log) => {
          const Icon = getActionIcon(log.action);
          const isApproval = log.action.includes('APPROVED');
          const isCritical = log.action.includes('REJECTED') || (log.metadata && log.metadata.critical > 0);

          return (
            <div key={log.id} className="relative flex items-start gap-4">
              {/* Dot Icon */}
              <div className={`absolute -left-6 mt-1 w-6 h-6 rounded-full flex items-center justify-center border-2 bg-white ${
                isApproval 
                  ? 'border-emerald-600 text-emerald-600' 
                  : isCritical 
                  ? 'border-rose-600 text-rose-600' 
                  : 'border-blue-600 text-blue-600'
              }`}>
                <Icon className="w-3 h-3" />
              </div>

              {/* Content Card */}
              <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-4 flex-1">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold font-mono text-slate-900 uppercase">
                      {log.action.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[10px] bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded font-semibold">
                      Agent: {log.agent}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>

                <p className="text-xs text-slate-700 mt-1 leading-relaxed">{log.description}</p>

                {log.metadata && Object.keys(log.metadata).length > 0 && (
                  <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex flex-wrap gap-2 text-[10px] font-mono text-slate-500">
                    {Object.entries(log.metadata).map(([k, v]) => (
                      <span key={k} className="bg-white px-2 py-0.5 rounded border border-slate-200">
                        {k}: <strong className="text-slate-800">{String(v)}</strong>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
