import React, { useState } from 'react';
import { RotateCcw, CheckCircle2 } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';

export default function AdminSettings() {
  const { state, updateSettings, resetAllDemoData } = useAppData();
  const { user } = useAuth();
  const [form, setForm] = useState(state.settings);
  const [notice, setNotice] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings(form, user);
    setNotice('Platform settings updated.');
  };

  const handleReset = () => {
    if (!window.confirm('Reset all TradeGuard prototype shipments, requests, staff permissions, and invoices back to defaults?')) return;
    resetAllDemoData();
    setNotice('Prototype data reset to initial demo state.');
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Platform Settings"
        description="Configure compliance verification tolerances, prototype demo options, and API bridge configuration."
      />

      {notice && (
        <div className="p-3 bg-tg-teal-light border border-tg-teal/30 rounded-md text-xs text-tg-teal-dark flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white border border-tg-border rounded-lg p-6 space-y-4 text-xs">
        <div>
          <label className="block font-medium text-slate-700 mb-1">Platform Display Name</label>
          <input type="text" value={form.platformName} onChange={(e) => setForm({ ...form, platformName: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Weight Tolerance (%)</label>
            <input type="number" step="0.1" value={form.weightTolerancePercent} onChange={(e) => setForm({ ...form, weightTolerancePercent: Number(e.target.value) })} className="w-full px-3 py-2 border border-tg-border rounded-md font-mono" />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">HS Review Threshold</label>
            <input type="number" step="0.01" min="0" max="1" value={form.hsConfidenceReviewThreshold} onChange={(e) => setForm({ ...form, hsConfidenceReviewThreshold: Number(e.target.value) })} className="w-full px-3 py-2 border border-tg-border rounded-md font-mono" />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Sanctions Fuzzy Min (%)</label>
            <input type="number" min="1" max="100" value={form.sanctionsFuzzyThreshold} onChange={(e) => setForm({ ...form, sanctionsFuzzyThreshold: Number(e.target.value) })} className="w-full px-3 py-2 border border-tg-border rounded-md font-mono" />
          </div>
        </div>

        <div>
          <label className="block font-medium text-slate-700 mb-1">Future FastAPI Backend Endpoint URL</label>
          <input type="text" value={form.apiBridgeUrl} onChange={(e) => setForm({ ...form, apiBridgeUrl: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md font-mono" />
        </div>

        <label className="flex items-center gap-2 text-slate-700 pt-1">
          <input
            type="checkbox"
            checked={Boolean(form.demoModeEnabled)}
            onChange={(e) => setForm({ ...form, demoModeEnabled: e.target.checked })}
          />
          <span>Show Prototype Demo Credentials on Login Screen</span>
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-tg-border">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-rose-200 bg-rose-50 text-rose-800 font-medium"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Prototype Demo Data</span>
          </button>

          <button type="submit" className="px-4 py-2 rounded-md bg-tg-navy text-white font-medium">
            Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
}
