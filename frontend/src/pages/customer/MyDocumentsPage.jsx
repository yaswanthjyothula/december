import React, { useState } from 'react';
import { FileText, Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import PageHeader from '../../components/common/PageHeader';

export default function MyDocumentsPage() {
  const { user } = useAuth();
  const { state, uploadAndExtractShipmentDoc } = useAppData();

  const myShipments = state.shipments.filter((s) => s.customerId === user?.id);
  const [selectedId, setSelectedId] = useState(myShipments[0]?.id || '');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const active = myShipments.find((s) => s.id === selectedId) || myShipments[0] || null;

  const handleUpload = (docType, file) => {
    setError('');
    setNotice('');
    if (!file || !active) return;
    try {
      uploadAndExtractShipmentDoc(active.id, docType, file.name, null, user);
      setNotice(`Uploaded ${file.name} to shipment ${active.id}.`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Shipment Documents"
        description="Review Commercial Invoices, Packing Lists, and Bills of Lading or upload requested supporting PDFs."
      />

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-md text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="p-3 bg-tg-teal-light border border-tg-teal/30 rounded-md text-xs text-tg-teal-dark flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {myShipments.length === 0 ? (
        <div className="bg-white border border-tg-border rounded-lg p-10 text-center text-xs text-tg-slate">
          No shipments available under your account.
        </div>
      ) : (
        <>
          <div className="bg-white border border-tg-border rounded-lg p-4 text-xs">
            <label className="font-medium text-slate-700">
              Shipment:
              <select
                value={active?.id || ''}
                onChange={(e) => setSelectedId(e.target.value)}
                className="ml-2 px-3 py-1.5 border border-tg-border rounded-md bg-white font-mono"
              >
                {myShipments.map((s) => (
                  <option key={s.id} value={s.id}>{s.id} — {s.productDescription}</option>
                ))}
              </select>
            </label>
          </div>

          {active && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { key: 'invoice', title: 'Commercial Invoice', doc: active.documents?.invoice },
                { key: 'packingList', title: 'Packing List', doc: active.documents?.packingList },
                { key: 'billOfLading', title: 'Bill of Lading', doc: active.documents?.billOfLading },
              ].map((d) => (
                <div key={d.key} className="bg-white border border-tg-border rounded-lg p-5 space-y-3 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <FileText className="w-4 h-4 text-tg-navy" />
                    <span>{d.title}</span>
                  </div>
                  {d.doc ? (
                    <div className="p-3 bg-tg-bg border border-tg-border rounded space-y-1">
                      <div className="font-mono font-medium text-tg-navy truncate">{d.doc.fileName}</div>
                      <div className="text-tg-slate">Doc #: {d.doc.docNumber}</div>
                      <div className="text-tg-slate">Gross Weight: {d.doc.extracted?.grossWeightKg} kg</div>
                    </div>
                  ) : (
                    <div className="text-tg-slate">Not yet uploaded.</div>
                  )}

                  <label className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-tg-border bg-white hover:bg-tg-bg font-medium cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload PDF</span>
                    <input
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUpload(d.key, f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
