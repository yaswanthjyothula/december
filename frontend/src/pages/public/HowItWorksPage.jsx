import React from 'react';
import { Link } from 'react-router-dom';

const STAGES = [
  { num: '1', role: 'Customer', title: 'Submit Delivery Request', desc: 'Customer registers or signs in, completes pickup, recipient, and cargo details, and uploads supporting files to receive a request reference.' },
  { num: '2', role: 'Admin', title: 'Review & Assign Staff', desc: 'Administrator inspects the incoming delivery request, assigns Customs and Logistics specialists, and converts the request into an active shipment.' },
  { num: '3', role: 'Customs Staff', title: 'Verify Documents & Compliance', desc: 'Customs staff uploads or inspects the Commercial Invoice, Packing List, and Bill of Lading, resolves flagged mismatches, reviews HS/sanctions findings, and records approval.' },
  { num: '4', role: 'Logistics Staff', title: 'Coordinate Pickup & Milestones', desc: 'Logistics staff updates transport scheduling, port transit, customs handoff, out-for-delivery status, and final delivery confirmation.' },
  { num: '5', role: 'Billing Staff', title: 'Prepare & Issue Invoices', desc: 'Billing staff prepares itemized freight and compliance invoices, issues them to the customer portal, and records payment settlement.' },
  { num: '6', role: 'Customer', title: 'Track Progress & Pay Invoices', desc: 'Customer views live recorded milestones, downloads invoices, requests clarifications if needed, and accesses shipment documents.' },
];

export default function HowItWorksPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-tg-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-tg-teal">How It Works</p>
        <h1 className="text-3xl font-semibold text-tg-navy-dark mt-1">
          End-to-end connected shipment lifecycle
        </h1>
        <p className="text-sm text-tg-slate mt-2 max-w-2xl">
          Every action across Customer, Admin, Customs, Logistics, and Billing portals updates shared shipment records and audit logs in real time.
        </p>
      </div>

      <div className="space-y-4">
        {STAGES.map((stage) => (
          <div key={stage.num} className="bg-white border border-tg-border rounded-lg p-5 flex items-start gap-4">
            <div className="w-8 h-8 rounded-md bg-tg-navy text-white font-mono text-xs font-semibold flex items-center justify-center shrink-0">
              {stage.num}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-900">{stage.title}</h2>
                <span className="px-2 py-0.5 rounded bg-tg-teal-light text-tg-teal text-[11px] font-medium">
                  {stage.role}
                </span>
              </div>
              <p className="text-xs text-tg-slate leading-relaxed">{stage.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-2 flex gap-3">
        <Link to="/login" className="px-4 py-2.5 rounded-md bg-tg-navy text-white text-xs font-medium">
          Open Portal Login
        </Link>
        <Link to="/request-delivery" className="px-4 py-2.5 rounded-md bg-white border border-tg-border text-tg-navy text-xs font-medium">
          Request a Delivery
        </Link>
      </div>
    </div>
  );
}
