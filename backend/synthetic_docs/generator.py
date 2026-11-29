import os
from pathlib import Path
from typing import Dict, Any
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from backend.app.config import settings

def create_pdf(filename: Path, title: str, subtitle: str, table_data: list, notices: list = None):
    filename.parent.mkdir(parents=True, exist_ok=True)
    doc = SimpleDocTemplate(str(filename), pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=22,
        textColor=colors.HexColor('#0F172A')
    )
    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#64748B')
    )
    notice_style = ParagraphStyle(
        'DocNotice',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor('#DC2626')
    )
    cell_style = ParagraphStyle(
        'Cell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor('#1E293B')
    )
    cell_header = ParagraphStyle(
        'CellHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=colors.white
    )

    elements = []

    # Title & Subtitle
    elements.append(Paragraph(title, title_style))
    elements.append(Paragraph(subtitle, subtitle_style))
    elements.append(Spacer(1, 10))

    # Demo Notice Banner
    elements.append(Paragraph("[SYNTHETIC DEMONSTRATION DOCUMENT - FOR HACKATHON TESTING ONLY]", notice_style))
    elements.append(Spacer(1, 15))

    # Format Table Data into Paragraphs
    formatted_data = []
    for r_idx, row in enumerate(table_data):
        formatted_row = []
        for cell in row:
            if r_idx == 0:
                formatted_row.append(Paragraph(str(cell), cell_header))
            else:
                formatted_row.append(Paragraph(str(cell), cell_style))
        formatted_data.append(formatted_row)

    col_widths = [160, 380] if len(table_data[0]) == 2 else [110, 110, 160, 160]
    t = Table(formatted_data, colWidths=col_widths)
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1E293B')),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#CBD5E1')),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F8FAFC')])
    ]))
    elements.append(t)

    if notices:
        elements.append(Spacer(1, 15))
        for note in notices:
            elements.append(Paragraph(note, subtitle_style))

    doc.build(elements)
    return filename

