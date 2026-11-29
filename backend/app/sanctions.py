import json
import logging
from pathlib import Path
from typing import List, Dict, Any, Optional
from rapidfuzz import fuzz
from backend.app.config import settings
from backend.app.schema import (
    SanctionsHit,
    SanctionsScreeningResult,
    PartyInfo
)

logger = logging.getLogger(__name__)

class SanctionsChecker:
    """
    Sanctions and Entity Screening Module.
    Performs fuzzy identity matching against synthetic test sanctions lists and country embargoes.
    
    COMPLIANCE NOTICE:
    Demonstration and hackathon test data only.
    A similarity score indicates a risk flag requiring manual compliance review,
    not conclusive legal proof of designation.
    """

    def __init__(self, data_path: Optional[Path] = None):
        self.data_path = data_path or (settings.DATA_DIR / "sanctions_demo.json")
        self.data = self._load_data()
        self.entities = self.data.get("sanctioned_entities", [])
        self.embargoed_countries = self.data.get("embargoed_countries", [])

    def _load_data(self) -> Dict[str, Any]:
        if self.data_path.exists():
            try:
                with open(self.data_path, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception as e:
                logger.error(f"Error loading sanctions demo data: {e}")
        return {}

    def screen_parties(
        self,
        shipment_id: str,
        shipper: Optional[PartyInfo],
        consignee: Optional[PartyInfo]
    ) -> SanctionsScreeningResult:
        shipper_name = shipper.name if shipper and shipper.name else None
        consignee_name = consignee.name if consignee and consignee.name else None

        shipper_hits: List[SanctionsHit] = []
        consignee_hits: List[SanctionsHit] = []
        embargo_warnings: List[str] = []

        # 1. Screen Shipper
        if shipper_name:
            shipper_hits = self._screen_entity_name(shipper_name, "Shipper")
            if shipper.country:
                self._check_country_embargo(shipper.country, "Shipper", embargo_warnings)

        # 2. Screen Consignee
        if consignee_name:
            consignee_hits = self._screen_entity_name(consignee_name, "Consignee")
            if consignee.country:
                self._check_country_embargo(consignee.country, "Consignee", embargo_warnings)

        total_hits = len(shipper_hits) + len(consignee_hits) + len(embargo_warnings)
        is_cleared = (total_hits == 0)

        return SanctionsScreeningResult(
            shipment_id=shipment_id,
            is_cleared=is_cleared,
            total_hits=total_hits,
            shipper_screened=shipper_name,
            shipper_hits=shipper_hits,
            consignee_screened=consignee_name,
            consignee_hits=consignee_hits,
            embargo_warnings=embargo_warnings
        )

    def _screen_entity_name(self, name: str, role: str) -> List[SanctionsHit]:
        hits: List[SanctionsHit] = []
        clean_name = name.strip().lower()

        for entity in self.entities:
            target_name = entity["name"].lower()
            
            # Check primary name
            score_token = fuzz.token_sort_ratio(clean_name, target_name)
            score_partial = fuzz.partial_ratio(clean_name, target_name)
            max_score = max(score_token, score_partial)

            # Check aliases
            for alias in entity.get("aliases", []):
                alias_score = max(
                    fuzz.token_sort_ratio(clean_name, alias.lower()),
                    fuzz.partial_ratio(clean_name, alias.lower())
                )
                if alias_score > max_score:
                    max_score = alias_score

            # Potential match threshold: >= 82%
            if max_score >= 82:
                hits.append(SanctionsHit(
                    entity_name_screened=name,
                    role=role,
                    matched_entity=f"{entity['name']} ({entity['id']})",
                    similarity_score=round(float(max_score), 1),
                    program=entity.get("program", "TEST-SANCTIONS"),
                    reference_source="Synthetic OFAC / UN Test Database (DEMO)",
                    reason=entity.get("reason", "Simulated designated entity match."),
                    is_potential_match=True,
                    requires_human_review=True
                ))

        return hits

    def _check_country_embargo(self, country: str, role: str, warnings: List[str]):
        country_code = country.strip().upper()
        for emb in self.embargoed_countries:
            if country_code == emb["code"].upper() or country_code == emb["name"].upper():
                warnings.append(
                    f"{role} country '{country}' matches restricted jurisdiction '{emb['name']}' ({emb['program']}). "
                    f"Comprehensive sanctions policy review required."
                )

# Singleton
sanctions_checker = SanctionsChecker()
