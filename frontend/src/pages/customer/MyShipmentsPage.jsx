import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';

export default function MyShipmentsPage() {
  const { user } = useAuth();
  const { state } = useAppData();

  const myShipments = state.shipments.filter(
    (s) =>
      s.customerId === user?.id ||
      (s.shipper && user?.name && s.shipper.toLowerCase().includes(user.name.toLowerCase())) ||
      (s.shipper && user?.company && s.shipper.toLowerCase().includes(user.company.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Shipments"
        description="Active and delivered shipments associated exclusively with your customer account."
      />

      <div className="bg-white border border-tg-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-tg-bg border-b border-tg-border text-tg-slate font-semibold">
                <th className="py-3 px-4">Shipment ID</th>
                <th className="py-3 px-4">Commodity</th>
                <th className="py-3 px-4">Route</th>
                <th className="py-3 px-4">Tracking</th>
                <th className="py-3 px-4">Compliance</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-tg-border">
              {myShipments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-tg-slate">
                    No shipments found for your account.
                  </td>
                </tr>
              ) : (
                myShipments.map((s) => (
                  <tr key={s.id} className="hover:bg-tg-bg/40">
                    <td className="py-3 px-4 font-mono font-semibold text-tg-navy">{s.id}</td>
                    <td className="py-3 px-4 text-slate-800">{s.productDescription}</td>
                    <td className="py-3 px-4 text-slate-600">{s.origin} → {s.destination}</td>
                    <td className="py-3 px-4"><StatusBadge status={s.trackingStatus} /></td>
                    <td className="py-3 px-4"><StatusBadge status={s.complianceStatus} /></td>
                    <td className="py-3 px-4 text-right">
                      <Link to="/customer/track" className="px-3 py-1.5 rounded bg-tg-navy text-white font-medium">
                        View Timeline
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
