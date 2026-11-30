const HS_REFERENCE_CATALOG = [
  {
    code: '8537.10',
    keywords: ['control unit', 'ecu', 'switchboard', 'panel', 'plc', 'controller'],
    title: 'Boards, panels, consoles and bases for electric control, voltage <= 1,000 V',
    reference: 'WCO HS Section XVI / Chapter 85 Note 2',
  },
  {
    code: '8501.52',
    keywords: ['servo', 'motor', 'actuator', 'ac motor', 'brushless'],
    title: 'Multi-phase AC electric motors, output > 750 W and <= 75 kW',
    reference: 'WCO HS Chapter 85 Heading 8501',
  },
  {
    code: '8544.30',
    keywords: ['wiring harness', 'cable', 'wire set', 'ignition wiring'],
    title: 'Ignition wiring sets and other wiring sets used in vehicles, aircraft or ships',
    reference: 'WCO HS Heading 8544.30',
  },
  {
    code: '8481.20',
    keywords: ['valve', 'manifold', 'hydraulic', 'pneumatic'],
    title: 'Valves for oleohydraulic or pneumatic transmissions',
    reference: 'WCO HS Chapter 84 Heading 8481',
  },
  {
    code: '9031.80',
    keywords: ['sensor', 'calibration', 'laser', 'measuring', 'optical'],
    title: 'Measuring or checking instruments, appliances and machines not elsewhere specified',
    reference: 'WCO HS Chapter 90 Heading 9031',
  },
];

const SYNTHETIC_WATCHLIST = [
  { id: 'SW-419', name: 'Shenzhen Precision Components Trading Co.', list: 'Synthetic Reference Watchlist' },
  { id: 'SW-502', name: 'Meridian Freight & Arms Export Corp.', list: 'Synthetic Reference Watchlist' },
  { id: 'SW-711', name: 'Nordic Dual-Use Logistics Ltd.', list: 'Synthetic Reference Watchlist' },
];

/**
 * Deterministic Python-style numerical and field comparison across Invoice, Packing List, and Bill of Lading.
 */
