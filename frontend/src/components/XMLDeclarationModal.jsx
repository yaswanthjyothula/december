import React, { useState } from 'react';
import {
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
      <div className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md p-12 text-center max-w-[640px] mx-auto space-y-4">
        <div className="w-12 h-12 bg-kz-yellow-100 border-2 border-kz-yellow-500 rounded-md flex items-center justify-center text-kz-yellow-700 mx-auto">
          <Lock className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-[22px] leading-[30px] font-semibold text-kz-text-primary">
            Customs XML withheld pending sign-off
          </h1>
          <p className="text-[14px] text-kz-text-secondary leading-5 max-w-md mx-auto mt-1.5">
            Electronic customs declarations remain locked until a licensed customs broker reconciles discrepancies and records approval.
          </p>
        </div>

        <div className="px-4 py-2 bg-kz-surface-secondary border border-kz-border-default rounded-md text-[13px] text-kz-text-secondary font-mono inline-block">
          Dossier <strong className="text-kz-text-primary">{shipment?.shipment_id || 'N/A'}</strong> —{' '}
          <strong className="text-kz-yellow-700">{shipment?.status || 'AWAITING_APPROVAL'}</strong>
        </div>

        {onNavigate && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onNavigate('approval')}
              className="min-h-[44px] bg-kz-primary hover:bg-kz-primary-hover active:bg-kz-primary-active text-white font-medium text-[15px] px-6 py-2.5 rounded-md transition-colors"
            >
              Open Broker Sign-Off
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <section className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md">
      <div className="p-6 border-b border-kz-border-default flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] leading-[30px] font-semibold text-kz-text-primary">
            WCO customs declaration XML
          </h1>
          <p className="text-[14px] text-kz-text-secondary mt-0.5">
            World Customs Organization Data Model v3.0 / US CBP Form 7501 ACE structure
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSchemaInfo(!showSchemaInfo)}
            className="min-h-[40px] inline-flex items-center gap-1.5 bg-kz-surface-primary hover:border-kz-primary hover:text-kz-primary text-kz-text-primary px-3 py-2 rounded-md text-[13px] font-medium border-2 border-kz-border-default transition-colors"
          >
            <Info className="w-4 h-4 text-kz-blue-500" />
            <span>{showSchemaInfo ? 'Hide schema notes' : 'Schema notes'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[40px] inline-flex items-center gap-1.5 bg-kz-surface-primary hover:border-kz-primary hover:text-kz-primary text-kz-text-primary px-3 py-2 rounded-md text-[13px] font-medium border-2 border-kz-border-default transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-kz-green-500" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied' : 'Copy XML'}</span>
          </button>

          <a
            href={getDownloadXMLUrl(shipment.shipment_id)}
            download={`customs_declaration_${shipment.shipment_id}.xml`}
            className="min-h-[40px] inline-flex items-center gap-1.5 bg-kz-primary hover:bg-kz-primary-hover text-white px-4 py-2 rounded-md text-[14px] font-medium transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download XML</span>
          </a>
        </div>
      </div>

      <div className="p-6 space-y-5">
        <div className="bg-kz-green-100 border-2 border-kz-green-500 rounded-md p-4 text-[14px] text-kz-green-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-kz-green-500 shrink-0" />
            <span>
              Authorized by <strong>{shipment.approval_record?.reviewer_name}</strong> under tariff{' '}
              <strong className="font-mono">{shipment.approval_record?.selected_hs_code}</strong>.
            </span>
          </div>
          <span className="text-[12px] font-semibold bg-kz-green-500 text-white px-3 py-0.5 rounded-full shrink-0">
            WCO Data Model 3.0
          </span>
        </div>

        {showSchemaInfo && (
          <div className="p-6 bg-kz-surface-secondary border-2 border-kz-border-default rounded-md space-y-3">
            <h2 className="text-[16px] font-semibold text-kz-text-primary">WCO XML element map</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[13px]">
              <div className="p-4 bg-kz-surface-primary rounded-md border-2 border-kz-border-default">
                <strong className="font-mono text-kz-primary block mb-1">&lt;DeclarationHeader&gt;</strong>
                <span className="text-kz-text-secondary">Declaration ID, submitter broker, timestamp, and entry type (IM4).</span>
              </div>
              <div className="p-4 bg-kz-surface-primary rounded-md border-2 border-kz-border-default">
                <strong className="font-mono text-kz-primary block mb-1">&lt;TradeParties&gt;</strong>
                <span className="text-kz-text-secondary">Exporter (shipper), importer (consignee), carrier, and voyage.</span>
              </div>
              <div className="p-4 bg-kz-surface-primary rounded-md border-2 border-kz-border-default">
                <strong className="font-mono text-kz-primary block mb-1">&lt;GovernmentAgencyGoodsItem&gt;</strong>
                <span className="text-kz-text-secondary">TariffClassificationCode, GrossMassMeasure (KGM), and customs value.</span>
              </div>
            </div>
          </div>
        )}

        <div className="rounded-md overflow-hidden border-2 border-kz-purple-700">
          <div className="flex items-center justify-between px-4 py-2.5 bg-kz-purple-800 text-kz-purple-200 text-[12px] font-mono">
            <span>customs_declaration_{shipment.shipment_id}.xml</span>
            <span>XML 1.0 • UTF-8</span>
          </div>
          <pre className="bg-[#1e1724] text-kz-gray-100 p-5 text-[13px] font-mono overflow-x-auto max-h-[500px] leading-relaxed select-all">
            <code>{xmlContent}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
