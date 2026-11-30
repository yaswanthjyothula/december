import React from 'react';
import { useAppData } from '../../context/AppDataContext';
import PageHeader from '../../components/common/PageHeader';
import ComplianceWorkbench from '../../components/compliance/ComplianceWorkbench';

export function AdminCustomsPage() {
  const { state } = useAppData();
  return (
    <div className="space-y-4">
      <PageHeader
        title="Customs & Compliance Review"
        description="Inspect extracted shipping documents, deterministic discrepancy findings, HS code candidates, and sanctions results."
      />
      <ComplianceWorkbench shipments={state.shipments} initialTab="comparison" />
    </div>
  );
}

export function AdminDocumentsPage() {
  const { state } = useAppData();
  return (
    <div className="space-y-4">
      <PageHeader
        title="Document Management"
        description="Upload Commercial Invoices, Packing Lists, and Bills of Lading to run automated extraction and cross-document checks."
      />
      <ComplianceWorkbench shipments={state.shipments} initialTab="documents" />
    </div>
  );
}

export function AdminHSCodesPage() {
  const { state } = useAppData();
  return (
    <div className="space-y-4">
      <PageHeader
        title="HS Code Review"
        description="Review AI-assisted Harmonized System suggestions, explanatory reasoning, and advisory confidence before human approval."
      />
      <ComplianceWorkbench shipments={state.shipments} initialTab="hs" />
    </div>
  );
}

export function AdminSanctionsPage() {
  const { state } = useAppData();
  return (
    <div className="space-y-4">
      <PageHeader
        title="Sanctions Screening"
        description="Screen trading entities against configured demo watchlists and record manual review decisions for uncertain matches."
      />
      <ComplianceWorkbench shipments={state.shipments} initialTab="sanctions" />
    </div>
  );
}
