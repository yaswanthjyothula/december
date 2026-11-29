import uuid
from typing import List, Optional, Dict, Any
from rapidfuzz import fuzz
from backend.app.schema import (
    ShipmentExtractedData,
    AuditReport,
    DiscrepancyItem,
    DiscrepancySeverity
)

class DocumentAuditor:
    """
    Deterministic cross-document discrepancy auditor.
    Compares Commercial Invoice, Packing List, and Bill of Lading.
    Flags genuine discrepancies with accurate severity without false positives on clean documents.
    """

    @staticmethod
    def audit_shipment(extracted: ShipmentExtractedData) -> AuditReport:
        items: List[DiscrepancyItem] = []
        inv = extracted.commercial_invoice
        pl = extracted.packing_list
        bl = extracted.bill_of_lading

        # 1. Gross Weight Check (CRITICAL)
        DocumentAuditor._audit_gross_weight(inv, pl, bl, items)

        # 2. Net Weight Check
        DocumentAuditor._audit_net_weight(inv, pl, bl, items)

        # 3. Quantity Check
        DocumentAuditor._audit_quantity(inv, pl, bl, items)

        # 4. Product Description Check
        DocumentAuditor._audit_description(inv, pl, bl, items)

        # 5. Shipper Name & Address Check
        DocumentAuditor._audit_party(
            inv_party=inv.shipper if inv else None,
            pl_party=pl.shipper if pl else None,
            bl_party=bl.shipper if bl else None,
            field_name="Shipper",
            items=items
        )

        # 6. Consignee Name & Address Check
        DocumentAuditor._audit_party(
            inv_party=inv.consignee if inv else None,
            pl_party=pl.consignee if pl else None,
            bl_party=bl.consignee if bl else None,
            field_name="Consignee",
            items=items
        )

        # 7. Country of Origin Check
        DocumentAuditor._audit_simple_string(
            inv_val=inv.country_of_origin if inv else None,
            pl_val=pl.country_of_origin if pl else None,
            bl_val=bl.country_of_origin if bl else None,
            field_name="Country of Origin",
            severity=DiscrepancySeverity.MEDIUM,
            items=items
        )

        # 8. Currency Check
        DocumentAuditor._audit_simple_string(
            inv_val=inv.currency if inv else None,
            pl_val=pl.currency if pl else None,
            bl_val=bl.currency if bl else None,
            field_name="Currency",
            severity=DiscrepancySeverity.MEDIUM,
            items=items
        )

        # 9. Incoterm Check
        DocumentAuditor._audit_simple_string(
            inv_val=inv.incoterm if inv else None,
            pl_val=pl.incoterm if pl else None,
            bl_val=bl.incoterm if bl else None,
            field_name="Incoterm",
            severity=DiscrepancySeverity.LOW,
            items=items
        )

        # Calculate summary and critical count
        critical_count = sum(1 for item in items if item.severity == DiscrepancySeverity.HIGH)
        has_discrepancies = len(items) > 0

        if not has_discrepancies:
            summary = "All documents are fully aligned across weights, quantities, parties, and commercial terms. Verification PASSED."
        else:
            summary = (
                f"Detected {len(items)} cross-document discrepancy(ies), including {critical_count} HIGH severity issue(s). "
                "Human review and resolution required before customs declaration generation."
            )

        return AuditReport(
            shipment_id=extracted.shipment_id,
            has_discrepancies=has_discrepancies,
            total_discrepancies=len(items),
            critical_count=critical_count,
            items=items,
            audit_summary=summary
        )

    # -------------------------------------------------------------
    # Vector Checkers
    # -------------------------------------------------------------

    @staticmethod
    def _format_weight(w: Optional[float]) -> Optional[str]:
        if w is None:
            return None
        if w == int(w):
            return f"{int(w):,} kg"
        return f"{w:,.2f} kg"

    @staticmethod
    def _audit_gross_weight(inv, pl, bl, items: List[DiscrepancyItem]):
        inv_w = inv.total_gross_weight_kg if inv else None
        # If invoice line item has gross weight, check that too
        if inv_w is None and inv and inv.line_items and inv.line_items[0].gross_weight_kg:
            inv_w = inv.line_items[0].gross_weight_kg

        pl_w = pl.total_gross_weight_kg if pl else None
        bl_w = bl.declared_gross_weight_kg if bl else None

        values = [v for v in [inv_w, pl_w, bl_w] if v is not None]
        if len(values) >= 2:
            max_v = max(values)
            min_v = min(values)
            diff = round(max_v - min_v, 2)

            # Tolerance: > 1.0 kg difference or > 0.5% variance
            if diff > 1.0 and (min_v == 0 or (diff / min_v) > 0.005):
                delta_str = f"Variance of {diff:g} kg ({((diff / min_v) * 100):.1f}%)"
                inv_fmt = DocumentAuditor._format_weight(inv_w)
                pl_fmt = DocumentAuditor._format_weight(pl_w)
                bl_fmt = DocumentAuditor._format_weight(bl_w)

                explanation = (
                    f"Gross weight mismatch detected across shipping documents. "
                    f"Invoice: {inv_fmt or 'N/A'}, "
                    f"Packing List: {pl_fmt or 'N/A'}, "
                    f"Bill of Lading: {bl_fmt or 'N/A'}. "
                    f"{delta_str}. Discrepancies exceeding 0.5% manifest tolerance trigger secondary physical inspection "
                    f"and potential administrative delay at port of entry."
                )
                items.append(DiscrepancyItem(
                    id=f"disc_{uuid.uuid4().hex[:8]}",
                    field_name="Gross Weight",
                    invoice_value=inv_fmt,
                    packing_list_value=pl_fmt,
                    bill_of_lading_value=bl_fmt,
                    explanation=explanation,
                    severity=DiscrepancySeverity.HIGH,
                    source_documents=["Commercial Invoice", "Packing List", "Bill of Lading"],
                    source_pages=[1, 1, 1],
                    suggested_action="Verify physical scale ticket with freight forwarder and amend either the invoice or manifest prior to filing."
                ))

    @staticmethod
    def _audit_net_weight(inv, pl, bl, items: List[DiscrepancyItem]):
        inv_nw = inv.total_net_weight_kg if inv else None
        pl_nw = pl.total_net_weight_kg if pl else None
        bl_nw = bl.declared_net_weight_kg if bl else None

        values = [v for v in [inv_nw, pl_nw, bl_nw] if v is not None]
        if len(values) >= 2:
            max_v = max(values)
            min_v = min(values)
            diff = round(max_v - min_v, 2)
            if diff > 1.0 and (min_v == 0 or (diff / min_v) > 0.01):
                items.append(DiscrepancyItem(
                    id=f"disc_{uuid.uuid4().hex[:8]}",
                    field_name="Net Weight",
                    invoice_value=f"{inv_nw:g} kg" if inv_nw is not None else None,
                    packing_list_value=f"{pl_nw:g} kg" if pl_nw is not None else None,
                    bill_of_lading_value=f"{bl_nw:g} kg" if bl_nw is not None else None,
                    explanation=f"Net weight discrepancy of {diff:g} kg detected between packing list and commercial documentation.",
                    severity=DiscrepancySeverity.MEDIUM,
                    source_documents=["Commercial Invoice", "Packing List"],
                    source_pages=[1, 1],
                    suggested_action="Reconcile net product weight with manufacturer specifications."
                ))

    @staticmethod
    def _audit_quantity(inv, pl, bl, items: List[DiscrepancyItem]):
        inv_qty = None
        if inv and inv.line_items:
            inv_qty = sum(item.quantity for item in inv.line_items if item.quantity is not None)

        pl_qty = pl.total_quantity if pl else None
        bl_qty = bl.declared_quantity if bl else None

        values = [v for v in [inv_qty, pl_qty, bl_qty] if v is not None]
        if len(values) >= 2:
            if max(values) != min(values):
                diff = round(max(values) - min(values), 2)
                items.append(DiscrepancyItem(
                    id=f"disc_{uuid.uuid4().hex[:8]}",
                    field_name="Quantity",
                    invoice_value=f"{inv_qty:g} PCS" if inv_qty is not None else None,
                    packing_list_value=f"{pl_qty:g} PCS" if pl_qty is not None else None,
                    bill_of_lading_value=f"{bl_qty:g} PCS" if bl_qty is not None else None,
                    explanation=f"Product unit count mismatch of {diff:g} units across documents. May indicate partial shipment or typographical error.",
                    severity=DiscrepancySeverity.HIGH,
                    source_documents=["Commercial Invoice", "Packing List", "Bill of Lading"],
                    source_pages=[1, 1, 1],
                    suggested_action="Confirm actual carton and unit counts prior to declaration submission."
                ))

    @staticmethod
    def _audit_description(inv, pl, bl, items: List[DiscrepancyItem]):
        inv_desc = inv.line_items[0].description if (inv and inv.line_items and inv.line_items[0].description) else None
        pl_desc = pl.packages[0].item_description if (pl and pl.packages and pl.packages[0].item_description) else None
        bl_desc = bl.goods_description if bl else None

        descs = [d for d in [inv_desc, pl_desc, bl_desc] if d]
        if len(descs) >= 2:
            # Check semantic / token set similarity
            sims = []
            for i in range(len(descs)):
                for j in range(i + 1, len(descs)):
                    sims.append(fuzz.token_set_ratio(descs[i].lower(), descs[j].lower()))

            min_sim = min(sims) if sims else 100
            # If descriptions are completely disparate (< 60% token similarity)
            if min_sim < 60:
                items.append(DiscrepancyItem(
                    id=f"disc_{uuid.uuid4().hex[:8]}",
                    field_name="Product Description",
                    invoice_value=inv_desc,
                    packing_list_value=pl_desc,
                    bill_of_lading_value=bl_desc,
                    explanation=(
                        f"Inconsistent commercial goods descriptions across documents (similarity score: {min_sim}%). "
                        f"Customs tariff classification requires unambiguous identity alignment."
                    ),
                    severity=DiscrepancySeverity.MEDIUM,
                    source_documents=["Commercial Invoice", "Packing List", "Bill of Lading"],
                    source_pages=[1, 1, 1],
                    suggested_action="Harmonize product description to match the technical tariff catalog."
                ))

    @staticmethod
    def _audit_party(inv_party, pl_party, bl_party, field_name: str, items: List[DiscrepancyItem]):
        inv_name = inv_party.name if inv_party else None
        pl_name = pl_party.name if pl_party else None
        bl_name = bl_party.name if bl_party else None

        names = [n for n in [inv_name, pl_name, bl_name] if n]
        if len(names) >= 2:
            sims = []
            for i in range(len(names)):
                for j in range(i + 1, len(names)):
                    sims.append(fuzz.token_sort_ratio(names[i].lower(), names[j].lower()))

            min_sim = min(sims) if sims else 100
            if min_sim < 75:
                # Genuine party mismatch
                severity = DiscrepancySeverity.HIGH if field_name == "Consignee" else DiscrepancySeverity.MEDIUM
                items.append(DiscrepancyItem(
                    id=f"disc_{uuid.uuid4().hex[:8]}",
                    field_name=f"{field_name} Name",
                    invoice_value=inv_name,
                    packing_list_value=pl_name,
                    bill_of_lading_value=bl_name,
                    explanation=f"{field_name} name differs substantially across shipping documents (similarity: {min_sim}%).",
                    severity=severity,
                    source_documents=["Commercial Invoice", "Packing List", "Bill of Lading"],
                    source_pages=[1, 1, 1],
                    suggested_action=f"Verify official corporate legal entity for {field_name}."
                ))

    @staticmethod
    def _audit_simple_string(inv_val, pl_val, bl_val, field_name: str, severity: DiscrepancySeverity, items: List[DiscrepancyItem]):
        vals = [v.strip().upper() for v in [inv_val, pl_val, bl_val] if v and v.strip()]
        if len(vals) >= 2:
            unique_vals = set(vals)
            if len(unique_vals) > 1:
                items.append(DiscrepancyItem(
                    id=f"disc_{uuid.uuid4().hex[:8]}",
                    field_name=field_name,
                    invoice_value=inv_val,
                    packing_list_value=pl_val,
                    bill_of_lading_value=bl_val,
                    explanation=f"Inconsistent {field_name} values: {', '.join(unique_vals)}.",
                    severity=severity,
                    source_documents=["Commercial Invoice", "Packing List", "Bill of Lading"],
                    source_pages=[1, 1, 1],
                    suggested_action=f"Standardize {field_name} in export documentation."
                ))
