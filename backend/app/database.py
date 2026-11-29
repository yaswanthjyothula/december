import json
import os
import sqlite3
import sys
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

import httpx

from backend.app.config import settings

_supabase_client: Optional[httpx.Client] = None

_JSON_FIELD_MAP = (
    ("files", "files_json"),
    ("extracted_data", "extracted_data_json"),
    ("audit_report", "audit_report_json"),
    ("hs_result", "hs_result_json"),
    ("sanctions_result", "sanctions_result_json"),
    ("approval_record", "approval_record_json"),
)

_SCALAR_FIELDS = (
    "status",
    "overall_risk_score",
    "current_node",
    "product_description",
    "shipper_name",
    "consignee_name",
    "discrepancy_count",
    "customs_xml",
)

_SUMMARY_COLUMNS = (
    "shipment_id,created_at,status,overall_risk_score,current_node,"
    "product_description,shipper_name,consignee_name,discrepancy_count,"
    "customs_xml,approval_record_json"
)


def is_supabase_active() -> bool:
    """Return True when Supabase persistence should be used for database calls."""
    if os.getenv("USE_SUPABASE_IN_TESTS"):
        return settings.supabase_configured
    if "pytest" in sys.modules:
        return False
    return settings.supabase_configured


def get_storage_backend() -> str:
    """Return the active storage backend name ('supabase' or 'sqlite')."""
    return "supabase" if is_supabase_active() else "sqlite"


def _get_supabase_client() -> httpx.Client:
    global _supabase_client
    if _supabase_client is None:
        _supabase_client = httpx.Client(timeout=15.0)
    return _supabase_client


def _supabase_request(
    method: str,
    table: str,
    *,
    params: Optional[Dict[str, str]] = None,
    json_body: Any = None,
    prefer: Optional[str] = None,
) -> httpx.Response:
    url = f"{settings.SUPABASE_URL}/rest/v1/{table}"
    headers = {
        "apikey": settings.SUPABASE_SECRET_KEY,
        "Authorization": f"Bearer {settings.SUPABASE_SECRET_KEY}",
        "Content-Type": "application/json",
    }
    if prefer:
        headers["Prefer"] = prefer

    response = _get_supabase_client().request(
        method, url, params=params, json=json_body, headers=headers
    )
    response.raise_for_status()
    return response


def _decode_json(value: Any, default: Any = None) -> Any:
    if value is None:
        return default
    if isinstance(value, (dict, list)):
        return value
    if isinstance(value, str):
        return json.loads(value) if value else default
    return default


def _col(row: Any, key: str, default: Any = None) -> Any:
    if isinstance(row, dict):
        return row.get(key, default)
    try:
        return row[key]
    except (KeyError, IndexError):
        return default


def _row_to_shipment(row: Any) -> Dict[str, Any]:
    return {
        "shipment_id": _col(row, "shipment_id"),
        "created_at": _col(row, "created_at"),
        "status": _col(row, "status"),
        "overall_risk_score": _col(row, "overall_risk_score"),
        "current_node": _col(row, "current_node"),
        "product_description": _col(row, "product_description"),
        "shipper_name": _col(row, "shipper_name"),
        "consignee_name": _col(row, "consignee_name"),
        "discrepancy_count": _col(row, "discrepancy_count", 0),
        "files": _decode_json(_col(row, "files_json"), {}),
        "extracted_data": _decode_json(_col(row, "extracted_data_json")),
        "audit_report": _decode_json(_col(row, "audit_report_json")),
        "hs_result": _decode_json(_col(row, "hs_result_json")),
        "sanctions_result": _decode_json(_col(row, "sanctions_result_json")),
        "approval_record": _decode_json(_col(row, "approval_record_json")),
        "customs_xml": _col(row, "customs_xml"),
        "updated_at": _col(row, "updated_at"),
    }


def _row_to_summary(row: Any) -> Dict[str, Any]:
    approval = _decode_json(_col(row, "approval_record_json")) or {}
    raw_status = approval.get("status")
    approval_status = raw_status if raw_status in ("APPROVED", "REJECTED") else "PENDING"
    return {
        "shipment_id": _col(row, "shipment_id"),
        "created_at": _col(row, "created_at"),
        "status": _col(row, "status"),
        "overall_risk_score": _col(row, "overall_risk_score"),
        "current_node": _col(row, "current_node"),
        "product_description": _col(row, "product_description"),
        "shipper_name": _col(row, "shipper_name"),
        "consignee_name": _col(row, "consignee_name"),
        "discrepancy_count": _col(row, "discrepancy_count", 0),
        "has_xml": bool(_col(row, "customs_xml")),
        "approval_status": approval_status,
    }


