import React, { useState, useMemo } from 'react';
import { Search, Plus, Edit3, X } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { DEPARTMENTS, ROLES } from '../../config/roles';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';

export default function AdminShipments() {
  const { state, createOrUpdateShipment } = useAppData();
  const { user } = useAuth();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [editing, setEditing] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  const customsStaff = state.users.filter((u) => u.role === ROLES.STAFF && u.department === DEPARTMENTS.CUSTOMS && u.active);
  const logisticsStaff = state.users.filter((u) => u.role === ROLES.STAFF && u.department === DEPARTMENTS.LOGISTICS && u.active);
  const customers = state.users.filter((u) => u.role === ROLES.CUSTOMER);

  const [newForm, setNewForm] = useState({
    customerId: customers[0]?.id || '',
    shipper: '',
    consignee: '',
    origin: '',
    destination: '',
    productDescription: '',
    quantity: 50,
    totalValue: 12000,
    incoterm: 'FOB',
    assignedCustomsId: customsStaff[0]?.id || '',
    assignedLogisticsId: logisticsStaff[0]?.id || '',
  });

  const filtered = useMemo(() => {
    return state.shipments.filter((s) => {
      const q = query.toLowerCase();
      const match =
        s.id.toLowerCase().includes(q) ||
        s.productDescription.toLowerCase().includes(q) ||
        s.customerName.toLowerCase().includes(q) ||
        s.origin.toLowerCase().includes(q);
      if (!match) return false;
      if (statusFilter === 'ALL') return true;
      return s.complianceStatus === statusFilter;
    });
  }, [state.shipments, query, statusFilter]);

  const handleCreate = (e) => {
    e.preventDefault();
    const customer = customers.find((c) => c.id === newForm.customerId);
    const id = `TG-SHP-2026-${Math.floor(200 + Math.random() * 799)}`;
    createOrUpdateShipment(
      {
        id,
        requestId: null,
        customerId: newForm.customerId,
        customerName: customer?.name || 'Customer',
        shipper: newForm.shipper,
        consignee: newForm.consignee || customer?.company || 'Consignee',
        origin: newForm.origin,
        destination: newForm.destination,
        productDescription: newForm.productDescription,
        quantity: Number(newForm.quantity) || 1,
        unit: 'PCS',
        currency: 'USD',
        totalValue: Number(newForm.totalValue) || 0,
        incoterm: newForm.incoterm,
        vessel: 'SCHEDULED CARRIER',
        trackingStatus: 'Approved',
        complianceStatus: 'PENDING_DOCUMENTS',
        assignedCustomsId: newForm.assignedCustomsId,
        assignedLogisticsId: newForm.assignedLogisticsId,
        documents: { invoice: null, packingList: null, billOfLading: null },
        discrepancies: [],
        hsClassification: { productDescription: newForm.productDescription, candidates: [], reviewStatus: 'Pending Review' },
        sanctionsScreening: { status: 'CLEARED', parties: [] },
        complianceNotes: [],
        milestones: [
          { status: 'Approved', timestamp: new Date().toISOString(), location: 'Operations Desk', note: 'Shipment created by Admin.' },
        ],
        declarationDemoXml: null,
      },
      user
    );
    setCreateOpen(false);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editing) return;
    createOrUpdateShipment(editing, user);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shipment Management"
        description="Inspect all platform shipments, assign Customs and Logistics staff, and monitor clearance progress."
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-tg-navy hover:bg-tg-navy-dark text-white text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Shipment</span>
          </button>
        }
      />

      {/* Search & Filter */}
      <div className="bg-white border border-tg-border rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-tg-slate absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search ID, goods, customer, origin..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-tg-border rounded-md"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-1.5 text-xs border border-tg-border rounded-md bg-white"
        >
          <option value="ALL">All Compliance Statuses</option>
          <option value="DISCREPANCY_FLAGGED">Discrepancy Flagged</option>
          <option value="PENDING_DOCUMENTS">Pending Documents</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-tg-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-tg-bg border-b border-tg-border text-tg-slate font-semibold">
                <th className="py-3 px-4">Shipment ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Goods & Route</th>
                <th className="py-3 px-4">Assigned Staff</th>
                <th className="py-3 px-4">Tracking</th>
                <th className="py-3 px-4">Compliance</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-tg-border">
              {filtered.map((s) => {
                const cStaff = state.users.find((u) => u.id === s.assignedCustomsId)?.name || 'Unassigned';
                const lStaff = state.users.find((u) => u.id === s.assignedLogisticsId)?.name || 'Unassigned';
                return (
                  <tr key={s.id} className="hover:bg-tg-bg/40">
                    <td className="py-3 px-4 font-mono font-semibold text-tg-navy">{s.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{s.customerName}</div>
                      <div className="text-[11px] text-tg-slate">{s.consignee}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{s.productDescription}</div>
                      <div className="text-[11px] text-tg-slate">{s.origin} → {s.destination}</div>
                    </td>
                    <td className="py-3 px-4 text-[11px] text-slate-700">
                      <div>Customs: <strong>{cStaff}</strong></div>
                      <div>Logistics: <strong>{lStaff}</strong></div>
                    </td>
                    <td className="py-3 px-4"><StatusBadge status={s.trackingStatus} /></td>
                    <td className="py-3 px-4"><StatusBadge status={s.complianceStatus} /></td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setEditing({ ...s })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-tg-border bg-white hover:bg-tg-bg text-xs font-medium text-slate-700"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit / Assign</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-tg-border rounded-lg max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-tg-border">
              <h3 className="text-sm font-semibold text-slate-900">Create New Shipment</h3>
              <button type="button" onClick={() => setCreateOpen(false)}><X className="w-4 h-4 text-tg-slate" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Customer Account</label>
                <select
                  value={newForm.customerId}
                  onChange={(e) => setNewForm({ ...newForm, customerId: e.target.value })}
                  className="w-full px-3 py-2 border border-tg-border rounded-md bg-white"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} ({c.company})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Shipper *</label>
                  <input required type="text" value={newForm.shipper} onChange={(e) => setNewForm({ ...newForm, shipper: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Product Description *</label>
                  <input required type="text" value={newForm.productDescription} onChange={(e) => setNewForm({ ...newForm, productDescription: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Origin *</label>
                  <input required type="text" placeholder="Shanghai, China" value={newForm.origin} onChange={(e) => setNewForm({ ...newForm, origin: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Destination *</label>
                  <input required type="text" placeholder="Chicago, IL, USA" value={newForm.destination} onChange={(e) => setNewForm({ ...newForm, destination: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Assign Customs Staff</label>
                  <select value={newForm.assignedCustomsId} onChange={(e) => setNewForm({ ...newForm, assignedCustomsId: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md bg-white">
                    {customsStaff.map((st) => <option key={st.id} value={st.id}>{st.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Assign Logistics Staff</label>
                  <select value={newForm.assignedLogisticsId} onChange={(e) => setNewForm({ ...newForm, assignedLogisticsId: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md bg-white">
                    {logisticsStaff.map((st) => <option key={st.id} value={st.id}>{st.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setCreateOpen(false)} className="px-3.5 py-2 rounded-md border border-tg-border">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-md bg-tg-navy text-white font-medium">Create Shipment</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit / Staff Assignment Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-tg-border rounded-lg max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-tg-border">
              <h3 className="text-sm font-semibold text-slate-900">Edit Shipment {editing.id}</h3>
              <button type="button" onClick={() => setEditing(null)}><X className="w-4 h-4 text-tg-slate" /></button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Vessel / Carrier Reference</label>
                <input type="text" value={editing.vessel || ''} onChange={(e) => setEditing({ ...editing, vessel: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Assigned Customs Specialist</label>
                <select value={editing.assignedCustomsId || ''} onChange={(e) => setEditing({ ...editing, assignedCustomsId: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md bg-white">
                  <option value="">Unassigned</option>
                  {customsStaff.map((st) => <option key={st.id} value={st.id}>{st.name} ({st.employeeId})</option>)}
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Assigned Logistics Coordinator</label>
                <select value={editing.assignedLogisticsId || ''} onChange={(e) => setEditing({ ...editing, assignedLogisticsId: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md bg-white">
                  <option value="">Unassigned</option>
                  {logisticsStaff.map((st) => <option key={st.id} value={st.id}>{st.name} ({st.employeeId})</option>)}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setEditing(null)} className="px-3.5 py-2 rounded-md border border-tg-border">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-md bg-tg-navy text-white font-medium">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
