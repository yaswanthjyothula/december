import json
import os
import sqlite3
import sys
import uuid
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
        try:
            return json.loads(value) if value else default
        except Exception:
            return default
    return default


def _col(row: Any, key: str, default: Any = None) -> Any:
    if isinstance(row, dict):
        return row.get(key, default)
    try:
        return row[key]
    except (KeyError, IndexError, TypeError):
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
        "agent": _col(row, "agent") or _col(row, "actor", "System"),
        "actor": _col(row, "actor") or _col(row, "agent", "System"),
        "role": _col(row, "role", "ADMIN"),
        "category": _col(row, "category", "SYSTEM"),
        "entityId": _col(row, "entity_id") or _col(row, "shipment_id"),
        "description": _col(row, "description"),
        "metadata": _decode_json(_col(row, "metadata_json"), {}),
    }


def _row_to_app_user(row: Any) -> Dict[str, Any]:
    active_val = _col(row, "active")
    is_active = True if active_val in (True, 1, "1", "t", "true", "True") else False
    perms = _decode_json(_col(row, "permissions_json") or _col(row, "permissions"), [])
    return {
        "id": _col(row, "id"),
        "email": _col(row, "email"),
        "password": _col(row, "password"),
        "name": _col(row, "name"),
        "role": _col(row, "role", "CUSTOMER"),
        "department": _col(row, "department"),
        "jobTitle": _col(row, "job_title"),
        "phone": _col(row, "phone") or "",
        "company": _col(row, "company") or "",
        "address": _col(row, "address") or "",
        "employeeId": _col(row, "employee_id"),
        "active": is_active,
        "permissions": perms if isinstance(perms, list) else [],
        "createdAt": _col(row, "created_at"),
        "updatedAt": _col(row, "updated_at"),
    }


def _row_to_delivery_request(row: Any) -> Dict[str, Any]:
    return {
        "id": _col(row, "id"),
        "customerId": _col(row, "customer_id"),
        "customerName": _col(row, "customer_name"),
        "customerEmail": _col(row, "customer_email"),
        "customerPhone": _col(row, "customer_phone") or "",
        "company": _col(row, "company") or "",
        "pickup": _decode_json(_col(row, "pickup_json"), {}),
        "recipient": _decode_json(_col(row, "recipient_json"), {}),
        "packageInfo": _decode_json(_col(row, "package_info_json"), {}),
        "supportingDocs": _decode_json(_col(row, "supporting_docs_json"), []),
        "status": _col(row, "status", "Request Submitted"),
        "assignedDepartment": _col(row, "assigned_department"),
        "assignedStaffId": _col(row, "assigned_staff_id"),
        "linkedShipmentId": _col(row, "linked_shipment_id"),
        "submittedAt": _col(row, "submitted_at"),
        "notes": _col(row, "notes") or "",
        "createdAt": _col(row, "created_at"),
        "updatedAt": _col(row, "updated_at"),
    }


