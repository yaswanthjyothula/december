import React, { useState } from 'react';
import {
  UploadCloud,
  FileText,
  CheckCircle,
  Trash2,
  AlertCircle,
  Play,
  ShieldCheck,
  RotateCcw,
  Plus
} from 'lucide-react';
import { uploadDocuments, runWorkflow, getSamplePDFUrl } from '../api';

export default function UploadView({
  onShipmentCreated,
  onLoadDemo,
  loadingDemo
}) {
  const [invoiceFile, setInvoiceFile] = useState(null);
  const [packingListFile, setPackingListFile] = useState(null);
  const [billOfLadingFile, setBillOfLadingFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = (e, setFile) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.name.toLowerCase().endsWith('.pdf')) {
        setError('Only PDF documents are accepted for customs verification.');
        return;
      }
      setError(null);
      setFile(file);
    }
  };

  const handleLoadSample = async (docType, setFile) => {
    try {
      const res = await fetch(getSamplePDFUrl(docType));
      if (res.ok) {
        const blob = await res.blob();
        const file = new File([blob], `${docType}_sample.pdf`, { type: 'application/pdf' });
        setFile(file);
        setError(null);
      } else {
        setError(`Could not fetch sample ${docType.replace('_', ' ')}.`);
      }
    } catch (err) {
      setError(`Could not load sample file: ${err.message}`);
    }
  };

  const handleClearAll = () => {
    setInvoiceFile(null);
    setPackingListFile(null);
    setBillOfLadingFile(null);
    setError(null);
  };

  const handleUploadAndAnalyze = async () => {
    if (!invoiceFile && !packingListFile && !billOfLadingFile) {
      setError('Select at least one shipping PDF before starting verification.');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      if (invoiceFile) formData.append('invoice', invoiceFile);
      if (packingListFile) formData.append('packing_list', packingListFile);
      if (billOfLadingFile) formData.append('bill_of_lading', billOfLadingFile);

      const uploadRes = await uploadDocuments(formData);
      const shipmentId = uploadRes.shipment_id;

      await runWorkflow(shipmentId);
      onShipmentCreated(shipmentId);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Upload failed. Verify the backend server is running.');
    } finally {
      setUploading(false);
    }
  };

  const uploadCards = [
    {
      id: 'invoice',
      title: 'Commercial Invoice',
      description: 'Line items, declared valuation, seller, buyer, Incoterms, and gross weight.',
      file: invoiceFile,
      setFile: setInvoiceFile
    },
    {
      id: 'packing_list',
      title: 'Packing List',
      description: 'Package count, tare and net weights, dimensions, and total gross mass.',
      file: packingListFile,
      setFile: setPackingListFile
    },
    {
      id: 'bill_of_lading',
      title: 'Bill of Lading (B/L)',
      description: 'Carrier contract, container number, vessel voyage, discharge port, and manifested weight.',
      file: billOfLadingFile,
      setFile: setBillOfLadingFile
    }
  ];

  const filesCount = [invoiceFile, packingListFile, billOfLadingFile].filter(Boolean).length;

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-ledger-sheet border border-ledger-rule px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="max-w-[68ch]">
          <h1 className="text-xl font-semibold text-port-ink">Ingest shipping dossier</h1>
          <p className="text-xs text-port-slate mt-1 leading-relaxed">
            Attach the Commercial Invoice, Packing List, and Bill of Lading to run automated extraction, mathematical triangulation, and sanctions screening.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {filesCount > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-ledger-rule bg-ledger-paper hover:bg-ledger-well text-port-ink transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear files</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onLoadDemo('DEMO_A_ERROR')}
            disabled={loadingDemo}
            className="px-3 py-1.5 text-xs font-medium rounded border border-[#FDE68A] bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#78350F] transition-colors disabled:opacity-50"
          >
            Load Demo A (Mismatch)
          </button>

          <button
            type="button"
            onClick={() => onLoadDemo('DEMO_B_CLEAN')}
            disabled={loadingDemo}
            className="px-3 py-1.5 text-xs font-medium rounded border border-[#BBF7D0] bg-[#ECFDF3] hover:bg-[#DCFCE7] text-[#14532D] transition-colors disabled:opacity-50"
          >
            Load Demo B (Clean)
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-4 bg-[#FFF1F2] border border-[#FECDD3] text-xs text-[#881337] flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 3 Document Slots */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {uploadCards.map((card) => (
          <div
            key={card.id}
            className={`bg-ledger-sheet border p-5 flex flex-col justify-between transition-colors ${
              card.file ? 'border-[#166534]' : 'border-ledger-rule'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="text-[11px] font-medium text-port-muted">PDF document</span>
                {card.file ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#14532D] bg-[#ECFDF3] border border-[#BBF7D0] px-2 py-0.5 rounded">
                    <CheckCircle className="w-3 h-3" /> Attached
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleLoadSample(card.id, card.setFile)}
                    className="text-[11px] font-medium text-port-cobalt hover:text-port-cobaltHover bg-ledger-paper hover:bg-ledger-well border border-ledger-rule px-2 py-0.5 rounded inline-flex items-center gap-1 transition-colors"
                  >
                    <Plus className="w-3 h-3" /> Use sample
                  </button>
                )}
              </div>
              <h2 className="text-sm font-semibold text-port-ink">{card.title}</h2>
              <p className="text-xs text-port-slate mt-1 leading-relaxed">{card.description}</p>
            </div>

            <div className="mt-5">
              {card.file ? (
                <div className="p-3 bg-ledger-paper border border-ledger-rule flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-port-cobalt shrink-0" />
                    <div className="min-w-0">
                      <span className="text-xs font-mono font-medium text-port-ink truncate block">
                        {card.file.name}
                      </span>
                      <span className="text-[11px] text-port-muted font-mono tabular-nums">
                        {(card.file.size / 1024).toFixed(1)} KB
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => card.setFile(null)}
                    className="text-port-muted hover:text-[#881337] p-1.5 rounded hover:bg-[#FFF1F2] transition-colors shrink-0"
                    aria-label={`Remove ${card.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="border border-dashed border-[#B6BDCB] hover:border-port-cobalt hover:bg-ledger-paper/60 p-6 flex flex-col items-center justify-center cursor-pointer transition-colors text-center group">
                  <UploadCloud className="w-6 h-6 text-port-muted group-hover:text-port-cobalt mb-2 transition-colors" />
                  <span className="text-xs font-medium text-port-ink">Select PDF file</span>
                  <span className="text-[11px] text-port-muted mt-0.5">Maximum size 25 MB</span>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => handleFileChange(e, card.setFile)}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Action Ribbon */}
      <div className="bg-ledger-sheet border border-ledger-rule p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-start gap-3 max-w-[68ch]">
          <ShieldCheck className="w-5 h-5 text-port-cobalt shrink-0 mt-0.5" />
          <p className="text-xs text-port-slate leading-relaxed">
            Running verification extracts trade fields, checks numerical tolerances across documents, classifies HS tariffs under WCO GRI rules, and pauses for licensed broker sign-off.
          </p>
        </div>

        <button
          type="button"
          onClick={handleUploadAndAnalyze}
          disabled={uploading || filesCount === 0}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-port-cobalt hover:bg-port-cobaltHover text-white font-semibold text-xs px-5 py-3 rounded transition-colors disabled:opacity-50 whitespace-nowrap"
        >
          {uploading ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Auditing {filesCount} document{filesCount === 1 ? '' : 's'}...</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Verify dossier ({filesCount}/3 attached)</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
