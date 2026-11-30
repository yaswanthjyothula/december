import React from 'react';
import { FileSearch, Scale, Tag, ShieldAlert, FileCode, History } from 'lucide-react';

const FEATURES = [
  {
    icon: FileSearch,
    title: 'AI Document Extraction',
    detail: 'Parses Commercial Invoices, Packing Lists, and Bills of Lading into structured shipment entities, line items, weights, currencies, and Incoterms without fabricating missing fields.',
  },
  {
    icon: Scale,
    title: 'Deterministic Cross-Document Auditor',
    detail: 'Flags weight mismatches (such as a 1,420 kg Packing List vs 1,240 kg Invoice/B/L), unit count discrepancies, and party inconsistencies using exact numeric checks.',
  },
  {
    icon: Tag,
    title: 'Advisory HS Code Suggestions',
    detail: 'Retrieves relevant Harmonized System candidates with reasoning and confidence indicators, routing uncertain items directly to authorized customs specialists.',
  },
  {
    icon: ShieldAlert,
    title: 'Sanctions & Watchlist Screening',
    detail: 'Screens shippers and consignees against configured reference datasets and distinguishes possible phonetic overlaps from exact matches for manual officer review.',
  },
  {
    icon: FileCode,
    title: 'Declaration Demo Output Preparation',
    detail: 'Compiles structured XML/EDI demonstration artifacts only after required discrepancies are resolved and human approval is recorded.',
  },
  {
    icon: History,
    title: 'Immutable Operational Audit Trail',
    detail: 'Logs every upload, comparison finding, compliance decision, shipment milestone, invoice action, and staff permission change.',
  },
];

export default function FeaturesPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-tg-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-tg-teal">Platform Features</p>
        <h1 className="text-3xl font-semibold text-tg-navy-dark mt-1">
          Verification controls built for trade compliance teams
        </h1>
        <p className="text-sm text-tg-slate mt-2 max-w-2xl">
          Designed around deterministic accuracy, strict role isolation, and transparent human-in-the-loop review.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {FEATURES.map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.title} className="bg-white border border-tg-border rounded-lg p-6 flex items-start gap-4">
              <div className="w-10 h-10 rounded-md bg-tg-navy text-white flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">{f.title}</h2>
                <p className="text-xs text-tg-slate mt-1.5 leading-relaxed">{f.detail}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
