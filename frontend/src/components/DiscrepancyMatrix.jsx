import React, { useState } from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  Filter, 
  FileText, 
  ExternalLink,
  ArrowRight,
  Eye,
  Scale
} from 'lucide-react';

export default function DiscrepancyMatrix({ shipment, onNavigate, onPreviewDocument }) {
  const [filterOnlyMismatches, setFilterOnlyMismatches] = useState(false);
  const ext = shipment?.extracted_data;
  const audit = shipment?.audit_report;

  if (!ext) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
        <HelpCircle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <h3 className="text-sm font-bold text-slate-800">No Document Dossier Analyzed Yet</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          Upload shipping documents or select a demo shipment above to run cross-document triangulation.
        </p>
      </div>
    );
  }

  const inv = ext.commercial_invoice;
  const pl = ext.packing_list;
  const bl = ext.bill_of_lading;

  const discrepancies = audit?.items || [];
  const getDiscrepancyForField = (fieldName) => {
    return discrepancies.find((d) => d.field_name.toLowerCase() === fieldName.toLowerCase());
  };

  const allRows = [
    {
      field: 'Gross Weight',
      inv: inv?.total_gross_weight_kg ? `${inv.total_gross_weight_kg} kg` : (inv?.line_items?.[0]?.gross_weight_kg ? `${inv.line_items[0].gross_weight_kg} kg` : 'N/A'),
      pl: pl?.total_gross_weight_kg ? `${pl.total_gross_weight_kg} kg` : 'N/A',
      bl: bl?.declared_gross_weight_kg ? `${bl.declared_gross_weight_kg} kg` : 'N/A',
      discrepancy: getDiscrepancyForField('Gross Weight'),
      critical: true,
      category: 'Physical Cargo Mass'
    },
    {
      field: 'Net Weight',
      inv: inv?.total_net_weight_kg ? `${inv.total_net_weight_kg} kg` : 'N/A',
      pl: pl?.total_net_weight_kg ? `${pl.total_net_weight_kg} kg` : 'N/A',
      bl: bl?.declared_net_weight_kg ? `${bl.declared_net_weight_kg} kg` : 'N/A',
      discrepancy: getDiscrepancyForField('Net Weight'),
      category: 'Product Mass'
    },
    {
      field: 'Quantity',
      inv: inv?.line_items?.[0]?.quantity ? `${inv.line_items[0].quantity} PCS` : 'N/A',
      pl: pl?.total_quantity ? `${pl.total_quantity} PCS` : 'N/A',
      bl: bl?.declared_quantity ? `${bl.declared_quantity} PCS` : 'N/A',
      discrepancy: getDiscrepancyForField('Quantity'),
      critical: true,
      category: 'Unit Count'
    },
    {
      field: 'Product Description',
      inv: inv?.line_items?.[0]?.description || 'N/A',
      pl: pl?.packages?.[0]?.item_description || 'N/A',
      bl: bl?.goods_description || 'N/A',
      discrepancy: getDiscrepancyForField('Product Description'),
      category: 'Commodity Identity'
    },
    {
      field: 'Shipper',
      inv: inv?.shipper?.name || 'N/A',
      pl: pl?.shipper?.name || 'N/A',
      bl: bl?.shipper?.name || 'N/A',
      discrepancy: getDiscrepancyForField('Shipper Name') || getDiscrepancyForField('Shipper'),
      category: 'Trading Parties'
    },
    {
      field: 'Consignee',
      inv: inv?.consignee?.name || 'N/A',
      pl: pl?.consignee?.name || 'N/A',
      bl: bl?.consignee?.name || 'N/A',
      discrepancy: getDiscrepancyForField('Consignee Name') || getDiscrepancyForField('Consignee'),
      critical: true,
      category: 'Trading Parties'
    },
    {
      field: 'Country of Origin',
      inv: inv?.country_of_origin || 'N/A',
      pl: pl?.country_of_origin || 'N/A',
      bl: bl?.country_of_origin || 'N/A',
      discrepancy: getDiscrepancyForField('Country of Origin'),
      category: 'Jurisdiction'
    },
    {
      field: 'Currency',
      inv: inv?.currency || 'USD',
      pl: pl?.currency || 'USD',
      bl: bl?.currency || 'USD',
      discrepancy: getDiscrepancyForField('Currency'),
      category: 'Commercial Terms'
    },
    {
      field: 'Incoterm',
      inv: inv?.incoterm || 'N/A',
      pl: pl?.incoterm || 'N/A',
      bl: bl?.incoterm || 'N/A',
      discrepancy: getDiscrepancyForField('Incoterm'),
      category: 'Commercial Terms'
    }
  ];

  const visibleRows = filterOnlyMismatches 
    ? allRows.filter(r => Boolean(r.discrepancy))
    : allRows;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900">Cross-Document Triangulation Matrix</h3>
            <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">
              {allRows.length} Vectors Checked
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Deterministic comparative reconciliation of Commercial Invoice, Packing List, and Bill of Lading.
          </p>
        </div>

        {/* View Controls & Document PDF Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Filter Toggle */}
          <button
            onClick={() => setFilterOnlyMismatches(!filterOnlyMismatches)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              filterOnlyMismatches
                ? 'bg-rose-50 border-rose-300 text-rose-800 shadow-2xs'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{filterOnlyMismatches ? 'Showing Mismatches Only' : 'Show All Fields'}</span>
          </button>

          {/* Quick PDF Document Previews */}
          {onPreviewDocument && (
            <div className="flex items-center gap-1 pl-2 border-l border-slate-200">
              <button
                onClick={() => onPreviewDocument('invoice', 'Commercial Invoice')}
                className="bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-medium text-xs px-2.5 py-1.5 rounded-lg border border-slate-200/60 transition-colors flex items-center gap-1"
                title="Preview Commercial Invoice PDF"
              >
                <Eye className="w-3 h-3 text-slate-500" />
                <span>Invoice PDF</span>
              </button>
              <button
                onClick={() => onPreviewDocument('packing_list', 'Packing List')}
                className="bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-medium text-xs px-2.5 py-1.5 rounded-lg border border-slate-200/60 transition-colors flex items-center gap-1"
                title="Preview Packing List PDF"
              >
                <Eye className="w-3 h-3 text-slate-500" />
                <span>Packing List</span>
              </button>
              <button
                onClick={() => onPreviewDocument('bill_of_lading', 'Bill of Lading')}
                className="bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-medium text-xs px-2.5 py-1.5 rounded-lg border border-slate-200/60 transition-colors flex items-center gap-1"
                title="Preview Bill of Lading PDF"
              >
                <Eye className="w-3 h-3 text-slate-500" />
                <span>B/L PDF</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Comparison Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50/80 text-slate-600 border-b border-slate-200 uppercase tracking-wider text-[11px] font-semibold">
              <th className="py-3 px-4 w-48">Verification Vector</th>
              <th className="py-3 px-4">Commercial Invoice</th>
              <th className="py-3 px-4">Packing List</th>
              <th className="py-3 px-4">Bill of Lading</th>
              <th className="py-3 px-4 w-44 text-right">Triangulation Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {visibleRows.map((row) => {
              const hasMismatch = Boolean(row.discrepancy);
              return (
                <tr 
                  key={row.field} 
                  className={`transition-colors ${
                    hasMismatch 
                      ? 'bg-rose-50/40 hover:bg-rose-50/60' 
                      : 'hover:bg-slate-50/50'
                  }`}
                >
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    <div className="flex items-center gap-1.5">
                      <span>{row.field}</span>
                      {row.critical && (
                        <span className="text-[9px] bg-rose-100 text-rose-800 font-bold px-1.5 py-0.2 rounded font-mono">
                          CRITICAL
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-normal font-sans block mt-0.5">
                      {row.category}
                    </span>
                  </td>

                  <td className={`py-3.5 px-4 font-mono ${hasMismatch ? 'text-rose-950 font-bold' : 'text-slate-700'}`}>
                    {row.inv}
                  </td>
                  <td className={`py-3.5 px-4 font-mono ${hasMismatch ? 'text-rose-950 font-bold' : 'text-slate-700'}`}>
                    {row.pl}
                  </td>
                  <td className={`py-3.5 px-4 font-mono ${hasMismatch ? 'text-rose-950 font-bold' : 'text-slate-700'}`}>
                    {row.bl}
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    {hasMismatch ? (
                      <div className="flex items-center justify-end gap-1.5">
                        <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-800 text-[11px] font-bold px-2 py-0.5 rounded border border-rose-200">
                          <AlertTriangle className="w-3 h-3 text-rose-600" />
                          {row.discrepancy.severity}
                        </span>
                        {onNavigate && (
                          <button
                            onClick={() => onNavigate('approval')}
                            className="text-[10px] bg-slate-900 hover:bg-blue-600 text-white font-bold px-2 py-1 rounded transition-colors"
                            title="Reconcile discrepancy in Approval Center"
                          >
                            Resolve →
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-emerald-600 text-[11px] font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        PASS
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
