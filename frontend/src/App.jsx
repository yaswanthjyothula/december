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

import { AlertTriangle, CheckCircle, Eye, X } from 'lucide-react';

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
    setTimeout(() => setToastMessage(null), 5000);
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
    <div className="min-h-screen bg-kz-surface-secondary flex flex-col font-sans text-kz-text-primary">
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

      {/* Kaizen Notification Toast */}
      {toastMessage && (
        <div
          role="status"
          className={`kz-toast-enter fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom,0px))] right-6 z-[1000] flex items-center justify-between gap-3 p-4 min-h-[48px] max-w-md rounded-md border-2 shadow-md text-[14px] leading-5 ${
            toastMessage.type === 'error'
              ? 'bg-kz-red-100 text-kz-red-700 border-kz-red-500'
              : 'bg-kz-green-100 text-kz-green-700 border-kz-green-500'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {toastMessage.type === 'error' ? (
              <AlertTriangle className="w-5 h-5 text-kz-red-500 shrink-0" />
            ) : (
              <CheckCircle className="w-5 h-5 text-kz-green-500 shrink-0" />
            )}
            <span className="font-medium">{toastMessage.msg}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="p-1 rounded-full hover:bg-black/5"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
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

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-6 sm:px-8 py-6">
        {/* Kaizen Card Context Bar for Active Dossier */}
        {isDossierTab && activeShipment && (
          <div className="mb-6 bg-kz-surface-primary border-2 border-kz-border-default rounded-md px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] min-w-0">
              <div className="shrink-0">
                <span className="text-kz-text-secondary mr-2">Dossier</span>
                <span className="font-mono font-semibold text-kz-text-primary">{activeShipment.shipment_id}</span>
              </div>
              <div className="hidden sm:block h-4 w-px bg-kz-border-default shrink-0" />
              <div className="truncate max-w-md min-w-0" title={activeShipment.product_description || activeShipment.extracted_data?.commercial_invoice?.line_items?.[0]?.description || 'Electronic control unit'}>
                <span className="text-kz-text-secondary mr-2">Goods</span>
                <span className="font-semibold text-kz-text-primary">
                  {activeShipment.product_description ||
                    activeShipment.extracted_data?.commercial_invoice?.line_items?.[0]?.description ||
                    'Electronic control unit'}
                </span>
              </div>
              <div className="hidden sm:block h-4 w-px bg-kz-border-default" />
              <div className="flex items-center gap-2">
                <span className="text-kz-text-secondary">Sign-off</span>
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-[13px] font-semibold ${
                    approvalStatus === 'APPROVED'
                      ? 'bg-kz-green-500 text-white'
                      : approvalStatus === 'REJECTED'
                      ? 'bg-kz-red-500 text-white'
                      : 'bg-kz-yellow-500 text-kz-gray-600'
                  }`}
                >
                  {approvalStatus === 'APPROVED' ? 'Approved' : approvalStatus === 'REJECTED' ? 'Rejected' : 'Pending review'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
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
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-kz-text-primary bg-kz-surface-primary hover:border-kz-primary hover:text-kz-primary active:bg-kz-purple-100 border-2 border-kz-border-default rounded-md transition-colors"
                  >
                    <Eye className="w-4 h-4" />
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
          <div className="space-y-6">
            <DiscrepancyMatrix
              shipment={activeShipment}
              onNavigate={(tab) => setCurrentTab(tab)}
              onPreviewDocument={handlePreviewDocument}
            />

            {activeShipment?.audit_report?.items && activeShipment.audit_report.items.length > 0 && (
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-[22px] leading-[30px] font-semibold text-kz-text-primary">
                    Flagged discrepancies ({activeShipment.audit_report.items.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setCurrentTab('approval')}
                    className="text-[14px] font-semibold text-kz-primary hover:text-kz-primary-hover underline"
                  >
                    Resolve in Broker Sign-Off
                  </button>
                </div>
                <div className="space-y-4">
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

      <footer className="bg-kz-surface-primary border-t border-kz-border-default py-6 text-[12px] leading-[18px] text-kz-text-secondary">
        <div className="max-w-[1280px] mx-auto px-6 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Customs Compliance Workbench — Gemini document extraction and deterministic reconciliation</span>
          <span className="font-mono">WCO Data Model v3.0</span>
        </div>
      </footer>
    </div>
  );
}
