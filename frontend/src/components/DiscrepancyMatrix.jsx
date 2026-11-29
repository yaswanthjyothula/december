import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Filter,
  Eye
} from 'lucide-react';

export default function DiscrepancyMatrix({ shipment, onNavigate, onPreviewDocument }) {
  const [filterOnlyMismatches, setFilterOnlyMismatches] = useState(false);
  const ext = shipment?.extracted_data;
  const audit = shipment?.audit_report;

  if (!ext) {
    return (
      <div className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md p-12 text-center">
        <HelpCircle className="w-8 h-8 text-kz-text-secondary mx-auto mb-3" />
        <h2 className="text-[18px] leading-6 font-semibold text-kz-text-primary">
          No dossier selected for reconciliation
        </h2>
        <p className="text-[14px] text-kz-text-secondary mt-1.5 max-w-md mx-auto">
          Upload shipping PDFs or load a demo preset in the top bar to compare Commercial Invoice, Packing List, and Bill of Lading values.
        </p>
      </div>
    );
  }

  const inv = ext.commercial_invoice;
  const pl = ext.packing_list;
  const bl = ext.bill_of_lading;

  const discrepancies = audit?.items || [];
  const getDiscrepancyForField = (fieldName) =>
    discrepancies.find((d) => d.field_name.toLowerCase() === fieldName.toLowerCase());

  const allRows = [
    {
      field: 'Gross weight',
      inv: inv?.total_gross_weight_kg
        ? `${inv.total_gross_weight_kg} kg`
        : inv?.line_items?.[0]?.gross_weight_kg
        ? `${inv.line_items[0].gross_weight_kg} kg`
        : 'N/A',
      pl: pl?.total_gross_weight_kg ? `${pl.total_gross_weight_kg} kg` : 'N/A',
      bl: bl?.declared_gross_weight_kg ? `${bl.declared_gross_weight_kg} kg` : 'N/A',
      discrepancy: getDiscrepancyForField('Gross Weight'),
      critical: true,
      category: 'Cargo mass'
    },
    {
      field: 'Net weight',
      inv: inv?.total_net_weight_kg ? `${inv.total_net_weight_kg} kg` : 'N/A',
      pl: pl?.total_net_weight_kg ? `${pl.total_net_weight_kg} kg` : 'N/A',
      bl: bl?.declared_net_weight_kg ? `${bl.declared_net_weight_kg} kg` : 'N/A',
      discrepancy: getDiscrepancyForField('Net Weight'),
      category: 'Product mass'
    },
    {
      field: 'Quantity',
      inv: inv?.line_items?.[0]?.quantity ? `${inv.line_items[0].quantity} PCS` : 'N/A',
      pl: pl?.total_quantity ? `${pl.total_quantity} PCS` : 'N/A',
      bl: bl?.declared_quantity ? `${bl.declared_quantity} PCS` : 'N/A',
      discrepancy: getDiscrepancyForField('Quantity'),
      critical: true,
      category: 'Unit count'
    },
    {
      field: 'Product description',
      inv: inv?.line_items?.[0]?.description || 'N/A',
      pl: pl?.packages?.[0]?.item_description || 'N/A',
      bl: bl?.goods_description || 'N/A',
      discrepancy: getDiscrepancyForField('Product Description'),
      category: 'Commodity identity'
    },
    {
      field: 'Shipper',
      inv: inv?.shipper?.name || 'N/A',
      pl: pl?.shipper?.name || 'N/A',
      bl: bl?.shipper?.name || 'N/A',
      discrepancy: getDiscrepancyForField('Shipper Name') || getDiscrepancyForField('Shipper'),
      category: 'Trading parties'
    },
    {
      field: 'Consignee',
      inv: inv?.consignee?.name || 'N/A',
      pl: pl?.consignee?.name || 'N/A',
      bl: bl?.consignee?.name || 'N/A',
      discrepancy: getDiscrepancyForField('Consignee Name') || getDiscrepancyForField('Consignee'),
      critical: true,
      category: 'Trading parties'
    },
    {
      field: 'Country of origin',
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
      category: 'Commercial terms'
    },
    {
      field: 'Incoterm',
      inv: inv?.incoterm || 'N/A',
      pl: pl?.incoterm || 'N/A',
      bl: bl?.incoterm || 'N/A',
      discrepancy: getDiscrepancyForField('Incoterm'),
      category: 'Commercial terms'
    }
  ];

  const visibleRows = filterOnlyMismatches ? allRows.filter((r) => Boolean(r.discrepancy)) : allRows;

  return (
    <section className="bg-kz-surface-primary border-2 border-kz-border-default rounded-md overflow-hidden">
      <div className="p-6 border-b border-kz-border-default flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-[22px] leading-[30px] font-semibold text-kz-text-primary">
              Cross-document triangulation matrix
            </h1>
            <span className="text-[12px] font-semibold bg-kz-purple-100 text-kz-primary-hover px-2.5 py-0.5 rounded-full tabular-nums">
              {allRows.length} checks
            </span>
          </div>
          <p className="text-[14px] leading-[18px] text-kz-text-secondary mt-1">
            Side-by-side reconciliation of Commercial Invoice, Packing List, and Bill of Lading fields.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterOnlyMismatches(!filterOnlyMismatches)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-[13px] font-medium border-2 transition-colors ${
              filterOnlyMismatches
                ? 'bg-kz-red-100 border-kz-red-500 text-kz-red-700'
                : 'bg-kz-surface-primary border-kz-border-default text-kz-text-primary hover:border-kz-primary hover:text-kz-primary'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{filterOnlyMismatches ? 'Mismatches only' : 'Show all fields'}</span>
          </button>

          {onPreviewDocument && (
            <div className="flex items-center gap-2 pl-2 border-l border-kz-border-default">
              {[
                ['invoice', 'Commercial Invoice', 'Invoice'],
                ['packing_list', 'Packing List', 'Packing list'],
                ['bill_of_lading', 'Bill of Lading', 'B/L']
              ].map(([docType, title, label]) => (
                <button
                  key={docType}
                  type="button"
                  onClick={() => onPreviewDocument(docType, title)}
                  className="bg-kz-surface-primary hover:border-kz-primary hover:text-kz-primary active:bg-kz-purple-100 text-kz-text-primary font-medium text-[13px] px-3 py-2 rounded-md border-2 border-kz-border-default transition-colors inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-kz-surface-secondary text-kz-text-primary border-b border-kz-border-default text-[14px] leading-6 font-semibold">
              <th className="py-3 px-4 w-56">Field</th>
              <th className="py-3 px-4">Commercial Invoice</th>
              <th className="py-3 px-4">Packing List</th>
              <th className="py-3 px-4">Bill of Lading</th>
              <th className="py-3 px-4 w-48 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-kz-border-default text-[14px] leading-6">
            {visibleRows.length > 0 ? (
              visibleRows.map((row) => {
                const hasMismatch = Boolean(row.discrepancy);
                return (
                  <tr
                    key={row.field}
                    className={`transition-colors ${
                      hasMismatch ? 'bg-kz-red-100/70 hover:bg-kz-red-100' : 'bg-kz-surface-primary hover:bg-kz-surface-secondary'
                    }`}
                  >
                    <td className="py-4 px-4 align-top">
                      <div className="flex items-center gap-2 font-semibold text-kz-text-primary">
                        <span>{row.field}</span>
                        {row.critical && (
                          <span className="text-[11px] bg-kz-surface-tertiary text-kz-text-primary font-semibold px-2 py-0.5 rounded-full">
                            Key
                          </span>
                        )}
                      </div>
                      <span className="text-[12px] text-kz-text-secondary block mt-0.5">{row.category}</span>
                    </td>

                    <td className={`py-4 px-4 font-mono text-[13px] tabular-nums align-top ${hasMismatch ? 'text-kz-red-700 font-semibold' : 'text-kz-text-primary'}`}>
                      {row.inv}
                    </td>
                    <td className={`py-4 px-4 font-mono text-[13px] tabular-nums align-top ${hasMismatch ? 'text-kz-red-700 font-semibold' : 'text-kz-text-primary'}`}>
                      {row.pl}
                    </td>
                    <td className={`py-4 px-4 font-mono text-[13px] tabular-nums align-top ${hasMismatch ? 'text-kz-red-700 font-semibold' : 'text-kz-text-primary'}`}>
                      {row.bl}
                    </td>

                    <td className="py-4 px-4 text-right align-top">
                      {hasMismatch ? (
                        <div className="inline-flex items-center justify-end gap-2">
                          <span className="inline-flex items-center gap-1 bg-kz-red-500 text-white text-[12px] font-semibold px-2.5 py-0.5 rounded-full">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>{row.discrepancy.severity}</span>
                          </span>
                          {onNavigate && (
                            <button
                              type="button"
                              onClick={() => onNavigate('approval')}
                              className="text-[13px] bg-kz-primary hover:bg-kz-primary-hover text-white font-medium px-3 py-1.5 rounded-md transition-colors"
                            >
                              Resolve
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-kz-green-100 text-kz-green-700 text-[12px] font-semibold px-2.5 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5 text-kz-green-500" />
                          <span>Match</span>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5} className="py-10 px-6 text-center text-[14px] text-kz-text-secondary">
                  No mismatches detected in this dossier. Switch to "Show all fields" to inspect all reconciled vectors.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
