import React, { useState } from 'react';
import { UserPlus, Shield, CheckCircle2, X } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { ROLES, DEPARTMENTS, DEPARTMENT_LABELS } from '../../config/roles';
import { PERMISSION_DEFINITIONS, DEFAULT_DEPARTMENT_PERMISSIONS } from '../../config/permissions';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';

export default function AdminStaff() {
  const { state, createStaffMember, updateStaffMember } = useAppData();
  const { user: adminUser } = useAuth();

  const staffMembers = state.users.filter((u) => u.role === ROLES.STAFF);
  const [selectedStaffId, setSelectedStaffId] = useState(staffMembers[0]?.id || '');
  const [createOpen, setCreateOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const [newEmp, setNewEmp] = useState({
    name: '',
    email: '',
    employeeId: '',
    department: DEPARTMENTS.CUSTOMS,
    jobTitle: 'Customs Compliance Specialist',
    password: 'Staff123!',
    permissions: [...DEFAULT_DEPARTMENT_PERMISSIONS[DEPARTMENTS.CUSTOMS]],
  });

  const selectedStaff = staffMembers.find((s) => s.id === selectedStaffId) || staffMembers[0] || null;

  const groupedPermissions = ['Customs', 'Logistics', 'Billing', 'Administration'].map((cat) => ({
    category: cat,
    items: PERMISSION_DEFINITIONS.filter((p) => p.category === cat),
  }));

  const handleTogglePermission = (permKey) => {
    if (!selectedStaff) return;
    const current = selectedStaff.permissions || [];
    const nextPerms = current.includes(permKey)
      ? current.filter((p) => p !== permKey)
      : [...current, permKey];

    updateStaffMember(selectedStaff.id, { permissions: nextPerms }, adminUser);
    setNotice(`Updated permissions for ${selectedStaff.name}. Changes apply immediately.`);
  };

  const handleDepartmentChange = (dept) => {
    if (!selectedStaff) return;
    updateStaffMember(
      selectedStaff.id,
      {
        department: dept,
        permissions: [...(DEFAULT_DEPARTMENT_PERMISSIONS[dept] || [])],
      },
      adminUser
    );
    setNotice(`Assigned ${selectedStaff.name} to ${dept} with department default permissions.`);
  };

  const handleCreateEmployee = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const created = await createStaffMember(newEmp, adminUser);
      setSelectedStaffId(created.id);
      setCreateOpen(false);
      setNotice(`Created employee ${created.name} (${created.employeeId}) in ${created.department}.`);
      setNewEmp({
        name: '',
        email: '',
        employeeId: '',
        department: DEPARTMENTS.CUSTOMS,
        jobTitle: 'Customs Compliance Specialist',
        password: 'Staff123!',
        permissions: [...DEFAULT_DEPARTMENT_PERMISSIONS[DEPARTMENTS.CUSTOMS]],
      });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff Management & Permission Configuration"
        description="Create staff accounts, assign departments, activate or deactivate members, and configure granular module permissions."
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-tg-navy hover:bg-tg-navy-dark text-white text-xs font-medium"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add Employee</span>
          </button>
        }
      />

      {notice && (
        <div className="p-3 rounded-md bg-tg-teal-light border border-tg-teal/30 text-xs text-tg-teal-dark flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Staff Roster Table */}
        <div className="lg:col-span-5 bg-white border border-tg-border rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-tg-border flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Employee Directory ({staffMembers.length})</h2>
            <span className="text-[11px] text-tg-slate">Select to configure</span>
          </div>

          <div className="divide-y divide-tg-border">
            {staffMembers.map((st) => {
              const isSelected = selectedStaff?.id === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedStaffId(st.id)}
                  className={`w-full text-left p-4 transition-colors ${
                    isSelected ? 'bg-tg-bg border-l-2 border-tg-navy' : 'hover:bg-tg-bg/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-semibold text-xs text-slate-900">{st.name}</div>
                    <StatusBadge status={st.active ? 'Active' : 'Inactive'} />
                  </div>
                  <div className="text-[11px] text-tg-slate mt-0.5">
                    {st.email} · <span className="font-mono">{st.employeeId}</span>
                  </div>
                  <div className="flex items-center justify-between mt-2 text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-white border border-tg-border font-medium text-tg-navy">
                      {st.department}
                    </span>
                    <span className="text-tg-slate">
                      {(st.permissions || []).length} permissions enabled
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Permission Configuration Panel */}
        <div className="lg:col-span-7 bg-white border border-tg-border rounded-lg p-6 space-y-6">
          {selectedStaff ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-tg-border">
                <div>
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-tg-navy" />
                    <h2 className="text-base font-semibold text-slate-900">{selectedStaff.name}</h2>
                    <span className="font-mono text-xs text-tg-slate">({selectedStaff.employeeId})</span>
                  </div>
                  <p className="text-xs text-tg-slate mt-0.5">{selectedStaff.email}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    updateStaffMember(selectedStaff.id, { active: !selectedStaff.active }, adminUser);
                    setNotice(`${selectedStaff.name} is now ${!selectedStaff.active ? 'Active' : 'Deactivated'}.`);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium border ${
                    selectedStaff.active
                      ? 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  {selectedStaff.active ? 'Deactivate Account' : 'Reactivate Account'}
                </button>
              </div>

              {/* Department & Job Role */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Assigned Department</label>
                  <select
                    value={selectedStaff.department || DEPARTMENTS.CUSTOMS}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    className="w-full px-3 py-2 border border-tg-border rounded-md bg-white"
                  >
                    {Object.entries(DEPARTMENT_LABELS).map(([deptKey, label]) => (
                      <option key={deptKey} value={deptKey}>{label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">Job Role Title</label>
                  <input
                    type="text"
                    value={selectedStaff.jobTitle || ''}
                    onChange={(e) =>
                      updateStaffMember(selectedStaff.id, { jobTitle: e.target.value }, adminUser)
                    }
                    className="w-full px-3 py-2 border border-tg-border rounded-md"
                  />
                </div>
              </div>

              {/* Granular Permission Switches */}
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-tg-slate">
                    Module & Action Permissions
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleDepartmentChange(selectedStaff.department || DEPARTMENTS.CUSTOMS)}
                    className="text-xs font-medium text-tg-navy hover:text-tg-teal"
                  >
                    Reset to Department Defaults
                  </button>
                </div>

                {groupedPermissions.map((group) => (
                  <div key={group.category} className="border border-tg-border rounded-md overflow-hidden">
                    <div className="bg-tg-bg px-3.5 py-2 border-b border-tg-border text-xs font-semibold text-slate-800">
                      {group.category} Access
                    </div>
                    <div className="divide-y divide-tg-border">
                      {group.items.map((perm) => {
                        const enabled = (selectedStaff.permissions || []).includes(perm.key);
                        return (
                          <label
                            key={perm.key}
                            className="flex items-center justify-between gap-4 px-3.5 py-2.5 text-xs hover:bg-tg-bg/40 cursor-pointer"
                          >
                            <div>
                              <div className="font-medium text-slate-900">{perm.label}</div>
                              <div className="text-[11px] text-tg-slate">{perm.description}</div>
                            </div>
                            <input
                              type="checkbox"
                              checked={enabled}
                              onChange={() => handleTogglePermission(perm.key)}
                              className="h-4 w-4 rounded border-tg-border text-tg-navy cursor-pointer"
                            />
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-xs text-tg-slate">Select a staff member to manage permissions.</div>
          )}
        </div>
      </div>

      {/* Add Employee Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-tg-border rounded-lg max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-tg-border">
              <h3 className="text-sm font-semibold text-slate-900">Create Staff Account</h3>
              <button type="button" onClick={() => setCreateOpen(false)}><X className="w-4 h-4 text-tg-slate" /></button>
            </div>

            {error && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded text-xs text-rose-800">{error}</div>
            )}

            <form onSubmit={handleCreateEmployee} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Full Name *</label>
                  <input required type="text" value={newEmp.name} onChange={(e) => setNewEmp({ ...newEmp, name: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Employee ID *</label>
                  <input required type="text" placeholder="EMP-401" value={newEmp.employeeId} onChange={(e) => setNewEmp({ ...newEmp, employeeId: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md font-mono" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Email *</label>
                  <input required type="email" placeholder="alex@tradeguard.demo" value={newEmp.email} onChange={(e) => setNewEmp({ ...newEmp, email: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Initial Password *</label>
                  <input required type="text" value={newEmp.password} onChange={(e) => setNewEmp({ ...newEmp, password: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md font-mono" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Department</label>
                  <select
                    value={newEmp.department}
                    onChange={(e) =>
                      setNewEmp({
                        ...newEmp,
                        department: e.target.value,
                        permissions: [...(DEFAULT_DEPARTMENT_PERMISSIONS[e.target.value] || [])],
                      })
                    }
                    className="w-full px-3 py-2 border border-tg-border rounded-md bg-white"
                  >
                    <option value={DEPARTMENTS.CUSTOMS}>Customs</option>
                    <option value={DEPARTMENTS.LOGISTICS}>Logistics</option>
                    <option value={DEPARTMENTS.BILLING}>Billing</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Job Role Title</label>
                  <input type="text" value={newEmp.jobTitle} onChange={(e) => setNewEmp({ ...newEmp, jobTitle: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1.5">Assigned Permissions</label>
                <div className="max-h-44 overflow-y-auto border border-tg-border rounded-md divide-y divide-tg-border">
                  {PERMISSION_DEFINITIONS.map((perm) => {
                    const checked = newEmp.permissions.includes(perm.key);
                    return (
                      <label key={perm.key} className="flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-tg-bg/40">
                        <span>{perm.label}</span>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const next = checked
                              ? newEmp.permissions.filter((p) => p !== perm.key)
                              : [...newEmp.permissions, perm.key];
                            setNewEmp({ ...newEmp, permissions: next });
                          }}
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setCreateOpen(false)} className="px-3.5 py-2 rounded-md border border-tg-border">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-md bg-tg-navy text-white font-medium">Create Staff Account</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
