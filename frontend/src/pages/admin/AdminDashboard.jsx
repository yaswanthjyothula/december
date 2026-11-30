import React from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Truck,
  Inbox,
  ShieldAlert,
  Users,
  Building2,
  Receipt,
  DollarSign,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { ROLES } from '../../config/roles';
import PageHeader from '../../components/common/PageHeader';
import KpiCard from '../../components/common/KpiCard';
import StatusBadge from '../../components/common/StatusBadge';

export default function AdminDashboard() {
  const { state } = useAppData();

  const totalShipments = state.shipments.length;
  const activeShipments = state.shipments.filter((s) => s.trackingStatus !== 'Delivered').length;
  const completedDeliveries = state.shipments.filter((s) => s.trackingStatus === 'Delivered').length;
  const pendingRequests = state.deliveryRequests.filter((r) =>
    ['Request Submitted', 'Under Review'].includes(r.status)
  ).length;
  const pendingReviews = state.shipments.filter((s) => s.complianceStatus !== 'APPROVED').length;

  const customersCount = state.users.filter((u) => u.role === ROLES.CUSTOMER).length;
  const staffCount = state.users.filter((u) => u.role === ROLES.STAFF).length;
  const pendingInvoices = state.invoices.filter((i) => i.status !== 'Paid').length;
  const collectedRevenue = state.invoices
    .filter((i) => i.status === 'Paid')
    .reduce((sum, i) => sum + Number(i.amount || 0), 0);
  const outstandingRevenue = state.invoices
    .filter((i) => i.status !== 'Paid')
    .reduce((sum, i) => sum + Number(i.amount || 0), 0);

  const statusBuckets = [
    {
      label: 'Customs Processing',
      count: state.shipments.filter((s) => s.trackingStatus === 'Customs Processing').length,
      color: 'bg-amber-500',
    },
    {
      label: 'In Transit / Approved',
      count: state.shipments.filter((s) =>
        ['Approved', 'Pickup Scheduled', 'Picked Up', 'In Transit', 'Out for Delivery'].includes(s.trackingStatus)
      ).length,
      color: 'bg-tg-navy',
    },
    {
      label: 'Delivered',
      count: completedDeliveries,
      color: 'bg-tg-teal',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Operations Overview"
        description="Unified visibility across shipments, customer delivery requests, compliance reviews, staff assignments, and billing."
        actions={
          <>
            <Link
              to="/admin/requests"
              className="px-3.5 py-2 rounded-md border border-tg-border bg-white hover:bg-tg-bg text-xs font-medium text-slate-800"
            >
              Review Delivery Requests ({pendingRequests})
            </Link>
            <Link
              to="/admin/staff"
              className="px-3.5 py-2 rounded-md bg-tg-navy hover:bg-tg-navy-dark text-white text-xs font-medium"
            >
              Manage Staff & Permissions
            </Link>
          </>
        }
      />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Shipments" value={totalShipments} helper={`${activeShipments} active · ${completedDeliveries} delivered`} icon={Package} tone="navy" />
        <KpiCard label="Pending Delivery Requests" value={pendingRequests} helper="Awaiting admin approval" icon={Inbox} tone="amber" />
        <KpiCard label="Pending Customs Reviews" value={pendingReviews} helper="Discrepancies or HS review" icon={ShieldAlert} tone="rose" />
        <KpiCard label="Collected Billing" value={`$${collectedRevenue.toLocaleString()}`} helper={`$${outstandingRevenue.toLocaleString()} outstanding (${pendingInvoices} open)`} icon={DollarSign} tone="teal" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Active Shipments" value={activeShipments} icon={Truck} tone="navy" />
        <KpiCard label="Completed Deliveries" value={completedDeliveries} icon={CheckCircle2} tone="teal" />
        <KpiCard label="Registered Customers" value={customersCount} icon={Building2} tone="slate" />
        <KpiCard label="Department Staff" value={staffCount} helper="Customs · Logistics · Billing" icon={Users} tone="navy" />
      </div>

      {/* Status Breakdown + Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-tg-border rounded-lg p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-tg-border pb-3">
            <h2 className="text-sm font-semibold text-slate-900">Shipment Status Distribution</h2>
            <span className="text-xs font-mono text-tg-slate">{totalShipments} total</span>
          </div>

          <div className="space-y-4">
            {statusBuckets.map((b) => {
              const pct = totalShipments > 0 ? Math.round((b.count / totalShipments) * 100) : 0;
              return (
                <div key={b.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{b.label}</span>
                    <span className="font-mono text-slate-900 font-semibold">{b.count} ({pct}%)</span>
                  </div>
                  <div className="w-full h-2 bg-tg-bg rounded-full overflow-hidden border border-tg-border">
                    <div className={`h-full ${b.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-tg-border flex items-center justify-between text-xs">
            <span className="text-tg-slate">Pending Invoices</span>
            <Link to="/admin/billing" className="font-semibold text-tg-navy hover:text-tg-teal inline-flex items-center gap-1">
              <span>{pendingInvoices} open invoices</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-tg-border rounded-lg p-5">
          <div className="flex items-center justify-between border-b border-tg-border pb-3 mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Recent Platform Activity</h2>
            <Link to="/admin/audit-logs" className="text-xs font-medium text-tg-navy hover:text-tg-teal">
              View All Logs →
            </Link>
          </div>

          <div className="divide-y divide-tg-border">
            {state.auditLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <div className="font-medium text-slate-900">{log.description}</div>
                  <div className="text-[11px] text-tg-slate">
                    {log.actor} · <span className="font-mono">{log.entityId}</span>
                  </div>
                </div>
                <span className="text-[11px] font-mono text-tg-slate whitespace-nowrap">
                  {new Date(log.timestamp).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Active Shipments Snapshot Table */}
      <div className="bg-white border border-tg-border rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-tg-border flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Active Shipments & Compliance Queue</h2>
          <Link to="/admin/shipments" className="text-xs font-medium text-tg-navy hover:text-tg-teal">
            Manage All Shipments →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-tg-bg border-b border-tg-border text-tg-slate font-semibold">
                <th className="py-2.5 px-4">Shipment ID</th>
                <th className="py-2.5 px-4">Customer</th>
                <th className="py-2.5 px-4">Route</th>
                <th className="py-2.5 px-4">Logistics Status</th>
                <th className="py-2.5 px-4">Compliance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-tg-border">
              {state.shipments.map((s) => (
                <tr key={s.id} className="hover:bg-tg-bg/50">
                  <td className="py-3 px-4 font-mono font-semibold text-tg-navy">{s.id}</td>
                  <td className="py-3 px-4 text-slate-800">{s.customerName}</td>
                  <td className="py-3 px-4 text-slate-600">{s.origin} → {s.destination}</td>
                  <td className="py-3 px-4"><StatusBadge status={s.trackingStatus} /></td>
                  <td className="py-3 px-4"><StatusBadge status={s.complianceStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
