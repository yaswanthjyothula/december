import React, { useState } from 'react';
import { Lock, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { PERMISSION_DEFINITIONS } from '../../config/permissions';
import { DEPARTMENT_LABELS } from '../../config/roles';
import PageHeader from '../../components/common/PageHeader';

export default function StaffProfile() {
  const { user } = useAuth();
  const { updateUserProfile } = useAppData();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    updateUserProfile(user.id, { name, phone });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Staff Profile & Assigned Access"
        description="Update personal contact information. Department assignments and permissions are managed exclusively by Administrators."
      />

      {saved && (
        <div className="p-3 bg-tg-teal-light border border-tg-teal/30 rounded-md text-xs text-tg-teal-dark flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Profile updated.</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-6 bg-white border border-tg-border rounded-lg p-5 space-y-4 text-xs">
          <h2 className="text-sm font-semibold text-slate-900">Contact Details</h2>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Full Name</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 border border-tg-border rounded-md" />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Email Address</label>
            <input type="email" disabled value={user?.email || ''} className="w-full px-3 py-2 border border-tg-border rounded-md bg-tg-bg text-tg-slate" />
          </div>
          <div>
            <label className="block font-medium text-slate-700 mb-1">Phone Number</label>
            <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 border border-tg-border rounded-md" />
          </div>
          <button type="submit" className="px-4 py-2 rounded-md bg-tg-navy text-white font-medium">
            Save Contact Details
          </button>
        </form>

        <div className="lg:col-span-6 bg-white border border-tg-border rounded-lg p-5 space-y-4 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-tg-border">
            <h2 className="text-sm font-semibold text-slate-900">Assigned Department & Permissions</h2>
            <Lock className="w-4 h-4 text-tg-slate" />
          </div>

          <div className="p-3 bg-tg-bg border border-tg-border rounded-md space-y-1">
            <div><span className="text-tg-slate">Employee ID:</span> <strong className="font-mono">{user?.employeeId}</strong></div>
            <div><span className="text-tg-slate">Department:</span> <strong>{DEPARTMENT_LABELS[user?.department] || user?.department}</strong></div>
            <div><span className="text-tg-slate">Job Role:</span> <strong>{user?.jobTitle}</strong></div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold uppercase text-tg-slate">Active Permissions (Read-Only)</div>
            <ul className="space-y-1">
              {(user?.permissions || []).map((key) => {
                const def = PERMISSION_DEFINITIONS.find((p) => p.key === key);
                return (
                  <li key={key} className="py-1 px-2.5 bg-tg-bg rounded border border-tg-border text-slate-800">
                    {def?.label || key}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
