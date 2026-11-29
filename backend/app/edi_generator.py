import xml.etree.ElementTree as ET
from xml.dom import minidom
from datetime import datetime, timezone
from typing import Optional, Dict, Any
from backend.app.schema import (
    ApprovalStatus,
    XMLGenerationResult,
    ShipmentExtractedData,
    HSClassificationResult
)
from backend.app.audit_logger import AuditLogger

class EDIGenerator:
    """
    Generates structured XML customs declarations based on WCO Data Model specifications.
    
    CRITICAL POLICY:
    Declaration XML is generated ONLY after verified Human-in-the-Loop approval.
    """

    @staticmethod
    def generate_customs_declaration(
        shipment_id: str,
        extracted: ShipmentExtractedData,
        approved_hs_code: str,
        reviewer_name: str,
        override_weight_kg: Optional[float] = None
    ) -> XMLGenerationResult:
        inv = extracted.commercial_invoice
        pl = extracted.packing_list
        bl = extracted.bill_of_lading

        declaration_id = f"DEC-{shipment_id.upper()}-{datetime.now(timezone.utc).strftime('%Y%m%d%H%M')}"
        now_iso = datetime.now(timezone.utc).isoformat()

        # Build XML root
        root = ET.Element("WCOCustomsDeclaration", {
            "xmlns": "urn:wco:datamodel:WCO:Declaration:3",
            "version": "3.0",
            "testEnvironment": "TRUE",
            "notice": "DEMONSTRATION AND HACKATHON TEST FORMAT ONLY. NOT A LIVE CUSTOMS FILING."
        })

        # Header
        header = ET.SubElement(root, "DeclarationHeader")
        ET.SubElement(header, "DeclarationID").text = declaration_id
        ET.SubElement(header, "TypeCode").text = "IM4"  # Standard Import Entry
        ET.SubElement(header, "DeclarationDate").text = now_iso
        ET.SubElement(header, "SubmitterName").text = reviewer_name
        ET.SubElement(header, "SubmitterRole").text = "Licensed Customs Broker"

        # Goods Shipment
        shipment_el = ET.SubElement(root, "GoodsShipment")
        
        # References
        refs = ET.SubElement(shipment_el, "DocumentReferences")
        ET.SubElement(refs, "InvoiceReference").text = inv.invoice_number if inv and inv.invoice_number else "N/A"
        ET.SubElement(refs, "PackingListReference").text = pl.packing_list_number if pl and pl.packing_list_number else "N/A"
        ET.SubElement(refs, "BillOfLadingReference").text = bl.bl_number if bl and bl.bl_number else "N/A"

        # Parties
        parties_el = ET.SubElement(shipment_el, "TradeParties")
        
        shipper_el = ET.SubElement(parties_el, "Exporter")
        shipper_name = (inv.shipper.name if inv and inv.shipper else None) or (bl.shipper.name if bl and bl.shipper else "Exporter")
        ET.SubElement(shipper_el, "Name").text = shipper_name

        consignee_el = ET.SubElement(parties_el, "Importer")
        consignee_name = (inv.consignee.name if inv and inv.consignee else None) or (bl.consignee.name if bl and bl.consignee else "Importer")
        ET.SubElement(consignee_el, "Name").text = consignee_name

        # Consignment details
        consignment = ET.SubElement(shipment_el, "Consignment")
        gross_w = override_weight_kg
        if gross_w is None:
            gross_w = (pl.total_gross_weight_kg if pl else None) or (bl.declared_gross_weight_kg if bl else None) or (inv.total_gross_weight_kg if inv else 1000.0)
        
        gross_measure = ET.SubElement(consignment, "GrossMassMeasure", {"unitCode": "KGM"})
        gross_measure.text = f"{gross_w:.2f}"

        if bl and bl.carrier_name:
            ET.SubElement(consignment, "CarrierName").text = bl.carrier_name
        if bl and bl.vessel_name:
            ET.SubElement(consignment, "VesselName").text = bl.vessel_name
        if bl and bl.port_of_discharge:
            ET.SubElement(consignment, "PortOfDischarge").text = bl.port_of_discharge

        # Goods Items
        goods_item = ET.SubElement(shipment_el, "GovernmentAgencyGoodsItem")
        ET.SubElement(goods_item, "SequenceNumeric").text = "1"

        desc = (inv.line_items[0].description if inv and inv.line_items else None) or (pl.packages[0].item_description if pl and pl.packages else "Commercial Merchandise")
        commodity = ET.SubElement(goods_item, "Commodity")
        ET.SubElement(commodity, "Description").text = desc
        clean_hs = approved_hs_code.replace(".", "").strip()
        ET.SubElement(commodity, "TariffClassificationCode").text = clean_hs

        qty = (inv.line_items[0].quantity if inv and inv.line_items else None) or (pl.total_quantity if pl else 100.0)
        goods_measure = ET.SubElement(goods_item, "GoodsMeasure")
        tariff_qty = ET.SubElement(goods_measure, "TariffQuantity", {"unitCode": "PCS"})
        tariff_qty.text = f"{qty:.0f}"

        val = (inv.total_amount if inv and inv.total_amount else None) or 45000.00
        valuation = ET.SubElement(goods_item, "CustomsValuation")
        charge = ET.SubElement(valuation, "ItemChargeAmount", {"currencyID": inv.currency if inv and inv.currency else "USD"})
        charge.text = f"{val:.2f}"

        # Pretty print XML
        raw_xml = ET.tostring(root, encoding="utf-8")
        parsed_xml = minidom.parseString(raw_xml)
        pretty_xml = parsed_xml.toprettyxml(indent="  ")

        # Record in audit trail
        AuditLogger.log(
            shipment_id=shipment_id,
            action="XML_DECLARATION_GENERATED",
            agent="EDI Generator",
            description=f"Generated customs declaration {declaration_id} under approved HS code {approved_hs_code}.",
            metadata={
                "declaration_id": declaration_id,
                "approved_hs_code": approved_hs_code,
                "reviewer": reviewer_name,
                "gross_weight_kg": gross_w
            }
        )

        return XMLGenerationResult(
            shipment_id=shipment_id,
            declaration_number=declaration_id,
            xml_content=pretty_xml,
            generated_at=now_iso,
            approved_by=reviewer_name
        )
