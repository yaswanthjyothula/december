import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Users, Layers, CheckCircle2 } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="space-y-3 border-b border-tg-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-tg-teal">About TradeGuard</p>
        <h1 className="text-3xl font-semibold text-tg-navy-dark">
          Structured trade compliance and delivery coordination
        </h1>
        <p className="text-sm text-tg-slate max-w-3xl leading-relaxed">
          TradeGuard is designed to bridge the gap between shipping documentation compliance and day-to-day freight execution. Instead of juggling disconnected spreadsheets, email attachments, and carrier portals, teams collaborate through role-scoped workflows with shared auditability.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-tg-border rounded-lg p-5 space-y-2">
          <ShieldCheck className="w-5 h-5 text-tg-navy" />
          <h2 className="text-sm font-semibold text-slate-900">Human-Verified Compliance</h2>
          <p className="text-xs text-tg-slate leading-relaxed">
            Automated checks surface discrepancies, tariff candidates, and watchlist overlaps while leaving final determinations to authorized specialists.
          </p>
        </div>
        <div className="bg-white border border-tg-border rounded-lg p-5 space-y-2">
          <Users className="w-5 h-5 text-tg-teal" />
          <h2 className="text-sm font-semibold text-slate-900">Department Isolation</h2>
          <p className="text-xs text-tg-slate leading-relaxed">
            Customs, Logistics, and Billing staff only access the shipments, documents, and financial records authorized by platform administrators.
          </p>
        </div>
        <div className="bg-white border border-tg-border rounded-lg p-5 space-y-2">
          <Layers className="w-5 h-5 text-tg-navy" />
          <h2 className="text-sm font-semibold text-slate-900">Single Source of Truth</h2>
          <p className="text-xs text-tg-slate leading-relaxed">
            From customer delivery intake to milestone updates and invoice settlement, every stakeholder sees accurate real-time status.
          </p>
        </div>
      </div>

      <div className="bg-white border border-tg-border rounded-lg p-6 space-y-3">
        <h3 className="text-base font-semibold text-slate-900">Intended Users</h3>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-700">
          <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-tg-teal" /> Licensed customs brokers & compliance officers</li>
          <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-tg-teal" /> Freight forwarders & logistics dispatch coordinators</li>
          <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-tg-teal" /> Trade finance & billing specialists</li>
          <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-tg-teal" /> Importers, exporters & delivery customers</li>
        </ul>
        <div className="pt-3">
          <Link to="/login" className="text-xs font-semibold text-tg-navy hover:text-tg-teal">
            Sign in to explore the workspaces →
          </Link>
        </div>
      </div>
    </div>
  );
}
