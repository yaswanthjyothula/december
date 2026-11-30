import React from 'react';
import { useAppData } from '../../context/AppDataContext';
import { ROLES } from '../../config/roles';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';

export default function AdminCustomers() {
  const { state, updateStaffMember } = useAppData();
  const customers = state.users.filter((u) => u.role === ROLES.CUSTOMER);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Management"
        description="View registered customer accounts, linked delivery requests, shipments, and account status."
      />

      <div className="bg-white border border-tg-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-tg-bg border-b border-tg-border text-tg-slate font-semibold">
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Company</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Requests</th>
                <th className="py-3 px-4">Shipments</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Account Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-tg-border">
              {customers.map((cust) => {
                const reqCount = state.deliveryRequests.filter((r) => r.customerId === cust.id).length;
                const shpCount = state.shipments.filter((s) => s.customerId === cust.id).length;
                return (
                  <tr key={cust.id} className="hover:bg-tg-bg/40">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{cust.name}</div>
                      <div className="text-[11px] font-mono text-tg-slate">{cust.id}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-800">{cust.company || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">
                      <div>{cust.email}</div>
                      <div className="text-[11px] text-tg-slate">{cust.phone}</div>
                    </td>
                    <td className="py-3 px-4 font-mono">{reqCount}</td>
                    <td className="py-3 px-4 font-mono">{shpCount}</td>
                    <td className="py-3 px-4"><StatusBadge status={cust.active ? 'Active' : 'Inactive'} /></td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => updateStaffMember(cust.id, { active: !cust.active }, { name: 'Admin' })}
                        className="px-2.5 py-1 rounded border border-tg-border text-xs font-medium hover:bg-tg-bg"
                      >
                        {cust.active ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