def get_db_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(str(settings.DATABASE_PATH))
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    if not is_supabase_active():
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
            shipment_id TEXT,
            timestamp TEXT NOT NULL,
            action TEXT NOT NULL,
            agent TEXT,
            actor TEXT,
            role TEXT,
            category TEXT,
            entity_id TEXT,
            description TEXT NOT NULL,
            metadata_json TEXT
        )
        """)

        # Add missing columns to audit_logs if table already existed
        cursor.execute("PRAGMA table_info(audit_logs)")
        existing_cols = {row["name"] for row in cursor.fetchall()}
        for new_col in ["actor", "role", "category", "entity_id"]:
            if new_col not in existing_cols:
                try:
                    cursor.execute(f"ALTER TABLE audit_logs ADD COLUMN {new_col} TEXT")
                except Exception:
                    pass

        # Users table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS app_users (
            id TEXT PRIMARY KEY,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            name TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'CUSTOMER',
            department TEXT,
            job_title TEXT,
            phone TEXT,
            company TEXT,
            address TEXT,
            employee_id TEXT,
            active INTEGER NOT NULL DEFAULT 1,
            permissions_json TEXT DEFAULT '[]',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
        """)

        # Delivery requests table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS delivery_requests (
            id TEXT PRIMARY KEY,
            customer_id TEXT,
            customer_name TEXT NOT NULL,
            customer_email TEXT NOT NULL,
            customer_phone TEXT,
            company TEXT,
            pickup_json TEXT,
            recipient_json TEXT,
            package_info_json TEXT,
            supporting_docs_json TEXT,
            status TEXT NOT NULL DEFAULT 'Request Submitted',
            assigned_department TEXT,
            assigned_staff_id TEXT,
            linked_shipment_id TEXT,
            submitted_at TEXT NOT NULL,
            notes TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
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
    now = datetime.now(timezone.utc).isoformat()
    entry_id = entry.get("id") or f"aud_{uuid.uuid4().hex[:10]}"
    timestamp = entry.get("timestamp") or now
    shipment_id = entry.get("shipment_id")
    action = entry.get("action", "SYSTEM_EVENT")
    agent = entry.get("agent") or entry.get("actor") or "System"
    actor = entry.get("actor") or entry.get("agent") or "System"
    role = entry.get("role", "ADMIN")
    category = entry.get("category", "SYSTEM")
    entity_id = entry.get("entityId") or entry.get("entity_id") or shipment_id
    description = entry.get("description", "")
    metadata = entry.get("metadata", {})

    if is_supabase_active():
        body = {
            "id": entry_id,
            "shipment_id": shipment_id,
            "timestamp": timestamp,
            "action": action,
            "agent": agent,
            "actor": actor,
            "role": role,
            "category": category,
            "entity_id": entity_id,
            "description": description,
            "metadata_json": metadata,
        }
        _supabase_request(
            "POST",
            "audit_logs",
            json_body=body,
            prefer="return=minimal",
        )
        return

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO audit_logs (id, shipment_id, timestamp, action, agent, actor, role, category, entity_id, description, metadata_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        entry_id, shipment_id, timestamp, action, agent, actor, role, category, entity_id, description, json.dumps(metadata)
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


def list_all_audit_logs(limit: int = 150) -> List[Dict[str, Any]]:
    if is_supabase_active():
        resp = _supabase_request(
            "GET",
            "audit_logs",
            params={"select": "*", "order": "timestamp.desc", "limit": str(limit)},
        )
        return [_row_to_audit_log(row) for row in resp.json()]

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT ?", (limit,))
    rows = cursor.fetchall()
    conn.close()
    return [_row_to_audit_log(row) for row in rows]


# ==========================================
# User Persistence
# ==========================================

def list_users() -> List[Dict[str, Any]]:
    if is_supabase_active():
        resp = _supabase_request(
            "GET",
            "app_users",
            params={"select": "*", "order": "created_at.desc"},
        )
        return [_row_to_app_user(row) for row in resp.json()]

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM app_users ORDER BY created_at DESC")
    rows = cursor.fetchall()
    conn.close()
    return [_row_to_app_user(row) for row in rows]


def get_user(user_id: str) -> Optional[Dict[str, Any]]:
    if is_supabase_active():
        resp = _supabase_request(
            "GET",
            "app_users",
            params={"id": f"eq.{user_id}", "select": "*", "limit": "1"},
        )
        rows = resp.json()
        return _row_to_app_user(rows[0]) if rows else None

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM app_users WHERE id = ?", (user_id,))
    row = cursor.fetchone()
    conn.close()
    return _row_to_app_user(row) if row else None


def get_user_by_identifier(identifier: str) -> Optional[Dict[str, Any]]:
    norm = (identifier or "").strip().lower()
    if not norm:
        return None

    if is_supabase_active():
        # Match email, employee_id, or id
        try:
            resp = _supabase_request(
                "GET",
                "app_users",
                params={"or": f"(email.ilike.{norm},employee_id.ilike.{norm},id.eq.{norm})", "limit": "1"},
            )
            rows = resp.json()
            if rows:
                return _row_to_app_user(rows[0])
        except Exception:
            pass

        # Fallback: scan list if exact ilike filter format varies
        all_u = list_users()
        for u in all_u:
            if u["email"].lower() == norm or (u.get("employeeId") and u["employeeId"].lower() == norm) or u["id"] == identifier:
                return u
        return None

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM app_users WHERE lower(email) = ? OR lower(COALESCE(employee_id, '')) = ? OR id = ? LIMIT 1",
        (norm, norm, identifier.strip()),
    )
    row = cursor.fetchone()
    conn.close()
    return _row_to_app_user(row) if row else None


