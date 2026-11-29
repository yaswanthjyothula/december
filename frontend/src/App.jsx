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
  submitApproval,
  runWorkflow 
} from './api';

import { AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';

export default function App() {
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [shipments, setShipments] = useState([]);
  const [selectedShipmentId, setSelectedShipmentId] = useState(null);
  const [activeShipment, setActiveShipment] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [previewDoc, setPreviewDoc] = useState(null); // { shipmentId, docType, title }
  
  const [apiHealthy, setApiHealthy] = useState(false);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [isSubmittingApproval, setIsSubmittingApproval] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Show temporary toast message
  const showToast = (msg, type = 'success') => {
    setToastMessage({ msg, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Check health and load shipments on startup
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

  // Fetch all shipments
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

  // Load details whenever active shipment ID changes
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

  // Handle One-Click Demo Loaders (Demo A or Demo B)
  const handleLoadDemo = async (presetName) => {
    setLoadingDemo(true);
    try {
      const res = await loadDemoPreset(presetName);
      await fetchShipments();
      setSelectedShipmentId(res.shipment_id);
      setCurrentTab('analysis');
      showToast(`Loaded ${presetName === 'DEMO_A_ERROR' ? 'Demo A (180kg Mismatch Planted)' : 'Demo B (Clean Shipment)'} successfully!`);
    } catch (err) {
      showToast('Failed to load demo preset: ' + (err.response?.data?.detail || err.message), 'error');
    } finally {
      setLoadingDemo(false);
    }
  };

  // Handle New Shipment Upload
  const handleShipmentCreated = async (newShipmentId) => {
    await fetchShipments();
    setSelectedShipmentId(newShipmentId);
    setCurrentTab('analysis');
    showToast(`Shipment ${newShipmentId} uploaded and audited successfully!`);
  };

  // Open PDF Document preview
  const handlePreviewDocument = (docType, title, shipmentId) => {
    const targetId = shipmentId || selectedShipmentId;
    if (!targetId) return;
    setPreviewDoc({
      shipmentId: targetId,
      docType,
      title: title || `${docType.replace('_', ' ').toUpperCase()} Preview`
    });
  };

  // Handle Human Approval Submission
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
      
      showToast(`Shipment ${decisionData.decision} by ${decisionData.reviewer_name}!`);
      if (decisionData.decision === 'APPROVED') {
        setCurrentTab('declaration');
      }
    } catch (err) {
      showToast('Error recording approval: ' + (err.response?.data?.detail || err.message), 'error');
    } finally {
      setIsSubmittingApproval(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Navbar */}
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

      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg border text-xs font-bold transition-all ${
          toastMessage.type === 'error' 
            ? 'bg-rose-600 text-white border-rose-700' 
            : 'bg-slate-900 text-white border-slate-800'
        }`}>
          {toastMessage.type === 'error' ? <AlertTriangle className="w-4 h-4 text-rose-300" /> : <CheckCircle className="w-4 h-4 text-emerald-400" />}
          <span>{toastMessage.msg}</span>
        </div>
      )}

      {/* PDF Document Preview Modal */}
      {previewDoc && (
        <PDFViewerModal
          shipmentId={previewDoc.shipmentId}
          docType={previewDoc.docType}
          title={previewDoc.title}
          onClose={() => setPreviewDoc(null)}
        />
      )}

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* PAGE 1: DASHBOARD */}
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

        {/* PAGE 2: UPLOAD */}
        {currentTab === 'upload' && (
          <UploadView
            onShipmentCreated={handleShipmentCreated}
            onLoadDemo={handleLoadDemo}
            loadingDemo={loadingDemo}
            onPreviewDocument={handlePreviewDocument}
          />
        )}

        {/* PAGE 3: DOCUMENT ANALYSIS */}
        {currentTab === 'analysis' && (
          <div className="space-y-6">
            <WorkflowVisualizer shipment={activeShipment} onTriggerAction={(tab) => setCurrentTab(tab)} />
            <DiscrepancyMatrix 
              shipment={activeShipment} 
              onNavigate={(tab) => setCurrentTab(tab)}
              onPreviewDocument={handlePreviewDocument}
            />
            
            {activeShipment?.audit_report?.items && activeShipment.audit_report.items.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Detected Discrepancies & Regulatory Risk Explanations ({activeShipment.audit_report.items.length})
                  </h3>
                  <button
                    onClick={() => setCurrentTab('approval')}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    Resolve in Approval Center →
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {activeShipment.audit_report.items.map((disc) => (
                    <DiscrepancyExplainCard 
                      key={disc.id} 
                      discrepancy={disc} 
                      onNavigate={(tab) => setCurrentTab(tab)} 
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* PAGE 4: HS CLASSIFICATION */}
        {currentTab === 'hs' && (
          <div className="space-y-6">
            <HSClassificationCard 
              hsResult={activeShipment?.hs_result} 
              onNavigate={(tab) => setCurrentTab(tab)}
            />
          </div>
        )}

        {/* PAGE 5: SANCTIONS SCREENING */}
        {currentTab === 'sanctions' && (
          <div className="space-y-6">
            <SanctionsCard 
              sanctionsResult={activeShipment?.sanctions_result} 
              onNavigate={(tab) => setCurrentTab(tab)} 
            />
          </div>
        )}

        {/* PAGE 6: AGENT WORKFLOW */}
        {currentTab === 'workflow' && (
          <div className="space-y-6">
            <WorkflowVisualizer shipment={activeShipment} onTriggerAction={(tab) => setCurrentTab(tab)} />
          </div>
        )}

        {/* PAGE 7: APPROVAL CENTER */}
        {currentTab === 'approval' && (
          <div className="space-y-6">
            <ApprovalModal
              shipment={activeShipment}
              onSubmitDecision={handleSubmitDecision}
              isSubmitting={isSubmittingApproval}
              onNavigate={(tab) => setCurrentTab(tab)}
            />
          </div>
        )}

        {/* PAGE 8: DECLARATION */}
        {currentTab === 'declaration' && (
          <div className="space-y-6">
            <XMLDeclarationModal 
              shipment={activeShipment} 
              onNavigate={(tab) => setCurrentTab(tab)}
            />
          </div>
        )}

        {/* PAGE 9: AUDIT TRAIL */}
        {currentTab === 'audit' && (
          <div className="space-y-6">
            <AuditTimeline auditLogs={auditLogs} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>AI-Powered Trade Compliance & Customs Agent • Built with Google Gemini & LangGraph</span>
          <span className="font-mono text-slate-400">WCO Data Model v3.0 Compatible • Demonstration System</span>
        </div>
      </footer>
    </div>
  );
}
