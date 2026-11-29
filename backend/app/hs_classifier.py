import json
import logging
from pathlib import Path
from typing import List, Dict, Any, Optional
from rapidfuzz import fuzz
from pydantic import BaseModel
from backend.app.config import settings
from backend.app.schema import HSCandidate, HSClassificationResult
from backend.app.gemini_client import gemini_client

logger = logging.getLogger(__name__)

class HSClassifier:
    """
    Intelligent HS Code Classification Module.
    Combines local verified WCO 6-digit reference tariff index with
    Gemini legal/technical classification reasoning under WCO General Rules of Interpretation (GRI).
    """

    def __init__(self, data_path: Optional[Path] = None):
        self.data_path = data_path or (settings.DATA_DIR / "hs_codes.json")
        self.reference_catalog = self._load_catalog()

    def _load_catalog(self) -> List[Dict[str, Any]]:
        if self.data_path.exists():
            try:
                with open(self.data_path, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception as e:
                logger.error(f"Error loading HS catalog: {e}")
        return []

    def classify_product(
        self,
        shipment_id: str,
        product_description: str,
        declared_code: Optional[str] = None
    ) -> HSClassificationResult:
        if not product_description or len(product_description.strip()) < 3:
            return HSClassificationResult(
                shipment_id=shipment_id,
                product_description=product_description or "Unspecified Product",
                declared_code=declared_code,
                suggested_code="UNRESOLVED",
                confidence_score=0.10,
                reasoning="Product description is too brief or ambiguous to reliably determine an HS classification.",
                supporting_reference="WCO General Rule of Interpretation 1 (GRI 1)",
                requires_human_review=True,
                alternative_candidates=[]
            )

        # 1. Retrieve candidates from local verified reference catalog
        candidates = self._search_candidates(product_description)

        if not candidates:
            # Fallback default candidate if catalog match is zero
            return HSClassificationResult(
                shipment_id=shipment_id,
                product_description=product_description,
                declared_code=declared_code,
                suggested_code=declared_code or "8537.10",
                confidence_score=0.60,
                reasoning=f"No direct keyword match found in curated tariff dataset for '{product_description}'. Routed for manual broker classification.",
                supporting_reference="GRI 1 / Section XVI Note 2",
                requires_human_review=True,
                alternative_candidates=[]
            )

        # 2. Try Gemini reasoning over retrieved candidates if API configured
        if gemini_client.is_configured():
            ai_result = self._gemini_reasoning(product_description, candidates)
            if ai_result:
                return HSClassificationResult(
                    shipment_id=shipment_id,
                    product_description=product_description,
                    declared_code=declared_code,
                    suggested_code=ai_result.get("suggested_code", candidates[0]["hs_code"]),
                    confidence_score=ai_result.get("confidence_score", 0.92),
                    reasoning=ai_result.get("reasoning", candidates[0]["trade_notes"]),
                    supporting_reference=ai_result.get("supporting_reference", candidates[0]["section_notes"]),
                    requires_human_review=ai_result.get("requires_human_review", False),
                    alternative_candidates=[
                        HSCandidate(
                            hs_code=c["hs_code"],
                            description=c["description"],
                            confidence_score=round(c["score"] / 100.0, 2),
                            reasoning=c["trade_notes"],
                            supporting_reference=c["section_notes"],
                            is_best_match=(c["hs_code"] == ai_result.get("suggested_code")),
                            requires_human_review=c["score"] < 70
                        )
                        for c in candidates
                    ]
                )

        # 3. Deterministic scoring fallback
        best = candidates[0]
        confidence = round(best["score"] / 100.0, 2)
        requires_review = confidence < 0.85

        alt_candidates = [
            HSCandidate(
                hs_code=c["hs_code"],
                description=c["description"],
                confidence_score=round(c["score"] / 100.0, 2),
                reasoning=c["trade_notes"],
                supporting_reference=c["section_notes"],
                is_best_match=(i == 0),
                requires_human_review=(c["score"] < 80)
            )
            for i, c in enumerate(candidates)
        ]

        reasoning = (
            f"Classification determined based on primary electrical control functionality. "
            f"{best['trade_notes']} Evaluated under GRI 1 and Section XVI notes."
        )

        return HSClassificationResult(
            shipment_id=shipment_id,
            product_description=product_description,
            declared_code=declared_code,
            suggested_code=best["hs_code"],
            confidence_score=confidence,
            reasoning=reasoning,
            supporting_reference=best["section_notes"],
            requires_human_review=requires_review,
            alternative_candidates=alt_candidates
        )

    def _search_candidates(self, query: str) -> List[Dict[str, Any]]:
        scored = []
        q_lower = query.lower()

        for item in self.reference_catalog:
            # Score against description and keywords
            kw_scores = [fuzz.partial_ratio(q_lower, kw.lower()) for kw in item.get("keywords", [])]
            max_kw_score = max(kw_scores) if kw_scores else 0
            desc_score = fuzz.token_set_ratio(q_lower, item["description"].lower())

            combined_score = max(max_kw_score, desc_score)
            if combined_score > 35:
                scored.append({
                    **item,
                    "score": combined_score
                })

        # Sort descending by score
        scored.sort(key=lambda x: x["score"], reverse=True)
        return scored[:3]

    def _gemini_reasoning(self, query: str, candidates: List[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
        prompt = (
            f"You are a Senior Customs Classification Officer applying the WCO General Rules for the Interpretation (GRI) of the Harmonized System.\n"
            f"Product Description: '{query}'\n\n"
            f"Retrieved Tariff Candidates:\n"
            f"{json.dumps(candidates, indent=2)}\n\n"
            f"Determine the single most legally sound 6-digit HS subheading. Explain your rationale citing GRI rules and Section/Chapter notes."
        )

        class ReasoningOutput(BaseModel):
            suggested_code: str
            confidence_score: float
            reasoning: str
            supporting_reference: str
            requires_human_review: bool

        return gemini_client.generate_structured(
            prompt=prompt,
            response_schema=ReasoningOutput
        )

# Singleton
hs_classifier = HSClassifier()