export function compareShipmentDocuments(documents = {}) {
  const inv = documents.invoice?.extracted || null;
  const pl = documents.packingList?.extracted || null;
  const bl = documents.billOfLading?.extracted || null;

  const discrepancies = [];

  if (!inv || !pl || !bl) {
    const missing = [
      !inv ? 'Commercial Invoice' : null,
      !pl ? 'Packing List' : null,
      !bl ? 'Bill of Lading' : null,
    ].filter(Boolean);

    discrepancies.push({
      id: `disc_missing_${Date.now().toString(36)}`,
      field: 'Required Documents',
      invoiceValue: inv ? documents.invoice.docNumber || 'Present' : 'Missing',
      packingListValue: pl ? documents.packingList.docNumber || 'Present' : 'Missing',
      billOfLadingValue: bl ? documents.billOfLading.docNumber || 'Present' : 'Missing',
      variance: `${missing.length} missing`,
      severity: 'Medium',
      sourceDoc: 'Document Completeness Check',
      explanation: `Missing supporting documents: ${missing.join(', ')}. Complete tri-document verification requires all three documents.`,
      suggestedAction: `Upload missing ${missing.join(' and ')} file(s).`,
      resolved: false,
    });
  }

  // 1. Gross Weight comparison (exact deterministic math)
  const wInv = Number(inv?.grossWeightKg);
  const wPl = Number(pl?.grossWeightKg);
  const wBl = Number(bl?.grossWeightKg);
  const weights = [wInv, wPl, wBl].filter((v) => Number.isFinite(v) && v > 0);

  if (weights.length >= 2) {
    const minW = Math.min(...weights);
    const maxW = Math.max(...weights);
    const diff = Number((maxW - minW).toFixed(2));
    if (diff > Math.max(2, maxW * 0.005)) {
      let sourceDoc = 'Cross-Document Weight Matrix';
      if (Number.isFinite(wPl) && Number.isFinite(wInv) && Number.isFinite(wBl) && wInv === wBl && wPl !== wInv) {
        sourceDoc = 'Packing List (Page 1) vs Commercial Invoice / B/L';
      }
      discrepancies.push({
        id: `disc_weight_${Date.now().toString(36)}`,
        field: 'Gross Weight',
        invoiceValue: Number.isFinite(wInv) ? `${wInv.toLocaleString()} kg` : 'N/A',
        packingListValue: Number.isFinite(wPl) ? `${wPl.toLocaleString()} kg` : 'N/A',
        billOfLadingValue: Number.isFinite(wBl) ? `${wBl.toLocaleString()} kg` : 'N/A',
        variance: `${diff.toLocaleString()} kg`,
        severity: 'High',
        sourceDoc,
        explanation: `Gross weight differs by ${diff.toLocaleString()} kg across shipping documents (${minW.toLocaleString()} kg vs ${maxW.toLocaleString()} kg).`,
        suggestedAction: 'Confirm tare weight / pallet mass with shipper and issue amended shipping document.',
        resolved: false,
      });
    }
  }

  // 2. Quantity comparison
  const qInv = Number(inv?.quantity);
  const qPl = Number(pl?.quantity);
  const qBl = Number(bl?.quantity);
  const qtys = [qInv, qPl, qBl].filter((v) => Number.isFinite(v) && v > 0);
  if (qtys.length >= 2 && new Set(qtys).size > 1) {
    discrepancies.push({
      id: `disc_qty_${Date.now().toString(36)}`,
      field: 'Quantity',
      invoiceValue: Number.isFinite(qInv) ? `${qInv} PCS` : 'N/A',
      packingListValue: Number.isFinite(qPl) ? `${qPl} PCS` : 'N/A',
      billOfLadingValue: Number.isFinite(qBl) ? `${qBl} PCS` : 'N/A',
      variance: `${Math.max(...qtys) - Math.min(...qtys)} PCS`,
      severity: 'High',
      sourceDoc: 'Unit Count Reconciliation',
      explanation: 'Declared unit quantities do not match across all shipping documents.',
      suggestedAction: 'Reconcile carton count and unit tally prior to compliance approval.',
      resolved: false,
    });
  }

  // 3. Party checks (Shipper / Consignee)
  if (inv?.shipper && pl?.shipper && inv.shipper.trim().toLowerCase() !== pl.shipper.trim().toLowerCase()) {
    discrepancies.push({
      id: `disc_shipper_${Date.now().toString(36)}`,
      field: 'Shipper',
      invoiceValue: inv.shipper,
      packingListValue: pl.shipper,
      billOfLadingValue: bl?.shipper || 'N/A',
      variance: 'Party Name Variance',
      severity: 'Medium',
      sourceDoc: 'Commercial Invoice vs Packing List',
      explanation: 'Shipper entity name varies between Commercial Invoice and Packing List.',
      suggestedAction: 'Verify legal entity name consistency.',
      resolved: false,
    });
  }

  // 4. Country of Origin
  const origins = [inv?.countryOfOrigin, pl?.countryOfOrigin, bl?.countryOfOrigin]
    .filter(Boolean)
    .map((v) => v.trim().toLowerCase());
  if (origins.length >= 2 && new Set(origins).size > 1) {
    discrepancies.push({
      id: `disc_origin_${Date.now().toString(36)}`,
      field: 'Country of Origin',
      invoiceValue: inv?.countryOfOrigin || 'N/A',
      packingListValue: pl?.countryOfOrigin || 'N/A',
      billOfLadingValue: bl?.countryOfOrigin || 'N/A',
      variance: 'Jurisdiction Mismatch',
      severity: 'High',
      sourceDoc: 'Origin Verification',
      explanation: 'Declared Country of Origin conflicts across documents.',
      suggestedAction: 'Obtain Certificate of Origin confirmation.',
      resolved: false,
    });
  }

  return discrepancies;
}

