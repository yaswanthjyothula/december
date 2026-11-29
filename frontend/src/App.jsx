import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import WorkflowVisualizer from './components/WorkflowVisualizer';
import DiscrepancyMatrix from './components/DiscrepancyMatrix';
import DiscrepancyExplainCard from './components/DiscrepancyExplainCard';
import HSClassificationCard from './components/HSClassificationCard';
import SanctionsCard from './components/SanctionsCard';
import ApprovalModal from './components/ApprovalModal';
import XMLDeclarationModal from './components/XMLDeclarationModal';
import AuditTimeline from './components/AuditTimeline';
import PDFViewerModal from './components/PDFViewerModal';
import DashboardView from './views/DashboardView';
import UploadView from './views/UploadView';

import {
  getHealth,
  getShipments,
  getShipmentDetails,
  getAuditTrail,
  loadDemoPreset,
  submitApproval
} from './api';

import { AlertTriangle, CheckCircle, Eye } from 'lucide-react';

export default function App() {
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [shipments, setShipments] = useState([]);
  const [selectedShipmentId, setSelectedShipmentId] = useState(null);
  const [activeShipment, setActiveShipment] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [previewDoc, setPreviewDoc] = useState(null);

  const [apiHealthy, setApiHealthy] = useState(false);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [isSubmittingApproval, setIsSubmittingApproval] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToastMessage({ msg, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  useEffect(() => {
    const checkSystemHealth = async () => {
      try {
        const health = await getHealth();
        setApiHealthy(health.status === 'HEALTHY');
      } catch (err) {
        setApiHealthy(false);
      }
    };

    checkSystemHealth();
    fetchShipments();

    const interval = setInterval(checkSystemHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  const fetchShipments = async () => {
    try {
      const data = await getShipments();
      setShipments(data);
      if (data && data.length > 0 && !selectedShipmentId) {
        setSelectedShipmentId(data[0].shipment_id);
      }
    } catch (err) {
      console.error('Error fetching shipments:', err);
    }
  };

  useEffect(() => {
    if (!selectedShipmentId) return;

    const loadActiveShipment = async () => {
      try {
        const details = await getShipmentDetails(selectedShipmentId);
        setActiveShipment(details);
        const logs = await getAuditTrail(selectedShipmentId);
        setAuditLogs(logs);
      } catch (err) {
        console.error('Error loading shipment details:', err);
      }
    };

    loadActiveShipment();
  }, [selectedShipmentId]);

  const handleLoadDemo = async (presetName) => {
    setLoadingDemo(true);
    try {
      const res = await loadDemoPreset(presetName);
      await fetchShipments();
      setSelectedShipmentId(res.shipment_id);
      setCurrentTab('analysis');
      showToast(
        presetName === 'DEMO_A_ERROR'
          ? 'Loaded Demo A: 180 kg gross weight mismatch flagged.'
          : 'Loaded Demo B: Clean aligned shipment ready for review.'
      );
    } catch (err) {
      showToast('Could not load demo preset: ' + (err.response?.data?.detail || err.message), 'error');
    } finally {
      setLoadingDemo(false);
    }
  };

  const handleShipmentCreated = async (newShipmentId) => {
    await fetchShipments();
    setSelectedShipmentId(newShipmentId);
    setCurrentTab('analysis');
    showToast(`Dossier ${newShipmentId} uploaded and audited.`);
  };

  const handlePreviewDocument = (docType, title, shipmentId) => {
    const targetId = shipmentId || selectedShipmentId;
    if (!targetId) return;
    setPreviewDoc({
      shipmentId: targetId,
      docType,
      title: title || `${docType.replace('_', ' ')} preview`
    });
  };

  const handleSubmitDecision = async (decisionData) => {
    if (!selectedShipmentId) return;
    setIsSubmittingApproval(true);
    try {
      await submitApproval(selectedShipmentId, decisionData);
      const updated = await getShipmentDetails(selectedShipmentId);
      setActiveShipment(updated);
      const logs = await getAuditTrail(selectedShipmentId);
      setAuditLogs(logs);
      await fetchShipments();

      showToast(`Recorded ${decisionData.decision.toLowerCase()} decision by ${decisionData.reviewer_name}.`);
      if (decisionData.decision === 'APPROVED') {
        setCurrentTab('declaration');
      }
    } catch (err) {
      showToast('Could not record decision: ' + (err.response?.data?.detail || err.message), 'error');
    } finally {
      setIsSubmittingApproval(false);
    }
  };

  const isDossierTab = currentTab !== 'dashboard' && currentTab !== 'upload';
  const approvalStatus =
    activeShipment?.approval_record?.status ||
    (activeShipment?.status === 'APPROVED'
      ? 'APPROVED'
      : activeShipment?.status === 'REJECTED'
      ? 'REJECTED'
      : 'PENDING');

  return (
    <div className="min-h-screen bg-ledger-paper flex flex-col font-sans text-port-ink">
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        shipments={shipments}
        selectedShipmentId={selectedShipmentId}
        setSelectedShipmentId={setSelectedShipmentId}
        onLoadDemo={handleLoadDemo}
        loadingDemo={loadingDemo}
        apiHealthy={apiHealthy}
      />

      {toastMessage && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded border text-xs font-medium shadow-sm ${
            toastMessage.type === 'error'
              ? 'bg-[#881337] text-white border-[#68102A]'
              : 'bg-port-ink text-white border-[#1E3250]'
          }`}
        >
          {toastMessage.type === 'error' ? (
            <AlertTriangle className="w-4 h-4 text-[#FDA4AF] shrink-0" />
          ) : (
            <CheckCircle className="w-4 h-4 text-[#86EFAC] shrink-0" />
          )}
          <span>{toastMessage.msg}</span>
        </div>
      )}

      {previewDoc && (
        <PDFViewerModal
          shipmentId={previewDoc.shipmentId}
          docType={previewDoc.docType}
          title={previewDoc.title}
          onClose={() => setPreviewDoc(null)}
        />
      )}

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {isDossierTab && activeShipment && (
          <div className="mb-5 bg-ledger-sheet border border-ledger-rule px-5 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-xs">
              <div>
                <span className="text-port-muted mr-2">Dossier</span>
                <span className="font-mono font-semibold text-port-ink">{activeShipment.shipment_id}</span>
              </div>
              <div className="hidden sm:block h-3.5 w-px bg-ledger-rule" />
              <div className="truncate max-w-md">
                <span className="text-port-muted mr-2">Goods</span>
                <span className="font-medium text-port-ink">
                  {activeShipment.product_description ||
                    activeShipment.extracted_data?.commercial_invoice?.line_items?.[0]?.description ||
                    'Electronic control unit'}
                </span>
              </div>
              <div className="hidden sm:block h-3.5 w-px bg-ledger-rule" />
              <div>
                <span className="text-port-muted mr-2">Sign-off</span>
                <span
                  className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold border ${
                    approvalStatus === 'APPROVED'
                      ? 'bg-[#ECFDF3] text-[#14532D] border-[#BBF7D0]'
                      : approvalStatus === 'REJECTED'
                      ? 'bg-[#FFF1F2] text-[#881337] border-[#FECDD3]'
                      : 'bg-[#FFFBEB] text-[#78350F] border-[#FDE68A]'
                  }`}
                >
                  {approvalStatus === 'APPROVED' ? 'Approved' : approvalStatus === 'REJECTED' ? 'Rejected' : 'Pending review'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {['invoice', 'packing_list', 'bill_of_lading'].map((docKey) => {
                const label =
                  docKey === 'invoice'
                    ? 'Invoice PDF'
                    : docKey === 'packing_list'
                    ? 'Packing list PDF'
                    : 'Bill of Lading PDF';
                const title =
                  docKey === 'invoice'
                    ? 'Commercial Invoice'
                    : docKey === 'packing_list'
                    ? 'Packing List'
                    : 'Bill of Lading';
                return (
                  <button
                    key={docKey}
                    type="button"
                    onClick={() => handlePreviewDocument(docKey, title, activeShipment.shipment_id)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-port-ink bg-ledger-paper hover:bg-ledger-well border border-ledger-rule rounded transition-colors"
                  >
                    <Eye className="w-3 h-3 text-port-slate" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {currentTab === 'dashboard' && (
          <DashboardView
            shipments={shipments}
            onSelectShipment={(id) => setSelectedShipmentId(id)}
            onNavigate={(tab) => setCurrentTab(tab)}
            onLoadDemo={handleLoadDemo}
            loadingDemo={loadingDemo}
            activeShipment={activeShipment}
            onPreviewDocument={handlePreviewDocument}
            onRefreshShipments={fetchShipments}
          />
        )}

        {currentTab === 'upload' && (
          <UploadView
            onShipmentCreated={handleShipmentCreated}
            onLoadDemo={handleLoadDemo}
            loadingDemo={loadingDemo}
            onPreviewDocument={handlePreviewDocument}
          />
        )}

        {currentTab === 'analysis' && (
          <div className="space-y-5">
            <DiscrepancyMatrix
              shipment={activeShipment}
              onNavigate={(tab) => setCurrentTab(tab)}
              onPreviewDocument={handlePreviewDocument}
            />

            {activeShipment?.audit_report?.items && activeShipment.audit_report.items.length > 0 && (
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-port-ink">
                    Flagged discrepancies ({activeShipment.audit_report.items.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCurrentTab('approval')}
                    className="text-xs font-semibold text-port-cobalt hover:text-port-cobaltHover"
                  >
                    Resolve in Broker Sign-Off
                  </button>
                </div>
                <div className="space-y-3">
                  {activeShipment.audit_report.items.map((disc) => (
                    <DiscrepancyExplainCard
                      key={disc.id}
                      discrepancy={disc}
                      onNavigate={(tab) => setCurrentTab(tab)}
                    />
                  ))}
                </div>
              </section>
            )}

            <WorkflowVisualizer shipment={activeShipment} onTriggerAction={(tab) => setCurrentTab(tab)} />
          </div>
        )}

        {currentTab === 'hs' && (
          <HSClassificationCard
            hsResult={activeShipment?.hs_result}
            onNavigate={(tab) => setCurrentTab(tab)}
          />
        )}

        {currentTab === 'sanctions' && (
          <SanctionsCard
            sanctionsResult={activeShipment?.sanctions_result}
            onNavigate={(tab) => setCurrentTab(tab)}
          />
        )}

        {currentTab === 'workflow' && (
          <WorkflowVisualizer shipment={activeShipment} onTriggerAction={(tab) => setCurrentTab(tab)} />
        )}

        {currentTab === 'approval' && (
          <ApprovalModal
            shipment={activeShipment}
            onSubmitDecision={handleSubmitDecision}
            isSubmitting={isSubmittingApproval}
            onNavigate={(tab) => setCurrentTab(tab)}
          />
        )}

        {currentTab === 'declaration' && (
          <XMLDeclarationModal
            shipment={activeShipment}
            onNavigate={(tab) => setCurrentTab(tab)}
          />
        )}

        {currentTab === 'audit' && <AuditTimeline auditLogs={auditLogs} />}
      </main>

      <footer className="bg-ledger-sheet border-t border-ledger-rule py-4 text-xs text-port-muted">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Customs Compliance Workbench — Gemini document extraction and deterministic reconciliation</span>
          <span className="font-mono text-[11px]">WCO Data Model v3.0</span>
        </div>
      </footer>
    </div>
  );
}
