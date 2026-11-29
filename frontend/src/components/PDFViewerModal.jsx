import React, { useEffect } from 'react';
import { X, Download, ExternalLink, FileText } from 'lucide-react';
import { getDocumentUrl } from '../api';

export default function PDFViewerModal({ shipmentId, docType, title, onClose }) {
  useEffect(() => {
    if (!shipmentId || !docType) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shipmentId, docType, onClose]);

  if (!shipmentId || !docType) return null;

  const pdfUrl = getDocumentUrl(shipmentId, docType);

  return (
    <div
      className="fixed inset-0 z-[1000] bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdf-preview-title"
        onClick={(e) => e.stopPropagation()}
        className="kz-modal-enter bg-kz-surface-primary border border-kz-border-default rounded-lg max-w-4xl w-full h-[85dvh] flex flex-col overflow-hidden shadow-xl"
      >
        <div className="px-6 py-4 bg-kz-purple-800 text-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <FileText className="w-5 h-5 text-kz-purple-200 shrink-0" />
            <div className="min-w-0">
              <h2 id="pdf-preview-title" className="text-[16px] font-semibold text-white flex flex-wrap items-center gap-2">
                <span className="truncate">{title || 'Document preview'}</span>
                <span className="text-[12px] bg-white/15 text-kz-purple-100 font-mono px-2.5 py-0.5 rounded-full shrink-0">
                  {docType}
                </span>
              </h2>
              <p className="text-[12px] text-kz-purple-200 font-mono truncate">Dossier {shipmentId}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-[13px] font-medium px-3 py-1.5 rounded-md border border-white/25 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open tab</span>
            </a>
            <a
              href={pdfUrl}
              download={`${docType}_${shipmentId}.pdf`}
              className="inline-flex items-center gap-1.5 bg-kz-primary hover:bg-kz-primary-hover text-white text-[13px] font-medium px-3.5 py-1.5 rounded-md transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full text-kz-purple-200 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close document preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-kz-surface-tertiary relative">
          <iframe
            src={`${pdfUrl}#toolbar=1&navpanes=0`}
            title={title}
            className="w-full h-full border-none"
          />
        </div>
      </div>
    </div>
  );
}