def generate_demo_shipments() -> Dict[str, Any]:
    base_dir = settings.BASE_DIR / "synthetic_docs"
    base_dir.mkdir(parents=True, exist_ok=True)

    # ==========================================
    # SHIPMENT 001: DISCREPANCY CASE
    # ==========================================
    # Invoice: 1,240 kg
    # Packing List: 1,420 kg (Planted mismatch)
    # Bill of Lading: 1,240 kg
    demo_a_dir = base_dir / "shipment_001_discrepancy"
    demo_a_dir.mkdir(parents=True, exist_ok=True)

    inv_a_path = create_pdf(
        demo_a_dir / "commercial_invoice.pdf",
        title="COMMERCIAL INVOICE",
        subtitle="Shenzhen Precision Electronics Ltd | Invoice No: INV-2026-9812",
        table_data=[
            ["Field Name", "Document Content / Value"],
            ["Invoice Number", "INV-2026-9812"],
            ["Date", "2026-11-15"],
            ["Shipper / Exporter", "Shenzhen Precision Electronics Ltd, High-Tech Industrial Park, Shenzhen, China"],
            ["Consignee / Importer", "Apex Global Automotive Systems Inc, 1200 Innovation Way, Detroit, MI 48201, USA"],
            ["Country of Origin", "China"],
            ["Country of Destination", "United States"],
            ["Terms of Delivery (Incoterm)", "FOB"],
            ["Currency", "USD"],
            ["Item Description", "Electronic control unit for electric power steering"],
            ["HS Code (Declared)", "8537.10.90"],
            ["Quantity", "100 PCS"],
            ["Unit Price", "$450.00"],
            ["Total Amount", "$45,000.00"],
            ["Net Weight", "1,150 kg"],
            ["Gross Weight", "1,240 kg"]  # DISCREPANCY PLANTED
        ],
        notices=[
            "Payment Terms: Net 30 days via Wire Transfer.",
            "Authorized Signature: Zhang Wei, Export Director"
        ]
    )

    pl_a_path = create_pdf(
        demo_a_dir / "packing_list.pdf",
        title="PACKING LIST",
        subtitle="Shenzhen Precision Electronics Ltd | PL No: PL-2026-9812",
        table_data=[
            ["Field Name", "Document Content / Value"],
            ["Packing List Number", "PL-2026-9812"],
            ["Invoice Reference", "INV-2026-9812"],
            ["Shipper / Exporter", "Shenzhen Precision Electronics Ltd, Shenzhen, China"],
            ["Consignee / Importer", "Apex Global Automotive Systems Inc, Detroit, MI, USA"],
            ["Country of Origin", "China"],
            ["Country of Destination", "United States"],
            ["Terms of Delivery (Incoterm)", "FOB"],
            ["Total Packages", "10 Wooden Crates"],
            ["Item Description", "Electronic control unit"],
            ["Total Quantity", "100 PCS"],
            ["Dimensions", "10 Crates @ 120x80x100 cm (Total 9.6 CBM)"],
            ["Total Net Weight", "1,150 kg"],
            ["Total Gross Weight", "1,420 kg"]  # 180 KG DIFFERENCE PLANTED HERE!
        ],
        notices=[
            "Certified exact package tally and weight verification by Warehouse Supervisor Liu.",
            "Handled under moisture-protected packaging standard."
        ]
    )

    bl_a_path = create_pdf(
        demo_a_dir / "bill_of_lading.pdf",
        title="OCEAN BILL OF LADING",
        subtitle="Ocean Express Lines | B/L No: MAEU982341209",
        table_data=[
            ["Field Name", "Document Content / Value"],
            ["B/L Number", "MAEU982341209"],
            ["Carrier", "Ocean Express Lines"],
            ["Shipper", "Shenzhen Precision Electronics Ltd, Shenzhen, China"],
            ["Consignee", "Apex Global Automotive Systems Inc, Detroit, MI, USA"],
            ["Vessel / Voyage", "PACIFIC VOYAGER / 2026E"],
            ["Port of Loading", "Yantian, Shenzhen, China"],
            ["Port of Discharge", "Los Angeles, CA, USA"],
            ["Country of Origin", "China"],
            ["Country of Destination", "United States"],
            ["Container Number", "MSKU7612349"],
            ["Goods Description", "Electronic control unit, 10 crates"],
            ["Declared Quantity", "100 PCS"],
            ["Declared Gross Weight", "1,240 kg"],  # Matches Invoice (1240 kg), conflicts with PL (1420 kg)
            ["Freight Terms", "FREIGHT PREPAID"]
        ],
        notices=[
            "Clean on Board. Shipper's load, stow and count.",
            "Issued by Master / Ocean Agent."
        ]
    )

    # ==========================================
    # SHIPMENT 002: CLEAN CASE
    # ==========================================
    # All documents 100% consistent (Gross weight: 1,420 kg across all 3)
    demo_b_dir = base_dir / "shipment_002_clean"
    demo_b_dir.mkdir(parents=True, exist_ok=True)

    inv_b_path = create_pdf(
        demo_b_dir / "commercial_invoice.pdf",
        title="COMMERCIAL INVOICE",
        subtitle="Bavaria Precision Instruments GmbH | Invoice No: INV-2026-4401",
        table_data=[
            ["Field Name", "Document Content / Value"],
            ["Invoice Number", "INV-2026-4401"],
            ["Date", "2026-11-20"],
            ["Shipper / Exporter", "Bavaria Precision Instruments GmbH, Munich, Germany"],
            ["Consignee / Importer", "Apex Global Automotive Systems Inc, Detroit, MI, USA"],
            ["Country of Origin", "Germany"],
            ["Country of Destination", "United States"],
            ["Terms of Delivery (Incoterm)", "FOB"],
            ["Currency", "USD"],
            ["Item Description", "Electronic control unit for electric power steering"],
            ["HS Code (Declared)", "8537.10.90"],
            ["Quantity", "100 PCS"],
            ["Unit Price", "$450.00"],
            ["Total Amount", "$45,000.00"],
            ["Net Weight", "1,150 kg"],
            ["Gross Weight", "1,420 kg"]  # Clean, 1420 kg
        ]
    )

    pl_b_path = create_pdf(
        demo_b_dir / "packing_list.pdf",
        title="PACKING LIST",
        subtitle="Bavaria Precision Instruments GmbH | PL No: PL-2026-4401",
        table_data=[
            ["Field Name", "Document Content / Value"],
            ["Packing List Number", "PL-2026-4401"],
            ["Invoice Reference", "INV-2026-4401"],
            ["Shipper / Exporter", "Bavaria Precision Instruments GmbH, Munich, Germany"],
            ["Consignee / Importer", "Apex Global Automotive Systems Inc, Detroit, MI, USA"],
            ["Country of Origin", "Germany"],
            ["Country of Destination", "United States"],
            ["Terms of Delivery (Incoterm)", "FOB"],
            ["Total Packages", "10 Wooden Crates"],
            ["Item Description", "Electronic control unit"],
            ["Total Quantity", "100 PCS"],
            ["Dimensions", "10 Crates @ 120x80x100 cm (Total 9.6 CBM)"],
            ["Total Net Weight", "1,150 kg"],
            ["Total Gross Weight", "1,420 kg"]  # Clean, 1420 kg
        ]
    )

    bl_b_path = create_pdf(
        demo_b_dir / "bill_of_lading.pdf",
        title="OCEAN BILL OF LADING",
        subtitle="Hapag-Lloyd Ocean Logistics | B/L No: HLCU881023910",
        table_data=[
            ["Field Name", "Document Content / Value"],
            ["B/L Number", "HLCU881023910"],
            ["Carrier", "Hapag-Lloyd Ocean Logistics"],
            ["Shipper", "Bavaria Precision Instruments GmbH, Munich, Germany"],
            ["Consignee", "Apex Global Automotive Systems Inc, Detroit, MI, USA"],
            ["Vessel / Voyage", "ATLANTIC TRADER / 112W"],
            ["Port of Loading", "Hamburg, Germany"],
            ["Port of Discharge", "New York, NY, USA"],
            ["Country of Origin", "Germany"],
            ["Country of Destination", "United States"],
            ["Container Number", "HLXU9920141"],
            ["Goods Description", "Electronic control unit, 10 crates"],
            ["Declared Quantity", "100 PCS"],
            ["Declared Gross Weight", "1,420 kg"],  # Clean, 1420 kg matches!
            ["Freight Terms", "FREIGHT PREPAID"]
        ]
    )

    return {
        "DEMO_A": {
            "shipment_id": "shp_demo_a_error",
            "name": "Shipment 001: Discrepancy Case (Weight Mismatch 1,240 kg vs 1,420 kg)",
            "files": {
                "invoice": str(inv_a_path),
                "packing_list": str(pl_a_path),
                "bill_of_lading": str(bl_a_path)
            }
        },
        "DEMO_B": {
            "shipment_id": "shp_demo_b_clean",
            "name": "Shipment 002: Clean Case (100% Aligned 1,420 kg)",
            "files": {
                "invoice": str(inv_b_path),
                "packing_list": str(pl_b_path),
                "bill_of_lading": str(bl_b_path)
            }
        }
    }

if __name__ == "__main__":
    res = generate_demo_shipments()
    print("Generated synthetic demo shipments successfully:")
    print(res)