def save_user(user_data: Dict[str, Any]) -> Dict[str, Any]:
    now = datetime.now(timezone.utc).isoformat()
    user_id = user_data.get("id") or f"usr_{uuid.uuid4().hex[:10]}"
    email = user_data["email"].strip().lower()
    password = user_data["password"]
    name = user_data.get("name", "").strip() or email.split("@")[0].capitalize()
    role = user_data.get("role", "CUSTOMER").upper()
    department = user_data.get("department")
    job_title = user_data.get("jobTitle") or user_data.get("job_title")
    phone = user_data.get("phone") or ""
    company = user_data.get("company") or ""
    address = user_data.get("address") or ""
    employee_id = user_data.get("employeeId") or user_data.get("employee_id")
    active = bool(user_data.get("active", True))
    permissions = user_data.get("permissions", [])

    if is_supabase_active():
        payload = {
            "id": user_id,
            "email": email,
            "password": password,
            "name": name,
            "role": role,
            "department": department,
            "job_title": job_title,
            "phone": phone,
            "company": company,
            "address": address,
            "employee_id": employee_id,
            "active": active,
            "permissions": permissions,
            "updated_at": now,
        }
        existing = get_user(user_id) or get_user_by_identifier(email)
        if existing:
            uid = existing["id"]
            payload["id"] = uid
            _supabase_request("PATCH", "app_users", params={"id": f"eq.{uid}"}, json_body=payload)
            return get_user(uid)  # type: ignore
        else:
            payload["created_at"] = user_data.get("createdAt") or now
            _supabase_request("POST", "app_users", json_body=payload, prefer="return=minimal")
            return get_user(user_id)  # type: ignore

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO app_users (
        id, email, password, name, role, department, job_title, phone, company, address, employee_id, active, permissions_json, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
        email = excluded.email,
        password = excluded.password,
        name = excluded.name,
        role = excluded.role,
        department = excluded.department,
        job_title = excluded.job_title,
        phone = excluded.phone,
        company = excluded.company,
        address = excluded.address,
        employee_id = excluded.employee_id,
        active = excluded.active,
        permissions_json = excluded.permissions_json,
        updated_at = excluded.updated_at
    """, (
        user_id, email, password, name, role, department, job_title, phone, company, address, employee_id,
        1 if active else 0, json.dumps(permissions), user_data.get("createdAt") or now, now
    ))
    conn.commit()
    conn.close()
    return get_user(user_id)  # type: ignore


def delete_user(user_id: str) -> bool:
    if is_supabase_active():
        resp = _supabase_request("DELETE", "app_users", params={"id": f"eq.{user_id}"}, prefer="return=representation")
        return len(resp.json()) > 0

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM app_users WHERE id = ?", (user_id,))
    deleted = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return deleted


# ==========================================
# Delivery Requests Persistence
# ==========================================

def list_delivery_requests() -> List[Dict[str, Any]]:
    if is_supabase_active():
        resp = _supabase_request(
            "GET",
            "delivery_requests",
            params={"select": "*", "order": "submitted_at.desc"},
        )
        return [_row_to_delivery_request(row) for row in resp.json()]

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM delivery_requests ORDER BY submitted_at DESC")
    rows = cursor.fetchall()
    conn.close()
    return [_row_to_delivery_request(row) for row in rows]


def get_delivery_request(req_id: str) -> Optional[Dict[str, Any]]:
    if is_supabase_active():
        resp = _supabase_request(
            "GET",
            "delivery_requests",
            params={"id": f"eq.{req_id}", "select": "*", "limit": "1"},
        )
        rows = resp.json()
        return _row_to_delivery_request(rows[0]) if rows else None

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM delivery_requests WHERE id = ?", (req_id,))
    row = cursor.fetchone()
    conn.close()
    return _row_to_delivery_request(row) if row else None


def save_delivery_request(req_data: Dict[str, Any]) -> Dict[str, Any]:
    now = datetime.now(timezone.utc).isoformat()
    req_id = req_data.get("id") or f"TG-REQ-2026-{uuid.uuid4().hex[:6].upper()}"
    submitted_at = req_data.get("submittedAt") or now

    if is_supabase_active():
        payload = {
            "id": req_id,
            "customer_id": req_data.get("customerId"),
            "customer_name": req_data.get("customerName", "Customer"),
            "customer_email": req_data.get("customerEmail", ""),
            "customer_phone": req_data.get("customerPhone", ""),
            "company": req_data.get("company", ""),
            "pickup_json": req_data.get("pickup", {}),
            "recipient_json": req_data.get("recipient", {}),
            "package_info_json": req_data.get("packageInfo", {}),
            "supporting_docs_json": req_data.get("supportingDocs", []),
            "status": req_data.get("status", "Request Submitted"),
            "assigned_department": req_data.get("assignedDepartment"),
            "assigned_staff_id": req_data.get("assignedStaffId"),
            "linked_shipment_id": req_data.get("linkedShipmentId"),
            "submitted_at": submitted_at,
            "notes": req_data.get("notes", ""),
            "updated_at": now,
        }
        existing = get_delivery_request(req_id)
        if existing:
            _supabase_request("PATCH", "delivery_requests", params={"id": f"eq.{req_id}"}, json_body=payload)
        else:
            payload["created_at"] = now
            _supabase_request("POST", "delivery_requests", json_body=payload, prefer="return=minimal")
        return get_delivery_request(req_id)  # type: ignore

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO delivery_requests (
        id, customer_id, customer_name, customer_email, customer_phone, company,
        pickup_json, recipient_json, package_info_json, supporting_docs_json,
        status, assigned_department, assigned_staff_id, linked_shipment_id,
        submitted_at, notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
        status = excluded.status,
        assigned_department = excluded.assigned_department,
        assigned_staff_id = excluded.assigned_staff_id,
        linked_shipment_id = excluded.linked_shipment_id,
        notes = excluded.notes,
        updated_at = excluded.updated_at
    """, (
        req_id, req_data.get("customerId"), req_data.get("customerName", "Customer"),
        req_data.get("customerEmail", ""), req_data.get("customerPhone", ""),
        req_data.get("company", ""), json.dumps(req_data.get("pickup", {})),
        json.dumps(req_data.get("recipient", {})), json.dumps(req_data.get("packageInfo", {})),
        json.dumps(req_data.get("supportingDocs", [])), req_data.get("status", "Request Submitted"),
        req_data.get("assignedDepartment"), req_data.get("assignedStaffId"),
        req_data.get("linkedShipmentId"), submitted_at, req_data.get("notes", ""),
        now, now
    ))
    conn.commit()
    conn.close()
    return get_delivery_request(req_id)  # type: ignore


