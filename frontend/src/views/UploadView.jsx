import React, { useState } from 'react';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle, 
  Trash2, 
  AlertCircle, 
  Play, 
  Zap, 
  Sparkles,
  ShieldCheck,
  Eye,
  RotateCcw,
  Plus
} from 'lucide-react';
import { uploadDocuments, runWorkflow } from '../api';

export default function UploadView({ 
  onShipmentCreated, 
  onLoadDemo, 
  loadingDemo, 
  onPreviewDocument 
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
        setError('Only PDF documents are supported for customs analysis.');
        return;
      }
      setError(null);
      setFile(file);
    }
  };

  // Helper to load sample synthetic file for testing individual card upload
  const handleLoadSample = async (docType, setFile) => {
    try {
      // Fetch the sample synthetic PDF from backend or generate a blob
      const res = await fetch(`http://localhost:8000/shipments/shp_demo_a_error/document/${docType}`);
      if (res.ok) {
        const blob = await res.blob();
        const file = new File([blob], `${docType}_sample.pdf`, { type: 'application/pdf' });
        setFile(file);
        setError(null);
      } else {
        setError(`Could not fetch sample ${docType}. Run Demo A first to generate files.`);
      }
    } catch (err) {
      setError(`Error fetching sample file: ${err.message}`);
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
      setError('Please select or load at least one shipping document to begin verification.');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      if (invoiceFile) formData.append('invoice', invoiceFile);
      if (packingListFile) formData.append('packing_list', packingListFile);
      if (billOfLadingFile) formData.append('bill_of_lading', billOfLadingFile);

      // 1. Upload files
      const uploadRes = await uploadDocuments(formData);
      const shipmentId = uploadRes.shipment_id;

      // 2. Trigger LangGraph automated verification workflow
      await runWorkflow(shipmentId);

      // 3. Notify parent to load shipment
      onShipmentCreated(shipmentId);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Upload failed. Check backend connectivity.');
    } finally {
      setUploading(false);
    }
  };

  const uploadCards = [
    {
      id: 'invoice',
      title: 'Commercial Invoice',
      description: 'Contains line items, commercial valuation, seller, buyer, Incoterms, and gross weight.',
      file: invoiceFile,
      setFile: setInvoiceFile,
    },
    {
      id: 'packing_list',
      title: 'Packing List',
      description: 'Details package breakdown, tare weights, dimensions, quantities, and net/gross mass.',
      file: packingListFile,
      setFile: setPackingListFile,
    },
    {
      id: 'bill_of_lading',
      title: 'Bill of Lading (B/L)',
      description: 'Carrier contract, container number, vessel voyage, port of discharge, and manifested weight.',
      file: billOfLadingFile,
      setFile: setBillOfLadingFile,
    },
  ];

  const filesCount = [invoiceFile, packingListFile, billOfLadingFile].filter(Boolean).length;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <UploadCloud className="w-6 h-6 text-blue-600" />
            Upload Shipping Documentation Dossier
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Ingest the trio of export documents to trigger autonomous triangulation and risk screening.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {filesCount > 0 && (
            <button
              onClick={handleClearAll}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3 py-2 rounded-xl transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Files</span>
            </button>
          )}

          <button
            onClick={() => onLoadDemo('DEMO_A_ERROR')}
            disabled={loadingDemo}
            className="flex items-center gap-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 border border-amber-300 font-bold text-xs px-3.5 py-2 rounded-xl transition-all shadow-2xs"
          >
            <Zap className="w-3.5 h-3.5 text-amber-600" />
            Load Demo A (Mismatch)
          </button>

          <button
            onClick={() => onLoadDemo('DEMO_B_CLEAN')}
            disabled={loadingDemo}
            className="flex items-center gap-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-800 border border-emerald-300 font-bold text-xs px-3.5 py-2 rounded-xl transition-all shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            Load Demo B (Clean)
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2.5 animate-in fade-in duration-150">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 3 Upload Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {uploadCards.map((card) => (
          <div
            key={card.id}
            className={`bg-white rounded-2xl border p-5 flex flex-col justify-between transition-all ${
              card.file 
                ? 'border-emerald-400 bg-emerald-50/10 shadow-xs ring-2 ring-emerald-500/10' 
                : 'border-slate-200 hover:border-blue-400'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">PDF Document</span>
                {card.file ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">
                    <CheckCircle className="w-3 h-3" /> Ready
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleLoadSample(card.id, card.setFile)}
                    className="text-[10px] font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded transition-colors flex items-center gap-1"
                    title="Load sample test file into this card"
                  >
                    <Plus className="w-3 h-3" /> Sample PDF
                  </button>
                )}
              </div>
              <h3 className="text-sm font-bold text-slate-900">{card.title}</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{card.description}</p>
            </div>

            <div className="mt-6">
              {card.file ? (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2 truncate">
                    <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                    <div className="truncate">
                      <span className="text-xs font-mono font-bold text-slate-800 truncate block">{card.file.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{(card.file.size / 1024).toFixed(1)} KB</span>
                    </div>
                  </div>
                  <button
                    onClick={() => card.setFile(null)}
                    className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors ml-1"
                    title="Remove file"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="border-2 border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50/20 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all text-center group">
                  <UploadCloud className="w-7 h-7 text-slate-400 group-hover:text-blue-600 mb-2 transition-colors" />
                  <span className="text-xs font-bold text-slate-700">Choose PDF or Drag & Drop</span>
                  <span className="text-[10px] text-slate-400 mt-0.5">Maximum size 25MB</span>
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

      {/* Trigger Button Ribbon */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-100 text-blue-700 rounded-xl shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="text-xs text-slate-600">
            Clicking analyze triggers the <strong>LangGraph Cyclic Workflow</strong>: Gemini multi-modal extraction, deterministic mathematical reconciliation, tariff classification, and denied entity screening.
          </div>
        </div>

        <button
          onClick={handleUploadAndAnalyze}
          disabled={uploading || filesCount === 0}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-6 py-3.5 rounded-xl shadow-xs transition-all disabled:opacity-50 whitespace-nowrap"
        >
          {uploading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Ingesting & Auditing Shipment ({filesCount} docs)...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-white" />
              <span>Analyze & Triangulate Dossier ({filesCount}/3 Selected)</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
