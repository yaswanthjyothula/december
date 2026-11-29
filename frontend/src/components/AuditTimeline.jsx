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
      <div className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md p-12 text-center">
        <History className="w-8 h-8 text-kz-text-secondary mx-auto mb-3" />
        <h1 className="text-[22px] leading-[30px] font-semibold text-kz-text-primary">No audit events recorded yet</h1>
        <p className="text-[14px] text-kz-text-secondary mt-1.5">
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
    <section className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md">
      <div className="p-6 border-b border-kz-border-default flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] leading-[30px] font-semibold text-kz-text-primary">Regulatory audit log</h1>
          <p className="text-[14px] text-kz-text-secondary mt-0.5">
            Chronological record of automated checks and licensed broker determinations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-semibold bg-kz-purple-100 text-kz-primary-hover px-3 py-1 rounded-full tabular-nums">
            {auditLogs.length} events
          </span>

          <button
            type="button"
            onClick={handleCopyLogs}
            className="min-h-[40px] inline-flex items-center gap-1.5 text-[13px] font-medium text-kz-text-primary bg-kz-surface-primary hover:border-kz-primary hover:text-kz-primary border-2 border-kz-border-default px-3 py-1.5 rounded-md transition-colors"
            title="Copy audit trail JSON to clipboard"
          >
            {copied ? <Check className="w-4 h-4 text-kz-green-500" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportJSON}
            className="min-h-[40px] inline-flex items-center gap-1.5 text-[13px] font-medium text-white bg-kz-primary hover:bg-kz-primary-hover px-4 py-1.5 rounded-md transition-colors"
            title="Download audit trail as JSON file"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      <div className="p-6">
        <div className="relative pl-7 space-y-4 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-kz-border-default">
          {auditLogs.map((log) => {
            const Icon = getActionIcon(log.action);
            const isApproval = log.action.includes('APPROVED');
            const isCritical = log.action.includes('REJECTED') || (log.metadata && log.metadata.critical > 0);

            return (
              <div key={log.id} className="relative flex items-start gap-4">
                <div
                  className={`absolute -left-7 mt-2 w-6 h-6 rounded-full flex items-center justify-center border-2 bg-kz-surface-primary ${
                    isApproval
                      ? 'border-kz-green-500 text-kz-green-500'
                      : isCritical
                      ? 'border-kz-red-500 text-kz-red-500'
                      : 'border-kz-primary text-kz-primary'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>

                <div className="bg-kz-surface-secondary border-2 border-kz-border-default rounded-md p-4 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[14px] font-mono font-semibold text-kz-text-primary">
                        {log.action.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[12px] bg-kz-surface-primary border border-kz-border-default text-kz-text-secondary px-2.5 py-0.5 rounded-full font-medium">
                        {log.agent}
                      </span>
                    </div>
                    <span className="text-[12px] text-kz-text-secondary font-mono tabular-nums">
                      {new Date(log.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                    </span>
                  </div>

                  <p className="text-[14px] text-kz-text-primary mt-1.5 leading-5 max-w-[75ch]">{log.description}</p>

                  {log.metadata && Object.keys(log.metadata).length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-kz-border-default flex flex-wrap gap-2 text-[12px] font-mono text-kz-text-secondary">
                      {Object.entries(log.metadata).map(([k, v]) => (
                        <span key={k} className="bg-kz-surface-primary px-2.5 py-0.5 rounded-sm border border-kz-border-default [overflow-wrap:anywhere]">
                          {k}: <strong className="text-kz-text-primary">{String(v)}</strong>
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