# ==========================================
# Full Reset Function
# ==========================================

def reset_database(seed_admin: bool = True) -> Dict[str, Any]:
    now = datetime.now(timezone.utc).isoformat()
    if is_supabase_active():
        # Clear audit_logs
        _supabase_request("DELETE", "audit_logs", params={"id": "neq.none"})
        # Clear delivery_requests
        _supabase_request("DELETE", "delivery_requests", params={"id": "neq.none"})
        # Clear shipments
        _supabase_request("DELETE", "shipments", params={"shipment_id": "neq.none"})
        # Clear app_users
        _supabase_request("DELETE", "app_users", params={"id": "neq.none"})

        if seed_admin:
            admin_user = {
                "id": "usr_admin",
                "email": "admin@123",
                "password": "12345",
                "name": "System Administrator",
                "role": "ADMIN",
                "department": None,
                "job_title": "Platform & Compliance Director",
                "phone": "+1 (312) 555-0100",
                "company": "TradeGuard Operations",
                "address": "",
                "employee_id": "ADM-001",
                "active": True,
                "permissions": [],
                "created_at": now,
                "updated_at": now,
            }
            _supabase_request("POST", "app_users", json_body=admin_user, prefer="return=minimal")
            return {"status": "SUCCESS", "message": "Database cleared and admin@123 seeded.", "backend": "supabase"}

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM audit_logs")
    cursor.execute("DELETE FROM delivery_requests")
    cursor.execute("DELETE FROM shipments")
    cursor.execute("DELETE FROM app_users")

    if seed_admin:
        cursor.execute("""
        INSERT INTO app_users (
            id, email, password, name, role, department, job_title, phone, company, address, employee_id, active, permissions_json, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            "usr_admin", "admin@123", "12345", "System Administrator", "ADMIN", None,
            "Platform & Compliance Director", "+1 (312) 555-0100", "TradeGuard Operations",
            "", "ADM-001", 1, "[]", now, now
        ))
    conn.commit()
    conn.close()
    return {"status": "SUCCESS", "message": "Database cleared and admin@123 seeded.", "backend": "sqlite"}
