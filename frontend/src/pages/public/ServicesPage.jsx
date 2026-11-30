import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Scale, Tag, ShieldAlert, Truck, MapPin, Receipt, ArrowRight } from 'lucide-react';

const SERVICE_CARDS = [
  {
    icon: FileText,
    name: 'Customs Documentation Management',
    summary: 'Centralized repository for Commercial Invoices, Packing Lists, Bills of Lading, and customer-uploaded supporting records.',
  },
  {
    icon: Scale,
    name: 'Shipment Document Verification',
    summary: 'Cross-document comparison of gross weight, net weight, unit quantities, currencies, Incoterms, and trading party names.',
  },
  {
    icon: Tag,
    name: 'HS Code Recommendations',
    summary: 'AI-assisted Harmonized System candidate retrieval with WCO explanatory notes routed to customs staff for human confirmation.',
  },
  {
    icon: ShieldAlert,
    name: 'Sanctions Screening',
    summary: 'Screen exporters and consignees against configured sanctions reference data, clearly separating confirmed matches from partial overlaps.',
  },
  {
    icon: Truck,
    name: 'Delivery Request Management',
    summary: 'Structured multi-step intake for international shipments with admin review, department assignment, and shipment conversion.',
  },
  {
    icon: MapPin,
    name: 'Shipment Tracking',
    summary: 'Milestone-by-milestone visibility from initial pickup scheduling and customs processing through final-mile delivery.',
  },
  {
    icon: Receipt,
    name: 'Invoice Management',
    summary: 'Draft preparation, invoice issuance, payment status tracking, and customer clarification handling.',
  },
];

export default function ServicesPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-tg-border pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-tg-teal">Services</p>
          <h1 className="text-3xl font-semibold text-tg-navy-dark mt-1">
            Connected trade compliance & logistics services
          </h1>
          <p className="text-sm text-tg-slate mt-2 max-w-2xl">
            Every module works together on shared shipment records. TradeGuard provides compliance support and operational workflows and does not file official customs declarations on behalf of government portals.
          </p>
        </div>
        <Link
          to="/request-delivery"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-tg-navy hover:bg-tg-navy-dark text-white text-xs font-medium shrink-0"
        >
          <span>Request a Delivery</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {SERVICE_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.name} className="bg-white border border-tg-border rounded-lg p-6 space-y-3">
              <div className="w-10 h-10 rounded-md bg-tg-bg border border-tg-border flex items-center justify-center text-tg-navy">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="text-base font-semibold text-slate-900">{card.name}</h2>
              <p className="text-xs text-tg-slate leading-relaxed">{card.summary}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
