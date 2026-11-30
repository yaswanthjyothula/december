import React, { useState, useMemo } from 'react';
import { Download } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import PageHeader from '../../components/common/PageHeader';

export default function AdminAuditLogs() {
  const { state } = useAppData();
  const [category, setCategory] = useState('ALL');

  const logs = useMemo(() => {
    if (category === 'ALL') return state.auditLogs;
    return state.auditLogs.filter((l) => l.category === category);
  }, [state.auditLogs, category]);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tradeguard_audit_logs.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Audit Logs"
        description="Chronological activity ledger covering user activity, document uploads, compliance decisions, shipment updates, invoices, and permission changes."
        actions={
          <button
            type="button"
            onClick={exportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-tg-navy text-white text-xs font-medium"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
        }
      />

      <div className="bg-white border border-tg-border rounded-lg p-3 flex flex-wrap gap-1.5">
        {['ALL', 'COMPLIANCE', 'DOCUMENT', 'REQUEST', 'SHIPMENT', 'LOGISTICS', 'BILLING', 'PERMISSION', 'STAFF', 'AUTH'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-2.5 py-1 rounded text-xs font-medium ${
              category === cat ? 'bg-tg-navy text-white' : 'bg-tg-bg text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="bg-white border border-tg-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-tg-bg border-b border-tg-border text-tg-slate font-semibold">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-tg-border">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-tg-bg/40">
                  <td className="py-3 px-4 font-mono text-[11px] text-tg-slate whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-tg-bg border border-tg-border font-mono text-[10px] font-semibold">
                      {log.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900">{log.actor}</td>
                  <td className="py-3 px-4 font-mono text-[11px] text-tg-navy">{log.action}</td>
                  <td className="py-3 px-4 text-slate-700">{log.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