export function suggestHsClassification(productDescription = '') {
  const desc = productDescription.trim();
  if (!desc || desc.length < 5) {
    return {
      productDescription: desc || 'Insufficient description',
      suggestedCode: null,
      confidenceLabel: 'Insufficient input — manual review required',
      confidenceScore: 0,
      reasoning:
        'Product description is too vague to recommend a reliable HS subheading. Provide material composition, electrical rating, or primary function.',
      disclaimer: 'Advisory suggestion only. Never rely on vague descriptions for tariff classification.',
      candidates: [],
      approvedCode: null,
      reviewStatus: 'Needs Clarification',
    };
  }

  const lower = desc.toLowerCase();
  const scored = HS_REFERENCE_CATALOG.map((entry) => {
    const hits = entry.keywords.filter((kw) => lower.includes(kw)).length;
    return {
      code: entry.code,
      title: entry.title,
      reference: entry.reference,
      score: hits > 0 ? Math.min(0.94, 0.72 + hits * 0.09) : 0.45,
      hits,
    };
  }).sort((a, b) => b.score - a.score);

  const top = scored[0];
  const supported = top.hits > 0;

  return {
    productDescription: desc,
    suggestedCode: supported ? top.code : null,
    confidenceLabel: supported
      ? `${Math.round(top.score * 100)}% advisory match`
      : 'Low confidence — manual classification required',
    confidenceScore: supported ? top.score : 0.35,
    reasoning: supported
      ? `Matched commodity terminology against ${top.reference}: ${top.title}.`
      : 'No strong keyword match in curated demo tariff catalog. Route to customs specialist.',
    disclaimer:
      'Advisory AI suggestion only — not a legally confirmed tariff determination. Human verification required.',
    candidates: scored.slice(0, 3),
    approvedCode: null,
    reviewStatus: 'Pending Review',
  };
}

export function screenEntitiesAgainstDemoWatchlist({ shipper, consignee }) {
  const partiesToScreen = [
    { role: 'Shipper', name: shipper },
    { role: 'Consignee', name: consignee },
  ].filter((p) => p.name);

  const corporateSuffixes = new Set(['ltd', 'inc', 'llc', 'corp', 'co', 'gmbh', 'trading']);
  const normalizeTokens = (str) =>
    str
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 2 && !corporateSuffixes.has(t));

  const results = partiesToScreen.map((party) => {
    const tokens = normalizeTokens(party.name);
    let bestMatch = null;
    let bestScore = 0;

    for (const entry of SYNTHETIC_WATCHLIST) {
      const entryLower = entry.name.toLowerCase();
      if (entryLower === party.name.trim().toLowerCase()) {
        bestMatch = entry;
        bestScore = 100;
        break;
      }
      const overlap = tokens.filter((t) => entryLower.includes(t)).length;
      if (overlap > 0 && tokens.length > 0) {
        const score = Math.min(88, Math.round((overlap / tokens.length) * 88));
        if (score > bestScore) {
          bestScore = score;
          bestMatch = entry;
        }
      }
    }

    if (bestScore >= 95 && bestMatch) {
      return {
        role: party.role,
        name: party.name,
        matchStatus: 'Confirmed Demo Reference Match',
        similarityScore: bestScore,
        matchedList: bestMatch.list,
        matchedName: bestMatch.name,
        riskLevel: 'High',
        notes: 'Exact match against synthetic demo reference dataset. Hold for compliance officer review.',
        decision: 'Hold for Review',
      };
    }

    if (bestScore >= 55 && bestMatch) {
      return {
        role: party.role,
        name: party.name,
        matchStatus: 'Possible Name Overlap (Review Required)',
        similarityScore: bestScore,
        matchedList: bestMatch.list,
        matchedName: bestMatch.name,
        riskLevel: 'Medium',
        notes: 'Partial token similarity. Not a confirmed violation — verify legal entity registration.',
        decision: 'Pending Manual Verification',
      };
    }

    return {
      role: party.role,
      name: party.name,
      matchStatus: 'No Match Found',
      similarityScore: 0,
      matchedList: 'Configured Demo Reference Dataset',
      matchedName: '—',
      riskLevel: 'Low',
      notes: 'No matches detected against demo reference data.',
      decision: 'Cleared',
    };
  });

  const hasHigh = results.some((r) => r.riskLevel === 'High');
  const hasMedium = results.some((r) => r.riskLevel === 'Medium');

  return {
    status: hasHigh ? 'HOLD_REVIEW' : hasMedium ? 'POSSIBLE_MATCH_REVIEW' : 'CLEARED',
    lastScreenedAt: new Date().toISOString(),
    parties: results,
  };
}

