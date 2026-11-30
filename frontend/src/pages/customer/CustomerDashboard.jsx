import React from 'react';
import { Link } from 'react-router-dom';
import { Inbox, Package, CheckCircle2, Receipt, PlusCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import PageHeader from '../../components/common/PageHeader';
import KpiCard from '../../components/common/KpiCard';
import StatusBadge from '../../components/common/StatusBadge';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const { state } = useAppData();

  // Strict customer record isolation
  const myRequests = state.deliveryRequests.filter(
    (r) => r.customerId === user?.id || (r.customerEmail && r.customerEmail.toLowerCase() === user?.email?.toLowerCase())
  );
  const myShipments = state.shipments.filter(
    (s) =>
      s.customerId === user?.id ||
      (s.shipper && user?.name && s.shipper.toLowerCase().includes(user.name.toLowerCase())) ||
      (s.shipper && user?.company && s.shipper.toLowerCase().includes(user.company.toLowerCase()))
  );
  const myInvoices = state.invoices.filter((i) => i.customerId === user?.id);

  const activeShipments = myShipments.filter((s) => s.trackingStatus !== 'Delivered');
  const completedDeliveries = myShipments.filter((s) => s.trackingStatus === 'Delivered');
  const pendingInvoices = myInvoices.filter((i) => i.status !== 'Paid');

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user?.name}`}
        description={`${user?.company || 'Customer Account'} — Manage your delivery requests, track shipments, and review billing statements.`}
        actions={
          <Link
            to="/customer/request-delivery"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-tg-navy hover:bg-tg-navy-dark text-white text-xs font-medium"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Request a Delivery</span>
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Delivery Requests" value={myRequests.length} icon={Inbox} tone="navy" />
        <KpiCard label="Active Shipments" value={activeShipments.length} icon={Package} tone="amber" />
        <KpiCard label="Completed Deliveries" value={completedDeliveries.length} icon={CheckCircle2} tone="teal" />
        <KpiCard label="Pending Invoices" value={pendingInvoices.length} icon={Receipt} tone="rose" />
      </div>

      {/* Recent Shipment Updates */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-tg-border rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-tg-border flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Your Recent Shipments</h2>
            <Link to="/customer/track" className="text-xs font-medium text-tg-navy hover:text-tg-teal inline-flex items-center gap-1">
              <span>Track Shipment</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {myShipments.length === 0 ? (
            <div className="p-8 text-center text-xs text-tg-slate">No active shipments yet.</div>
          ) : (
            <div className="divide-y divide-tg-border">
              {myShipments.map((s) => {
                const latest = s.milestones?.[s.milestones.length - 1];
                return (
                  <div key={s.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-mono font-semibold text-tg-navy">{s.id}</div>
                      <div className="text-slate-800 font-medium mt-0.5">{s.productDescription}</div>
                      <div className="text-[11px] text-tg-slate mt-0.5">
                        {s.origin} → {s.destination}
                        {latest ? ` · Latest: ${latest.note}` : ''}
                      </div>
                    </div>
                    <StatusBadge status={s.trackingStatus} />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-tg-border rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-tg-border flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Recent Requests</h2>
            <Link to="/customer/requests" className="text-xs font-medium text-tg-navy hover:text-tg-teal">
              View All →
            </Link>
          </div>
          {myRequests.length === 0 ? (
            <div className="p-8 text-center text-xs text-tg-slate">No delivery requests submitted yet.</div>
          ) : (
            <div className="divide-y divide-tg-border">
              {myRequests.slice(0, 4).map((req) => (
                <div key={req.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-mono font-semibold text-slate-900">{req.id}</div>
                    <div className="text-[11px] text-tg-slate mt-0.5">
                      {req.pickup.city} → {req.recipient.city}
                    </div>
                  </div>
                  <StatusBadge status={req.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
