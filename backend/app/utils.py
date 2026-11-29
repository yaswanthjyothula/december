import re
import hashlib
from pathlib import Path
from typing import Tuple, List, Optional

def calculate_file_hash(file_path: Path) -> str:
    hasher = hashlib.sha256()
    with open(file_path, "rb") as f:
        while chunk := f.read(65536):
            hasher.update(chunk)
    return hasher.hexdigest()

def validate_pdf(file_path: Path) -> Tuple[bool, str]:
    if not file_path.exists():
        return False, "File does not exist."
    if file_path.stat().st_size == 0:
        return False, "File is empty (0 bytes)."

    try:
        import pymupdf
        with pymupdf.open(str(file_path)) as doc:
            page_count = len(doc)
        if page_count == 0:
            return False, "PDF contains no pages."
        return True, f"Valid PDF ({page_count} pages)."
    except Exception as e:
        return False, f"Invalid or corrupted PDF: {e}"


def extract_text_from_pdf(file_path: Path) -> List[Tuple[int, str]]:
    """Extracts text per page from a PDF using PyMuPDF as (page_number, text)."""
    try:
        import pymupdf
        with pymupdf.open(str(file_path)) as doc:
            pages_text = [(idx + 1, doc[idx].get_text() or "") for idx in range(len(doc))]
        if pages_text:
            return pages_text
    except Exception:
        pass

    return [(1, "[Error reading PDF text]")]

def parse_weight_to_kg(val: Optional[str | float | int]) -> Optional[float]:
    """
    Normalizes weight expressions (e.g. '1,420 kg', '1240 KGS', '2733.72 lbs') to kilograms.
    """
    if val is None:
        return None
    if isinstance(val, (int, float)):
        return float(val)

    s = str(val).strip().lower()
    if not s:
        return None

    is_lbs = "lb" in s or "pound" in s
    clean_num = re.sub(r"[^\d.]", "", s.replace(",", ""))
    if not clean_num:
        return None

    try:
        num = float(clean_num)
        if is_lbs:
            return round(num * 0.45359237, 2)
        return round(num, 2)
    except ValueError:
        return None

def parse_currency_and_amount(val: Optional[str | float | int]) -> Tuple[Optional[str], Optional[float]]:
    if val is None:
        return None, None
    if isinstance(val, (int, float)):
        return "USD", float(val)

    s = str(val).strip()
    currency = "USD"
    if "EUR" in s or "€" in s:
        currency = "EUR"
    elif "GBP" in s or "£" in s:
        currency = "GBP"
    elif "CNY" in s or "RMB" in s or "¥" in s:
        currency = "CNY"
    elif "$" in s or "USD" in s:
        currency = "USD"

    clean_num = re.sub(r"[^\d.]", "", s.replace(",", ""))
    if not clean_num:
        return currency, None

    try:
        return currency, float(clean_num)
    except ValueError:
        return currency, None

def clean_text(s: Optional[str]) -> str:
    if not s:
        return ""
    return re.sub(r"\s+", " ", str(s)).strip()
