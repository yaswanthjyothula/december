import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Scale,
  Tag,
  ShieldAlert,
  Truck,
  Receipt,
  MapPin,
  History,
  AlertTriangle,
  Building2,
} from 'lucide-react';

const SERVICES = [
  {
    icon: FileText,
    title: 'Customs Documentation Management',
    desc: 'Organize Commercial Invoices, Packing Lists, and Bills of Lading in one unified shipment dossier.',
  },
  {
    icon: Scale,
    title: 'Shipment Document Verification',
    desc: 'Cross-check weights, quantities, parties, currencies, and Incoterms deterministically across documents.',
  },
  {
    icon: Tag,
    title: 'HS Code Recommendations',
    desc: 'Review AI-assisted Harmonized System subheading suggestions with rule references prior to human confirmation.',
  },
  {
    icon: ShieldAlert,
    title: 'Sanctions Screening',
    desc: 'Screen shippers and consignees against configured sanctions reference lists and flag fuzzy matches for manual review.',
  },
  {
    icon: Truck,
    title: 'Delivery Request Management',
    desc: 'Accept structured customer delivery requests, assign operations departments, and convert requests into active shipments.',
  },
  {
    icon: MapPin,
    title: 'Shipment Tracking',
    desc: 'Publish verified pickup, transit, customs review, and final-mile milestones directly to customer portals.',
  },
  {
    icon: Receipt,
    title: 'Invoice Management',
    desc: 'Prepare draft billing statements, issue customer invoices, handle clarification requests, and record settlements.',
  },
  {
    icon: History,
    title: 'Regulatory Audit Trail',
    desc: 'Maintain timestamped records of document uploads, compliance decisions, status updates, and permission changes.',
  },
];