def _row_to_audit_log(row: Any) -> Dict[str, Any]:
    return {
        "id": _col(row, "id"),
        "shipment_id": _col(row, "shipment_id"),
        "timestamp": _col(row, "timestamp"),
        "action": _col(row, "action"),
        "agent": _col(row, "agent"),
        "description": _col(row, "description"),
        "metadata": _decode_json(_col(row, "metadata_json"), {}),
    }


def get_db_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(str(settings.DATABASE_PATH))
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    if is_supabase_active():
        return

    conn = get_db_connection()
    cursor = conn.cursor()

    # Shipments table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS shipments (
        shipment_id TEXT PRIMARY KEY,
        created_at TEXT NOT NULL,
        status TEXT NOT NULL,
        overall_risk_score TEXT DEFAULT 'LOW',
        current_node TEXT DEFAULT 'Document Extraction',
        product_description TEXT,
        shipper_name TEXT,
        consignee_name TEXT,
        discrepancy_count INTEGER DEFAULT 0,
        files_json TEXT,
        extracted_data_json TEXT,
        audit_report_json TEXT,
        hs_result_json TEXT,
        sanctions_result_json TEXT,
        approval_record_json TEXT,
        customs_xml TEXT,
        updated_at TEXT NOT NULL
    )
    """)

    # Audit Trail table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS audit_logs (
        id TEXT PRIMARY KEY,
        shipment_id TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        action TEXT NOT NULL,
        agent TEXT NOT NULL,
        description TEXT NOT NULL,
        metadata_json TEXT,
        FOREIGN KEY (shipment_id) REFERENCES shipments (shipment_id)
    )
    """)

    conn.commit()
    conn.close()


