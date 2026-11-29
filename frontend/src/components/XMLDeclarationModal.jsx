import React, { useState } from 'react';
import { 
  FileCode, 
  Download, 
  Copy, 
  Check, 
  Lock, 
  ShieldAlert, 
  ArrowRight, 
  Code2, 
  Layers, 
  CheckCircle2,
  Info
} from 'lucide-react';
import { getDownloadXMLUrl } from '../api';

export default function XMLDeclarationModal({ shipment, onNavigate }) {
  const [copied, setCopied] = useState(false);
  const [showSchemaInfo, setShowSchemaInfo] = useState(false);
  const xmlContent = shipment?.customs_xml;
  const isApproved = shipment?.approval_record?.status === 'APPROVED';

  const handleCopy = () => {
    if (xmlContent) {
      navigator.clipboard.writeText(xmlContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!isApproved || !xmlContent) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-12 text-center max-w-2xl mx-auto space-y-4">
        <div className="bg-amber-100 w-16 h-16 rounded-2xl flex items-center justify-center text-amber-700 mx-auto">
          <Lock className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900">Customs Declaration XML Withheld</h3>
          <p className="text-xs text-slate-500 leading-relaxed max-w-md mx-auto mt-1">
            Under international trade compliance protocols, electronic customs declarations are cryptographically locked until a licensed customs broker resolves discrepancies and signs off.
          </p>
        </div>

        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 font-mono inline-block">
          Dossier: <span className="font-bold text-slate-900">{shipment?.shipment_id || 'N/A'}</span> • Status: <strong className="text-amber-700 font-bold">{shipment?.status || 'AWAITING_APPROVAL'}</strong>
        </div>

        {onNavigate && (
          <div className="pt-2">
            <button
              onClick={() => onNavigate('approval')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-xs transition-all inline-flex items-center gap-2"
            >
              <span>Go to Approval Center to Authorize XML Generation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-6 bg-navy-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-600 text-white shadow-xs">
            <FileCode className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">WCO Customs Declaration (XML)</h3>
            <p className="text-xs text-slate-400">
              World Customs Organization Data Model v3.0 / US CBP Form 7501 ACE Electronic Format
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSchemaInfo(!showSchemaInfo)}
            className="flex items-center gap-1.5 bg-navy-800 hover:bg-navy-700 text-slate-200 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-700 transition-all"
          >
            <Info className="w-3.5 h-3.5 text-blue-400" />
            <span>{showSchemaInfo ? 'Hide Schema Info' : 'Schema Info'}</span>
          </button>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 bg-navy-800 hover:bg-navy-700 text-slate-200 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-700 transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied to Clipboard!' : 'Copy XML'}</span>
          </button>

          <a
            href={getDownloadXMLUrl(shipment.shipment_id)}
            download={`customs_declaration_${shipment.shipment_id}.xml`}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .xml File</span>
          </a>
        </div>
      </div>

      <div className="p-6 space-y-4">
        {/* Verification Success Ribbon */}
        <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <span className="font-bold">Verified Declaration Ready for Single-Window Transmission: </span>
              Authorized by {shipment.approval_record?.reviewer_name} under Tariff Code {shipment.approval_record?.selected_hs_code}.
            </div>
          </div>
          <span className="text-[10px] bg-emerald-200/80 text-emerald-900 font-mono font-bold px-2 py-0.5 rounded shrink-0">
            WCO DATA MODEL 3.0
          </span>
        </div>

        {/* Expandable Schema Explanation */}
        {showSchemaInfo && (
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 space-y-2 animate-in fade-in duration-150">
            <h4 className="font-bold text-slate-900 uppercase text-[10px] tracking-wider">
              WCO XML Data Elements Structure:
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-[11px]">
              <div className="p-2.5 bg-white rounded border border-slate-200">
                <strong className="text-blue-700 block mb-0.5">&lt;DeclarationHeader&gt;</strong>
                Declaration ID, Submitter Broker, Submission Timestamp, Entry Type (IM4).
              </div>
              <div className="p-2.5 bg-white rounded border border-slate-200">
                <strong className="text-blue-700 block mb-0.5">&lt;TradeParties&gt;</strong>
                Exporter (Shipper), Importer (Consignee), Carrier, Vessel Voyage.
              </div>
              <div className="p-2.5 bg-white rounded border border-slate-200">
                <strong className="text-blue-700 block mb-0.5">&lt;GovernmentAgencyGoodsItem&gt;</strong>
                TariffClassificationCode, GrossMassMeasure (KGM), Valuation Amount (USD).
              </div>
            </div>
          </div>
        )}

        {/* Syntax-Highlighted Code Container */}
        <div className="relative">
          <div className="absolute right-3 top-3 z-10 text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
            XML 1.0 • UTF-8
          </div>
          <pre className="bg-slate-950 text-slate-200 p-5 rounded-2xl text-xs font-mono overflow-x-auto max-h-[500px] leading-relaxed border border-slate-800 select-all shadow-inner">
            <code>{xmlContent}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