const WORKFLOW_STEPS = [
  { step: '01', title: 'Delivery Request Submitted', detail: 'Customer enters pickup, recipient, cargo specs, and uploads supporting files.' },
  { step: '02', title: 'Operational Review & Assignment', detail: 'Admin approves the request, creates a shipment, and assigns Customs & Logistics staff.' },
  { step: '03', title: 'Document Extraction & Comparison', detail: 'Invoices, Packing Lists, and Bills of Lading are parsed and compared deterministically.' },
  { step: '04', title: 'Compliance Review & Sign-Off', detail: 'Customs specialists inspect HS suggestions, sanctions checks, and prepare demo declaration output.' },
  { step: '05', title: 'Dispatch, Tracking & Billing', detail: 'Logistics updates transit milestones while Billing issues invoices visible to the customer.' },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-white border-b border-tg-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-tg-bg border border-tg-border text-xs font-medium text-tg-navy">
              <Building2 className="w-3.5 h-3.5 text-tg-teal" />
              <span>TradeGuard Trade Compliance & Logistics Platform</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold text-tg-navy-dark tracking-tight leading-tight">
              Your shipments. Your documentation. One connected platform.
            </h1>

            <p className="text-base text-tg-slate leading-relaxed max-w-xl">
              TradeGuard simplifies international trade operations through intelligent document verification, compliance monitoring, shipment management, and transparent delivery tracking.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/request-delivery"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-tg-navy hover:bg-tg-navy-dark text-white text-sm font-medium"
              >
                <span>Request a Delivery</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/features"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white border border-tg-border hover:bg-tg-bg text-tg-navy text-sm font-medium"
              >
                <span>Explore Our Platform</span>
              </Link>
            </div>

            <p className="text-xs text-tg-slate pt-1">
              Built for customs brokers, freight forwarders, importers, exporters, and trade compliance teams.
            </p>
          </div>

          {/* Realistic Product Dashboard Preview */}
          <div className="lg:col-span-6">
            <div className="bg-white border border-tg-border rounded-lg shadow-sm overflow-hidden">
              <div className="bg-tg-navy-dark text-white px-4 py-3 flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center gap-2 text-xs font-medium">
                  <span className="w-2 h-2 rounded-full bg-tg-teal" />
                  <span>TradeGuard Compliance Workspace — Live Verification Matrix</span>
                </div>
                <span className="font-mono text-[11px] text-slate-300">TG-SHP-2026-001</span>
              </div>

              <div className="p-5 space-y-4 bg-tg-bg/40">
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-white border border-tg-border rounded-md p-3">
                    <div className="text-[11px] text-tg-slate">Commercial Invoice</div>
                    <div className="text-sm font-semibold text-slate-900 font-mono mt-0.5">1,240 kg</div>
                    <div className="text-[11px] text-tg-slate mt-0.5">100 PCS · FOB</div>
                  </div>
                  <div className="bg-rose-50/60 border border-rose-200 rounded-md p-3">
                    <div className="text-[11px] text-rose-700 font-medium">Packing List</div>
                    <div className="text-sm font-semibold text-rose-900 font-mono mt-0.5">1,420 kg</div>
                    <div className="text-[11px] text-rose-700 mt-0.5">+180 kg variance</div>
                  </div>
                  <div className="bg-white border border-tg-border rounded-md p-3">
                    <div className="text-[11px] text-tg-slate">Bill of Lading</div>
                    <div className="text-sm font-semibold text-slate-900 font-mono mt-0.5">1,240 kg</div>
                    <div className="text-[11px] text-tg-slate mt-0.5">100 PCS · Manifested</div>
                  </div>
                </div>

                <div className="bg-white border border-tg-border rounded-md p-3.5 flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <div className="font-semibold text-slate-900">
                      Gross Weight Discrepancy Flagged (180 kg)
                    </div>
                    <p className="text-tg-slate leading-relaxed">
                      Packing List gross weight (1,420 kg) differs from Commercial Invoice and Bill of Lading (1,240 kg). Routed to Customs Staff prior to declaration preparation.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-white border border-tg-border rounded-md p-3 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] text-tg-slate">Advisory HS Candidate</div>
                      <div className="font-mono font-semibold text-tg-navy mt-0.5">8537.10</div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-tg-teal-light text-tg-teal text-[11px] font-medium">
                      Pending Review
                    </span>
                  </div>
                  <div className="bg-white border border-tg-border rounded-md p-3 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] text-tg-slate">Shipment Milestone</div>
                      <div className="font-medium text-slate-900 mt-0.5">Customs Processing</div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-medium">
                      Active
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About TradeGuard */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-tg-teal">About TradeGuard</p>
            <h2 className="text-2xl font-semibold text-slate-900 mt-1">
              Make every shipment more transparent, compliant and reliable.
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-3 text-sm text-tg-slate leading-relaxed">
            <p>
              International shipments pass through importers, exporters, freight forwarders, warehouse teams, customs specialists, and accounting desks. When shipping documents are prepared separately, subtle weight, unit count, or entity mismatches frequently remain unnoticed until border inspection.
            </p>
            <p>
              TradeGuard unifies customer delivery intake, operational dispatch, deterministic cross-document verification, advisory tariff and sanctions review, and customer invoicing inside a single role-based workspace.
            </p>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="bg-white border-y border-tg-border py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-tg-teal">Our Services</p>
            <h2 className="text-2xl font-semibold text-slate-900 mt-1">
              Operational capabilities across compliance, logistics, and billing
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SERVICES.map((svc) => {
              const Icon = svc.icon;
              return (
                <div
                  key={svc.title}
                  className="bg-tg-bg/60 border border-tg-border rounded-lg p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-9 h-9 rounded-md bg-white border border-tg-border flex items-center justify-center text-tg-navy mb-3.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900">{svc.title}</h3>
                    <p className="text-xs text-tg-slate mt-1.5 leading-relaxed">{svc.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works & Delivery Process */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-tg-teal">How It Works</p>
            <h2 className="text-2xl font-semibold text-slate-900 mt-1">
              Structured delivery and compliance workflow
            </h2>
          </div>
          <Link
            to="/how-it-works"
            className="text-sm font-medium text-tg-navy hover:text-tg-teal inline-flex items-center gap-1"
          >
            <span>View detailed workflow</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {WORKFLOW_STEPS.map((item) => (
            <div key={item.step} className="bg-white border border-tg-border rounded-lg p-5">
              <div className="font-mono text-xs font-semibold text-tg-teal mb-2">STEP {item.step}</div>
              <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
              <p className="text-xs text-tg-slate mt-1.5 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why TradeGuard + Role Access */}
      <section className="bg-white border-y border-tg-border py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-tg-teal">Why TradeGuard</p>
            <h2 className="text-2xl font-semibold text-slate-900">
              Built for accountable human verification
            </h2>
            <ul className="space-y-3 text-sm text-slate-700 pt-2">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-tg-teal shrink-0 mt-0.5" />
                <span>Deterministic mathematical comparisons never rely on probabilistic guesswork for weights or quantities.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-tg-teal shrink-0 mt-0.5" />
                <span>Department-based permissions keep Customs, Logistics, Billing, and Customer data cleanly separated.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-tg-teal shrink-0 mt-0.5" />
                <span>AI HS suggestions and fuzzy sanctions flags are clearly marked as advisory pending authorized specialist review.</span>
              </li>
            </ul>
          </div>

          <div className="bg-tg-bg border border-tg-border rounded-lg p-6 flex flex-col justify-between space-y-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Ready to test the connected portals?</h3>
              <p className="text-xs text-tg-slate mt-1.5 leading-relaxed">
                Sign in with one common portal to explore the Admin Control Center, Customs/Logistics/Billing Staff workspaces, or Customer Tracking & Request Portal.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/login"
                className="px-4 py-2.5 rounded-md bg-tg-navy hover:bg-tg-navy-dark text-white text-xs font-medium"
              >
                Sign In to Portal
              </Link>
              <Link
                to="/register"
                className="px-4 py-2.5 rounded-md bg-white border border-tg-border hover:bg-slate-50 text-slate-800 text-xs font-medium"
              >
                Register Customer Account
              </Link>
              <Link
                to="/contact"
                className="px-4 py-2.5 rounded-md bg-white border border-tg-border hover:bg-slate-50 text-slate-800 text-xs font-medium"
              >
                Contact Operations
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
