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
    <div className="space-y-6 max-w-[1024px] mx-auto">
      {/* Header Card */}
      <div className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="max-w-[68ch]">
          <h1 className="text-[28px] leading-[36px] font-medium text-kz-text-primary">Ingest shipping dossier</h1>
          <p className="text-[14px] leading-[18px] text-kz-text-secondary mt-1.5">
            Attach the Commercial Invoice, Packing List, and Bill of Lading to run automated extraction, mathematical triangulation, and sanctions screening.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {filesCount > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-[14px] font-medium rounded-md border-2 border-kz-border-default bg-kz-surface-primary hover:border-kz-primary hover:text-kz-primary text-kz-text-primary transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Clear files</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onLoadDemo('DEMO_A_ERROR')}
            disabled={loadingDemo}
            className="min-h-[44px] px-4 py-2 text-[14px] font-medium rounded-md border-2 border-kz-border-default bg-kz-surface-primary hover:border-kz-primary hover:text-kz-primary text-kz-text-primary transition-colors disabled:opacity-50"
          >
            Demo A (Mismatch)
          </button>

          <button
            type="button"
            onClick={() => onLoadDemo('DEMO_B_CLEAN')}
            disabled={loadingDemo}
            className="min-h-[44px] px-4 py-2 text-[14px] font-medium rounded-md border-2 border-kz-border-default bg-kz-surface-primary hover:border-kz-primary hover:text-kz-primary text-kz-text-primary transition-colors disabled:opacity-50"
          >
            Demo B (Clean)
          </button>
        </div>
      </div>

      {/* Kaizen Error Notification */}
      {error && (
        <div role="alert" className="p-4 min-h-[48px] bg-kz-red-100 border-2 border-kz-red-500 rounded-md text-[14px] text-kz-red-700 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-kz-red-500 shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {/* 3 Kaizen Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {uploadCards.map((card) => (
          <div
            key={card.id}
            className={`bg-kz-surface-primary border-2 rounded-md p-6 flex flex-col justify-between transition-colors ${
              card.file ? 'border-kz-green-500' : 'border-kz-border-default'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[12px] font-semibold text-kz-text-secondary">PDF document</span>
                {card.file ? (
                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-white bg-kz-green-500 px-2.5 py-0.5 rounded-full">
                    <CheckCircle className="w-3.5 h-3.5" /> Attached
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleLoadSample(card.id, card.setFile)}
                    className="text-[12px] font-semibold text-kz-primary hover:text-kz-primary-hover bg-kz-purple-100 px-2.5 py-1 rounded-md inline-flex items-center gap-1 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> Use sample
                  </button>
                )}
              </div>
              <h2 className="text-[18px] leading-6 font-semibold text-kz-text-primary">{card.title}</h2>
              <p className="text-[14px] leading-[18px] text-kz-text-secondary mt-1.5">{card.description}</p>
            </div>

            <div className="mt-6">
              {card.file ? (
                <div className="p-3 bg-kz-surface-secondary rounded-md border-2 border-kz-border-default flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-kz-primary shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[13px] font-mono font-medium text-kz-text-primary truncate block" title={card.file.name}>
                        {card.file.name}
                      </span>
                      <span className="text-[12px] text-kz-text-secondary font-mono tabular-nums">
                        {(card.file.size / 1024).toFixed(1)} KB
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => card.setFile(null)}
                    className="text-kz-text-secondary hover:text-kz-red-600 p-2 rounded-md hover:bg-kz-red-100 transition-colors shrink-0"
                    aria-label={`Remove ${card.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="border-2 border-dashed border-kz-border-default hover:border-kz-primary hover:bg-kz-purple-100/40 rounded-md p-6 flex flex-col items-center justify-center cursor-pointer transition-colors text-center group min-h-[128px]">
                  <UploadCloud className="w-7 h-7 text-kz-text-secondary group-hover:text-kz-primary mb-2 transition-colors" />
                  <span className="text-[14px] font-semibold text-kz-text-primary">Select PDF file</span>
                  <span className="text-[12px] text-kz-text-secondary mt-0.5">Maximum size 25 MB</span>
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

      {/* Kaizen Well Action Ribbon */}
      <div className="bg-kz-surface-secondary border-2 border-kz-border-default rounded-md p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-start gap-3 max-w-[68ch]">
          <ShieldCheck className="w-5 h-5 text-kz-primary shrink-0 mt-0.5" />
          <p className="text-[14px] leading-5 text-kz-text-primary">
            Verification extracts trade fields, checks numerical tolerances across documents, classifies HS tariffs under WCO GRI rules, and pauses for licensed broker sign-off.
          </p>
        </div>

        <button
          type="button"
          onClick={handleUploadAndAnalyze}
          disabled={uploading || filesCount === 0}
          className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 bg-kz-primary hover:bg-kz-primary-hover active:bg-kz-primary-active disabled:bg-kz-gray-300 disabled:text-kz-gray-500 text-white font-medium text-[16px] px-6 py-3 rounded-md transition-colors whitespace-nowrap"
        >
          {uploading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Auditing {filesCount} document{filesCount === 1 ? '' : 's'}...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-white" />
              <span>Verify dossier ({filesCount}/3)</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