export function buildDemoDeclarationXml(shipment, approvedHsCode, grossWeightKg) {
  const hs = approvedHsCode || shipment.hsClassification?.approvedCode || shipment.hsClassification?.suggestedCode || 'PENDING';
  const weight = grossWeightKg || shipment.documents?.invoice?.extracted?.grossWeightKg || 0;
  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- DEMO OUTPUT ONLY — PROTOTYPE DECLARATION ARTIFACT (NOT SUBMITTED TO CUSTOMS AUTHORITIES) -->
<TradeGuardDeclarationDemo schemaVersion="WCO-DM-3.0-DEMO">
  <Header>
    <ShipmentReference>${shipment.id}</ShipmentReference>
    <GeneratedAt>${new Date().toISOString()}</GeneratedAt>
    <EnvironmentNotice>PROTOTYPE_DEMO_ARTIFACT</EnvironmentNotice>
  </Header>
  <Parties>
    <Exporter>${escapeXml(shipment.shipper)}</Exporter>
    <Importer>${escapeXml(shipment.consignee)}</Importer>
  </Parties>
  <GoodsItem>
    <Description>${escapeXml(shipment.productDescription)}</Description>
    <AdvisoryVerifiedHSCode>${escapeXml(hs)}</AdvisoryVerifiedHSCode>
    <Quantity unit="${escapeXml(shipment.unit || 'PCS')}">${shipment.quantity}</Quantity>
    <DeclaredGrossWeight unit="KGM">${weight}</DeclaredGrossWeight>
    <InvoiceValue currency="${escapeXml(shipment.currency || 'USD')}">${shipment.totalValue}</InvoiceValue>
    <Incoterm>${escapeXml(shipment.incoterm)}</Incoterm>
  </GoodsItem>
</TradeGuardDeclarationDemo>`;
}

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Simulated AI document extraction with deterministic validation for uploaded PDFs.
 */
export function extractMockDocumentPayload({ fileName, docType, shipment }) {
  if (!fileName || !fileName.toLowerCase().endsWith('.pdf')) {
    throw new Error('Invalid file type. Only PDF shipping documents (.pdf) are supported.');
  }

  const baseWeight = shipment?.documents?.invoice?.extracted?.grossWeightKg || 1240;
  const isPackingMismatchDemo = docType === 'packingList' && fileName.toLowerCase().includes('mismatch');

  return {
    fileName,
    docNumber: `${docType === 'invoice' ? 'INV' : docType === 'packingList' ? 'PL' : 'BL'}-${Math.floor(1000 + Math.random() * 9000)}`,
    uploadedAt: new Date().toISOString(),
    pageCount: 1,
    extracted: {
      shipper: shipment?.shipper || 'Export Supplier Ltd.',
      consignee: shipment?.consignee || 'Import Buyer Inc.',
      productDescription: shipment?.productDescription || 'Commercial Goods',
      quantity: shipment?.quantity || 100,
      netWeightKg: Math.round(baseWeight * 0.88),
      grossWeightKg: isPackingMismatchDemo ? baseWeight + 180 : baseWeight,
      unitPrice: shipment?.totalValue && shipment?.quantity ? Number((shipment.totalValue / shipment.quantity).toFixed(2)) : 100,
      totalValue: shipment?.totalValue || 10000,
      currency: shipment?.currency || 'USD',
      countryOfOrigin: shipment?.origin?.split(',').pop()?.trim() || 'China',
      incoterm: shipment?.incoterm || 'FOB',
      hsPrinted: shipment?.hsClassification?.suggestedCode || null,
    },
  };
}
