import React, { useState } from 'react';
import { History, Shield, UserCheck, FileSearch, Scale, FileCode, Clock, Download, Copy, Check } from 'lucide-react';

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
      <div className="bg-ledger-sheet border border-ledger-rule p-12 text-center">
        <History className="w-8 h-8 text-port-muted mx-auto mb-2.5" />
        <h3 className="text-sm font-semibold text-port-ink">No audit events recorded yet</h3>
        <p className="text-xs text-port-slate mt-1">
          Every extraction, discrepancy check, and broker sign-off is appended chronologically here.
        </p>
      </div>
    );
  }

  const getActionIcon = (action) => {
    if (action.includes('UPLOAD')) return FileSearch;
    if (action.includes('AUDIT')) return Scale;
    if (action.includes('CLASSIFICATION') || action.includes('SANCTIONS')) return Shield;
    if (action.includes('DECISION') || action.includes('APPROVED')) return UserCheck;
    if (action.includes('XML')) return FileCode;
    return Clock;
  };

  return (
    <section className="bg-ledger-sheet border border-ledger-rule">
      <div className="px-6 py-4 border-b border-ledger-rule flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-port-ink">Regulatory audit log</h2>
          <p className="text-xs text-port-slate mt-0.5">
            Chronological record of automated checks and licensed broker determinations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono text-port-ink bg-ledger-paper border border-ledger-rule px-2.5 py-1 rounded tabular-nums">
            {auditLogs.length} events
          </span>

          <button
            type="button"
            onClick={handleCopyLogs}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-port-ink bg-ledger-paper hover:bg-ledger-well border border-ledger-rule px-2.5 py-1 rounded transition-colors"
            title="Copy audit trail JSON to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#14532D]" /> : <Copy className="w-3.5 h-3.5 text-port-slate" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportJSON}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-port-ink hover:bg-port-cobalt px-3 py-1 rounded transition-colors"
            title="Download audit trail as JSON file"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      <div className="p-6">
        <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-px before:bg-ledger-rule">
          {auditLogs.map((log) => {
            const Icon = getActionIcon(log.action);
            const isApproval = log.action.includes('APPROVED');
            const isCritical = log.action.includes('REJECTED') || (log.metadata && log.metadata.critical > 0);

            return (
              <div key={log.id} className="relative flex items-start gap-4">
                <div
                  className={`absolute -left-6 mt-2 w-5 h-5 rounded-full flex items-center justify-center border bg-white ${
                    isApproval
                      ? 'border-[#14532D] text-[#14532D]'
                      : isCritical
                      ? 'border-[#881337] text-[#881337]'
                      : 'border-port-cobalt text-port-cobalt'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                </div>

                <div className="bg-ledger-paper border border-ledger-rule p-4 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-semibold text-port-ink">
                        {log.action.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[11px] bg-white border border-ledger-rule text-port-slate px-2 py-0.5 rounded">
                        {log.agent}
                      </span>
                    </div>
                    <span className="text-[11px] text-port-muted font-mono tabular-nums">
                      {new Date(log.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                    </span>
                  </div>

                  <p className="text-xs text-port-slate mt-1.5 leading-relaxed max-w-[75ch]">{log.description}</p>

                  {log.metadata && Object.keys(log.metadata).length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-ledger-rule flex flex-wrap gap-2 text-[11px] font-mono text-port-slate">
                      {Object.entries(log.metadata).map(([k, v]) => (
                        <span key={k} className="bg-white px-2 py-0.5 border border-ledger-rule">
                          {k}: <strong className="text-port-ink">{String(v)}</strong>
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
    </section>
  );
}
