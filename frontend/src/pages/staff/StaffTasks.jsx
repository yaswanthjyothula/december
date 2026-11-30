import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { PERMISSIONS, hasPermission } from '../../config/permissions';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';

export default function StaffTasks() {
  const { user } = useAuth();
  const { state } = useAppData();

  const tasks = [];

  if (hasPermission(user, [PERMISSIONS.VIEW_ASSIGNED_SHIPMENTS, PERMISSIONS.VIEW_DISCREPANCY_REPORTS])) {
    state.shipments
      .filter((s) => s.assignedCustomsId === user?.id && s.complianceStatus !== 'APPROVED')
      .forEach((s) => {
        tasks.push({
          id: `TASK-${s.id}`,
          title: `Review compliance & documents for ${s.id}`,
          category: 'Customs',
          status: s.complianceStatus,
          to: '/staff/customs',
        });
      });
  }

  if (hasPermission(user, [PERMISSIONS.MANAGE_DELIVERIES])) {
    state.shipments
      .filter((s) => s.assignedLogisticsId === user?.id && s.trackingStatus !== 'Delivered')
      .forEach((s) => {
        tasks.push({
          id: `LOG-${s.id}`,
          title: `Update transport & delivery progress for ${s.id}`,
          category: 'Logistics',
          status: s.trackingStatus,
          to: '/staff/logistics',
        });
      });
  }

  if (hasPermission(user, [PERMISSIONS.VIEW_CUSTOMER_BILLING, PERMISSIONS.MANAGE_INVOICES])) {
    state.invoiceRequests
      .filter((r) => r.status === 'Open')
      .forEach((r) => {
        tasks.push({
          id: r.id,
          title: `Respond to ${r.type} for ${r.shipmentId}`,
          category: 'Billing',
          status: r.status,
          to: '/staff/billing',
        });
      });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assigned Operational Tasks"
        description="Pending items filtered strictly by your department assignments and active permissions."
      />

      {tasks.length === 0 ? (
        <div className="bg-white border border-tg-border rounded-lg p-10 text-center text-xs text-tg-slate">
          No open tasks matched your current permissions.
        </div>
      ) : (
        <div className="bg-white border border-tg-border rounded-lg divide-y divide-tg-border">
          {tasks.map((t) => (
            <div key={t.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-semibold text-slate-900">{t.title}</div>
                <div className="text-[11px] text-tg-slate mt-0.5">{t.category} Queue · <span className="font-mono">{t.id}</span></div>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={t.status} />
                <Link to={t.to} className="px-3 py-1.5 rounded bg-tg-navy text-white font-medium">
                  Open Task
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
