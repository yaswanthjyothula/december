import React from 'react';

export default function KpiCard({ label, value, helper, icon: Icon, tone = 'navy' }) {
  const toneClasses = {
    navy: 'bg-tg-navy/10 text-tg-navy',
    teal: 'bg-tg-teal-light text-tg-teal',
    amber: 'bg-amber-50 text-amber-700',
    rose: 'bg-rose-50 text-rose-700',
    slate: 'bg-slate-100 text-slate-700',
  };

  return (
    <div className="bg-white border border-tg-border rounded-lg p-4 shadow-2xs">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-tg-slate">{label}</p>
          <p className="text-2xl font-semibold text-slate-900 mt-1 tabular-nums">{value}</p>
        </div>
        {Icon && (
          <div className={`p-2 rounded-md ${toneClasses[tone] || toneClasses.navy}`}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>
      {helper && <p className="text-[11px] text-tg-slate mt-2">{helper}</p>}
    </div>
  );
}
