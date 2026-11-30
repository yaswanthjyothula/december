import React from 'react';
import { Link } from 'react-router-dom';
import { useAppData } from '../../context/AppDataContext';
import { DEPARTMENTS, DEPARTMENT_LABELS, ROLES } from '../../config/roles';
import { DEFAULT_DEPARTMENT_PERMISSIONS, PERMISSION_DEFINITIONS } from '../../config/permissions';
import PageHeader from '../../components/common/PageHeader';

export default function AdminDepartments() {
  const { state } = useAppData();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Department Management"
        description="Operational departments and default role permission templates across Customs, Logistics, and Billing."
        actions={
          <Link to="/admin/staff" className="px-4 py-2 rounded-md bg-tg-navy text-white text-xs font-medium">
            Configure Employee Permissions
          </Link>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {Object.values(DEPARTMENTS).map((dept) => {
          const members = state.users.filter((u) => u.role === ROLES.STAFF && u.department === dept);
          const defaults = DEFAULT_DEPARTMENT_PERMISSIONS[dept] || [];
          return (
            <div key={dept} className="bg-white border border-tg-border rounded-lg p-5 space-y-4">
              <div className="border-b border-tg-border pb-3">
                <div className="text-[11px] font-mono text-tg-teal font-semibold">{dept}</div>
                <h2 className="text-base font-semibold text-slate-900 mt-0.5">{DEPARTMENT_LABELS[dept]}</h2>
                <p className="text-xs text-tg-slate mt-1">{members.length} assigned staff member(s)</p>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase text-tg-slate">Default Permissions</div>
                <ul className="space-y-1 text-xs text-slate-700">
                  {defaults.map((key) => {
                    const def = PERMISSION_DEFINITIONS.find((p) => p.key === key);
                    return <li key={key} className="py-1 border-b border-tg-border/60 last:border-none">{def?.label || key}</li>;
                  })}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
