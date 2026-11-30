import React from 'react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import ComplianceWorkbench from '../../components/compliance/ComplianceWorkbench';

export default function StaffCustoms() {
  const { state } = useAppData();
  const { user } = useAuth();

  const assignedShipments = state.shipments.filter(
    (s) => s.assignedCustomsId === user?.id || !s.assignedCustomsId
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="Customs Compliance Workbench"
        description="Inspect assigned shipments, extract documents, resolve weight or party discrepancies, and submit compliance decisions."
      />
      <ComplianceWorkbench shipments={assignedShipments} initialTab="comparison" />
    </div>
  );
}
