import React from 'react';
import { Link } from 'react-router-dom';
import { Package, AlertTriangle, Tag, Truck, CheckCircle2, Receipt, Clock, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { PERMISSIONS, hasPermission } from '../../config/permissions';
import { DEPARTMENT_LABELS } from '../../config/roles';
import PageHeader from '../../components/common/PageHeader';
import KpiCard from '../../components/common/KpiCard';
import StatusBadge from '../../components/common/StatusBadge';

export default function StaffDashboard() {
  const { user } = useAuth();
  const { state } = useAppData();

  const canCustoms = hasPermission(user, [
    PERMISSIONS.VIEW_ASSIGNED_SHIPMENTS,
    PERMISSIONS.VIEW_DISCREPANCY_REPORTS,
    PERMISSIONS.REVIEW_DOCUMENTS,
  ]);
  const canLogistics = hasPermission(user, [
    PERMISSIONS.MANAGE_DELIVERIES,
    PERMISSIONS.UPDATE_DELIVERY_STATUS,
  ]);
  const canBilling = hasPermission(user, [
    PERMISSIONS.VIEW_CUSTOMER_BILLING,
    PERMISSIONS.MANAGE_INVOICES,
  ]);

  const customsShipments = state.shipments.filter((s) => s.assignedCustomsId === user?.id || !s.assignedCustomsId);
  const logisticsShipments = state.shipments.filter((s) => s.assignedLogisticsId === user?.id || !s.assignedLogisticsId);

  const discrepanciesCount = customsShipments.reduce(
    (sum, s) => sum + (s.discrepancies || []).filter((d) => !d.resolved).length,
    0
  );
  const pendingCompliance = customsShipments.filter((s) => s.complianceStatus !== 'APPROVED').length;

  const inTransitCount = logisticsShipments.filter((s) =>
    ['Picked Up', 'In Transit', 'Customs Processing', 'Out for Delivery'].includes(s.trackingStatus)
  ).length;
  const completedCount = logisticsShipments.filter((s) => s.trackingStatus === 'Delivered').length;

  const draftInvoices = state.invoices.filter((i) => i.status === 'Draft').length;
  const issuedInvoices = state.invoices.filter((i) => i.status === 'Issued').length;
  const overdueInvoices = state.invoices.filter((i) => i.status === 'Overdue').length;
  const openRequests = state.invoiceRequests.filter((r) => r.status === 'Open').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${DEPARTMENT_LABELS[user?.department] || 'Staff'} Workspace`}
        description={`Signed in as ${user?.name} (${user?.employeeId || 'Staff'}). Modules below reflect permissions assigned by Admin.`}
      />

      {/* CUSTOMS DEPARTMENT VIEW */}
      {canCustoms && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Customs & Compliance Priorities</h2>
            <Link to="/staff/customs" className="text-xs font-medium text-tg-navy hover:text-tg-teal inline-flex items-center gap-1">
              <span>Open Customs Review Desk</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Assigned Shipments" value={customsShipments.length} icon={Package} tone="navy" />
            <KpiCard label="Open Discrepancies" value={discrepanciesCount} icon={AlertTriangle} tone="rose" />
            <KpiCard label="Pending HS / Reviews" value={pendingCompliance} icon={Tag} tone="amber" />
            <KpiCard
              label="Approved Dossiers"
              value={customsShipments.filter((s) => s.complianceStatus === 'APPROVED').length}
              icon={CheckCircle2}
              tone="teal"
            />
          </div>

          <div className="bg-white border border-tg-border rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-tg-border text-xs font-semibold text-slate-900">
              Assigned Compliance Dossiers
            </div>
            <div className="divide-y divide-tg-border">
              {customsShipments.map((s) => (
                <div key={s.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-mono font-semibold text-tg-navy">{s.id}</div>
                    <div className="text-slate-800 font-medium">{s.productDescription}</div>
                    <div className="text-[11px] text-tg-slate">{s.origin} → {s.destination}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={s.complianceStatus} />
                    <Link to="/staff/customs" className="px-3 py-1.5 rounded bg-tg-navy text-white font-medium">
                      Inspect
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* LOGISTICS DEPARTMENT VIEW */}
      {canLogistics && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Logistics & Delivery Priorities</h2>
            <Link to="/staff/logistics" className="text-xs font-medium text-tg-navy hover:text-tg-teal inline-flex items-center gap-1">
              <span>Open Logistics Dispatch</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Assigned Deliveries" value={logisticsShipments.length} icon={Truck} tone="navy" />
            <KpiCard label="In-Transit & Processing" value={inTransitCount} icon={Clock} tone="amber" />
            <KpiCard label="Completed Deliveries" value={completedCount} icon={CheckCircle2} tone="teal" />
            <KpiCard
              label="Pickup Scheduled"
              value={logisticsShipments.filter((s) => s.trackingStatus === 'Pickup Scheduled').length}
              icon={Package}
              tone="slate"
            />
          </div>
        </section>
      )}

      {/* BILLING DEPARTMENT VIEW */}
      {canBilling && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Billing & Trade Finance Priorities</h2>
            <Link to="/staff/billing" className="text-xs font-medium text-tg-navy hover:text-tg-teal inline-flex items-center gap-1">
              <span>Open Billing Workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Draft Invoices" value={draftInvoices} icon={Receipt} tone="slate" />
            <KpiCard label="Issued Invoices" value={issuedInvoices} icon={Receipt} tone="navy" />
            <KpiCard label="Overdue Invoices" value={overdueInvoices} icon={AlertTriangle} tone="rose" />
            <KpiCard label="Customer Inquiries" value={openRequests} icon={Clock} tone="amber" />
          </div>
        </section>
      )}

      {!canCustoms && !canLogistics && !canBilling && (
        <div className="bg-white border border-tg-border rounded-lg p-8 text-center text-xs text-tg-slate">
          No operational module permissions are currently enabled on your account. Please contact your TradeGuard Administrator.
        </div>
      )}
    </div>
  );
}