def save_shipment(shipment_data: Dict[str, Any]):
    now = datetime.now(timezone.utc).isoformat()

    if is_supabase_active():
        shipment_id = shipment_data["shipment_id"]
        patch_payload: Dict[str, Any] = {"updated_at": now}

        for field in _SCALAR_FIELDS:
            if shipment_data.get(field) is not None:
                patch_payload[field] = shipment_data[field]

        for src_key, col_key in _JSON_FIELD_MAP:
            if shipment_data.get(src_key) is not None:
                patch_payload[col_key] = shipment_data[src_key]

        patch_resp = _supabase_request(
            "PATCH",
            "shipments",
            params={"shipment_id": f"eq.{shipment_id}"},
            json_body=patch_payload,
            prefer="return=representation",
        )
        if patch_resp.json():
            return

        insert_payload: Dict[str, Any] = {
            "shipment_id": shipment_id,
            "created_at": shipment_data.get("created_at", now),
            "status": shipment_data.get("status", "INGESTED"),
            "overall_risk_score": shipment_data.get("overall_risk_score", "LOW"),
            "current_node": shipment_data.get("current_node", "Document Extraction"),
            "discrepancy_count": shipment_data.get("discrepancy_count", 0),
            "files_json": shipment_data.get("files") or {},
            "updated_at": now,
        }
        insert_payload.update(patch_payload)

        _supabase_request(
            "POST",
            "shipments",
            json_body=insert_payload,
            prefer="resolution=merge-duplicates,return=minimal",
        )
        return

    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    INSERT INTO shipments (
        shipment_id, created_at, status, overall_risk_score, current_node,
        product_description, shipper_name, consignee_name, discrepancy_count,
        files_json, extracted_data_json, audit_report_json, hs_result_json,
        sanctions_result_json, approval_record_json, customs_xml, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(shipment_id) DO UPDATE SET
        status = excluded.status,
        overall_risk_score = excluded.overall_risk_score,
        current_node = excluded.current_node,
        product_description = COALESCE(excluded.product_description, shipments.product_description),
        shipper_name = COALESCE(excluded.shipper_name, shipments.shipper_name),
        consignee_name = COALESCE(excluded.consignee_name, shipments.consignee_name),
        discrepancy_count = excluded.discrepancy_count,
        files_json = COALESCE(excluded.files_json, shipments.files_json),
        extracted_data_json = COALESCE(excluded.extracted_data_json, shipments.extracted_data_json),
        audit_report_json = COALESCE(excluded.audit_report_json, shipments.audit_report_json),
        hs_result_json = COALESCE(excluded.hs_result_json, shipments.hs_result_json),
        sanctions_result_json = COALESCE(excluded.sanctions_result_json, shipments.sanctions_result_json),
        approval_record_json = COALESCE(excluded.approval_record_json, shipments.approval_record_json),
        customs_xml = COALESCE(excluded.customs_xml, shipments.customs_xml),
        updated_at = excluded.updated_at
    """, (
        shipment_data["shipment_id"],
        shipment_data.get("created_at", now),
        shipment_data.get("status", "INGESTED"),
        shipment_data.get("overall_risk_score", "LOW"),
        shipment_data.get("current_node", "Document Extraction"),
        shipment_data.get("product_description"),
        shipment_data.get("shipper_name"),
        shipment_data.get("consignee_name"),
        shipment_data.get("discrepancy_count", 0),
        json.dumps(shipment_data.get("files", {})),
        json.dumps(shipment_data.get("extracted_data")) if shipment_data.get("extracted_data") else None,
        json.dumps(shipment_data.get("audit_report")) if shipment_data.get("audit_report") else None,
        json.dumps(shipment_data.get("hs_result")) if shipment_data.get("hs_result") else None,
        json.dumps(shipment_data.get("sanctions_result")) if shipment_data.get("sanctions_result") else None,
        json.dumps(shipment_data.get("approval_record")) if shipment_data.get("approval_record") else None,
        shipment_data.get("customs_xml"),
        now
    ))

    conn.commit()
    conn.close()


def get_shipment(shipment_id: str) -> Optional[Dict[str, Any]]:
    if is_supabase_active():
        resp = _supabase_request(
            "GET",
            "shipments",
            params={"shipment_id": f"eq.{shipment_id}", "select": "*", "limit": "1"},
        )
        rows = resp.json()
        return _row_to_shipment(rows[0]) if rows else None

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM shipments WHERE shipment_id = ?", (shipment_id,))
    row = cursor.fetchone()
    conn.close()

    return _row_to_shipment(row) if row else None


def list_shipments() -> List[Dict[str, Any]]:
    if is_supabase_active():
        resp = _supabase_request(
            "GET",
            "shipments",
            params={"select": _SUMMARY_COLUMNS, "order": "created_at.desc"},
        )
        return [_row_to_summary(row) for row in resp.json()]

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM shipments ORDER BY created_at DESC")
    rows = cursor.fetchall()
    conn.close()

    return [_row_to_summary(row) for row in rows]


def delete_shipment(shipment_id: str) -> bool:
    if is_supabase_active():
        _supabase_request(
            "DELETE",
            "audit_logs",
            params={"shipment_id": f"eq.{shipment_id}"},
        )
        resp = _supabase_request(
            "DELETE",
            "shipments",
            params={"shipment_id": f"eq.{shipment_id}"},
            prefer="return=representation",
        )
        return len(resp.json()) > 0

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM audit_logs WHERE shipment_id = ?", (shipment_id,))
    cursor.execute("DELETE FROM shipments WHERE shipment_id = ?", (shipment_id,))
    deleted = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return deleted


def add_audit_log(entry: Dict[str, Any]):
    if is_supabase_active():
        _supabase_request(
            "POST",
            "audit_logs",
            json_body={
                "id": entry["id"],
                "shipment_id": entry["shipment_id"],
                "timestamp": entry["timestamp"],
                "action": entry["action"],
                "agent": entry["agent"],
                "description": entry["description"],
                "metadata_json": entry.get("metadata", {}),
            },
            prefer="return=minimal",
        )
        return

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO audit_logs (id, shipment_id, timestamp, action, agent, description, metadata_json)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        entry["id"],
        entry["shipment_id"],
        entry["timestamp"],
        entry["action"],
        entry["agent"],
        entry["description"],
        json.dumps(entry.get("metadata", {}))
    ))
    conn.commit()
    conn.close()


def get_audit_logs(shipment_id: str) -> List[Dict[str, Any]]:
    if is_supabase_active():
        resp = _supabase_request(
            "GET",
            "audit_logs",
            params={
                "shipment_id": f"eq.{shipment_id}",
                "select": "*",
                "order": "timestamp.asc",
            },
        )
        return [_row_to_audit_log(row) for row in resp.json()]

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM audit_logs WHERE shipment_id = ? ORDER BY timestamp ASC", (shipment_id,))
    rows = cursor.fetchall()
    conn.close()

    return [_row_to_audit_log(row) for row in rows]
