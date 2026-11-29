import React from 'react';
import { X, Download, ExternalLink, FileText } from 'lucide-react';
import { getDocumentUrl } from '../api';

export default function PDFViewerModal({ shipmentId, docType, title, onClose }) {
  if (!shipmentId || !docType) return null;

  const pdfUrl = getDocumentUrl(shipmentId, docType);

  return (
    <div className="fixed inset-0 z-50 bg-port-ink/70 flex items-center justify-center p-4">
      <div className="bg-ledger-sheet border border-ledger-rule max-w-4xl w-full h-[85vh] flex flex-col overflow-hidden shadow-lg">
        {/* Header */}
        <div className="px-4 py-3 bg-port-ink text-white flex flex-wrap items-center justify-between gap-2 border-b border-[#1E3250]">
          <div className="flex items-center gap-2.5">
            <FileText className="w-4 h-4 text-[#9FB0C7]" />
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <span>{title || 'Document preview'}</span>
                <span className="text-[11px] bg-[#162944] text-[#9FB0C7] font-mono px-2 py-0.5 rounded border border-[#284064]">
                  {docType}
                </span>
              </h3>
              <p className="text-[11px] text-[#9FB0C7] font-mono">Dossier {shipmentId}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-[#162944] hover:bg-[#1E3250] text-white text-xs font-medium px-3 py-1.5 rounded border border-[#284064] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open tab</span>
            </a>
            <a
              href={pdfUrl}
              download={`${docType}_${shipmentId}.pdf`}
              className="inline-flex items-center gap-1.5 bg-port-cobalt hover:bg-port-cobaltHover text-white text-xs font-semibold px-3 py-1.5 rounded transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded text-[#9FB0C7] hover:text-white hover:bg-[#1E3250] transition-colors"
              aria-label="Close document preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Embedded PDF */}
        <div className="flex-1 bg-ledger-well relative">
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
