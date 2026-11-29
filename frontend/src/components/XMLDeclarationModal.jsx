import React, { useState } from 'react';
import {
  FileCode,
  Download,
  Copy,
  Check,
  Lock,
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
      <div className="bg-ledger-sheet border border-ledger-rule p-12 text-center max-w-2xl mx-auto space-y-4">
        <div className="w-12 h-12 bg-[#FFFBEB] border border-[#FDE68A] rounded flex items-center justify-center text-[#78350F] mx-auto">
          <Lock className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-port-ink">Customs XML withheld pending sign-off</h2>
          <p className="text-xs text-port-slate leading-relaxed max-w-md mx-auto mt-1">
            Electronic customs declarations remain locked until a licensed customs broker reconciles discrepancies and records approval.
          </p>
        </div>

        <div className="px-3.5 py-2 bg-ledger-paper border border-ledger-rule text-xs text-port-slate font-mono inline-block">
          Dossier <strong className="text-port-ink">{shipment?.shipment_id || 'N/A'}</strong> —{' '}
          <strong className="text-[#78350F]">{shipment?.status || 'AWAITING_APPROVAL'}</strong>
        </div>

        {onNavigate && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() => onNavigate('approval')}
              className="bg-port-cobalt hover:bg-port-cobaltHover text-white font-semibold text-xs px-5 py-2.5 rounded transition-colors"
            >
              Open Broker Sign-Off
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <section className="bg-ledger-sheet border border-ledger-rule">
      {/* Header */}
      <div className="px-6 py-4 border-b border-ledger-rule flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-port-ink">WCO customs declaration XML</h2>
          <p className="text-xs text-port-slate mt-0.5">
            World Customs Organization Data Model v3.0 / US CBP Form 7501 ACE structure
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSchemaInfo(!showSchemaInfo)}
            className="inline-flex items-center gap-1.5 bg-ledger-paper hover:bg-ledger-well text-port-ink px-3 py-1.5 rounded text-xs font-medium border border-ledger-rule transition-colors"
          >
            <Info className="w-3.5 h-3.5 text-port-cobalt" />
            <span>{showSchemaInfo ? 'Hide schema notes' : 'Schema notes'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 bg-ledger-paper hover:bg-ledger-well text-port-ink px-3 py-1.5 rounded text-xs font-medium border border-ledger-rule transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#14532D]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy XML'}</span>
          </button>

          <a
            href={getDownloadXMLUrl(shipment.shipment_id)}
            download={`customs_declaration_${shipment.shipment_id}.xml`}
            className="inline-flex items-center gap-1.5 bg-[#14532D] hover:bg-[#166534] text-white px-4 py-1.5 rounded text-xs font-semibold transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download XML</span>
          </a>
        </div>
      </div>

      <div className="p-6 space-y-4">
        <div className="bg-[#ECFDF3] border border-[#BBF7D0] p-3.5 text-xs text-[#14532D] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              Authorized by <strong className="font-semibold">{shipment.approval_record?.reviewer_name}</strong> under tariff{' '}
              <strong className="font-mono">{shipment.approval_record?.selected_hs_code}</strong>.
            </span>
          </div>
          <span className="text-[11px] font-mono bg-white border border-[#BBF7D0] px-2 py-0.5 rounded shrink-0">
            WCO Data Model 3.0
          </span>
        </div>

        {showSchemaInfo && (
          <div className="p-4 bg-ledger-paper border border-ledger-rule text-xs space-y-2.5">
            <div className="font-semibold text-port-ink">WCO XML element map</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-[11px]">
              <div className="p-3 bg-white border border-ledger-rule">
                <strong className="text-port-cobalt block mb-1">&lt;DeclarationHeader&gt;</strong>
                <span className="font-sans text-port-slate">Declaration ID, submitter broker, timestamp, and entry type (IM4).</span>
              </div>
              <div className="p-3 bg-white border border-ledger-rule">
                <strong className="text-port-cobalt block mb-1">&lt;TradeParties&gt;</strong>
                <span className="font-sans text-port-slate">Exporter (shipper), importer (consignee), carrier, and voyage.</span>
              </div>
              <div className="p-3 bg-white border border-ledger-rule">
                <strong className="text-port-cobalt block mb-1">&lt;GovernmentAgencyGoodsItem&gt;</strong>
                <span className="font-sans text-port-slate">TariffClassificationCode, GrossMassMeasure (KGM), and customs value.</span>
              </div>
            </div>
          </div>
        )}

        <div className="relative">
          <div className="flex items-center justify-between px-4 py-2 bg-[#162944] text-[#9FB0C7] text-[11px] font-mono border border-[#1E3250] border-b-0">
            <span>customs_declaration_{shipment.shipment_id}.xml</span>
            <span>XML 1.0 • UTF-8</span>
          </div>
          <pre className="bg-port-ink text-[#E2E8F0] p-5 text-xs font-mono overflow-x-auto max-h-[500px] leading-relaxed border border-[#1E3250] select-all">
            <code>{xmlContent}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
