import React, { useState } from 'react';
import { UserPlus, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../config/roles';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';

export default function AdminCustomers() {
  const { state, updateStaffMember, createCustomerAccount, deleteUser } = useAppData();
  const { user: adminUser } = useAuth();
  const customers = state.users.filter((u) => u.role === ROLES.CUSTOMER);

  const [createOpen, setCreateOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    company: '',
    phone: '',
    address: '',
  });

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const created = await createCustomerAccount(form, adminUser);
      setCreateOpen(false);
      setNotice(`Created customer account for ${created.name} (${created.email}). Account is ready for login.`);
      setForm({
        name: '',
        email: '',
        password: '',
        company: '',
        phone: '',
        address: '',
      });
    } catch (err) {
      setError(err.message || 'Failed to create customer account.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <PageHeader
          title="Customer Management"
          description="Provision customer accounts, review linked delivery requests, and control portal access in real-time."
        />
        <button
          type="button"
          onClick={() => {
            setCreateOpen(true);
            setError('');
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-tg-navy hover:bg-tg-navy-dark text-white text-xs font-medium self-start sm:self-auto shrink-0 shadow-xs"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Add Customer Account</span>
        </button>
      </div>

      {notice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-md text-xs text-emerald-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{notice}</span>
          </div>
          <button type="button" onClick={() => setNotice('')} className="text-emerald-700 hover:text-emerald-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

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
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-tg-slate">
                    No customer accounts provisioned yet. Click "Add Customer Account" above to create one.
                  </td>
                </tr>
              ) : (
                customers.map((cust) => {
                  const reqCount = state.deliveryRequests.filter((r) => r.customerId === cust.id || r.customerEmail?.toLowerCase() === cust.email?.toLowerCase()).length;
                  const shpCount = state.shipments.filter((s) => s.customerId === cust.id || s.shipper?.toLowerCase() === cust.name?.toLowerCase()).length;
                  return (
                    <tr key={cust.id} className="hover:bg-tg-bg/40">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{cust.name}</div>
                        <div className="text-[11px] font-mono text-tg-slate">{cust.id}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-800">{cust.company || '—'}</td>
                      <td className="py-3 px-4 text-slate-600">
                        <div className="font-medium text-slate-800">{cust.email}</div>
                        <div className="text-[11px] text-tg-slate">{cust.phone || 'No phone'}</div>
                      </td>
                      <td className="py-3 px-4 font-mono font-medium">{reqCount}</td>
                      <td className="py-3 px-4 font-mono font-medium">{shpCount}</td>
                      <td className="py-3 px-4"><StatusBadge status={cust.active ? 'Active' : 'Inactive'} /></td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => updateStaffMember(cust.id, { active: !cust.active }, adminUser)}
                          className="px-2.5 py-1 rounded border border-tg-border text-xs font-medium hover:bg-tg-bg"
                        >
                          {cust.active ? 'Suspend' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete customer ${cust.name}?`)) {
                              deleteUser(cust.id, adminUser);
                            }
                          }}
                          className="px-2.5 py-1 rounded border border-rose-200 text-xs font-medium text-rose-700 hover:bg-rose-50"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Customer Account Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-tg-border rounded-lg max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-tg-border">
              <h2 className="text-base font-semibold text-slate-900">Provision Customer Account</h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="text-tg-slate hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-md text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleCreateCustomer} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Customer / Contact Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. John Smith"
                  className="w-full px-3 py-2 border border-tg-border rounded-md focus:ring-1 focus:ring-tg-navy focus:border-tg-navy"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Email Address / User ID *
                </label>
                <input
                  type="text"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="e.g. customer@acme.com"
                  className="w-full px-3 py-2 border border-tg-border rounded-md focus:ring-1 focus:ring-tg-navy focus:border-tg-navy"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 border border-tg-border rounded-md focus:ring-1 focus:ring-tg-navy focus:border-tg-navy"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    placeholder="e.g. Acme Logistics LLC"
                    className="w-full px-3 py-2 border border-tg-border rounded-md focus:ring-1 focus:ring-tg-navy focus:border-tg-navy"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="e.g. +1 (555) 012-3456"
                    className="w-full px-3 py-2 border border-tg-border rounded-md focus:ring-1 focus:ring-tg-navy focus:border-tg-navy"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Billing / Office Address
                </label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="e.g. 100 Harbor Way, Suite 400"
                  className="w-full px-3 py-2 border border-tg-border rounded-md focus:ring-1 focus:ring-tg-navy focus:border-tg-navy"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-tg-border">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-3.5 py-2 rounded-md border border-tg-border text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-tg-navy hover:bg-tg-navy-dark text-white text-xs font-medium"
                >
                  Create Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
