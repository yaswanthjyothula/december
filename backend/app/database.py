import sqlite3
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, Any, List, Optional
from backend.app.config import settings

def get_db_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(str(settings.DATABASE_PATH))
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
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
    conn = get_db_connection()
    cursor = conn.cursor()
    now = datetime.now(timezone.utc).isoformat()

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
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM shipments WHERE shipment_id = ?", (shipment_id,))
    row = cursor.fetchone()
    conn.close()

    if not row:
        return None

    return {
        "shipment_id": row["shipment_id"],
        "created_at": row["created_at"],
        "status": row["status"],
        "overall_risk_score": row["overall_risk_score"],
        "current_node": row["current_node"],
        "product_description": row["product_description"],
        "shipper_name": row["shipper_name"],
        "consignee_name": row["consignee_name"],
        "discrepancy_count": row["discrepancy_count"],
        "files": json.loads(row["files_json"]) if row["files_json"] else {},
        "extracted_data": json.loads(row["extracted_data_json"]) if row["extracted_data_json"] else None,
        "audit_report": json.loads(row["audit_report_json"]) if row["audit_report_json"] else None,
        "hs_result": json.loads(row["hs_result_json"]) if row["hs_result_json"] else None,
        "sanctions_result": json.loads(row["sanctions_result_json"]) if row["sanctions_result_json"] else None,
        "approval_record": json.loads(row["approval_record_json"]) if row["approval_record_json"] else None,
        "customs_xml": row["customs_xml"],
        "updated_at": row["updated_at"]
    }

def list_shipments() -> List[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM shipments ORDER BY created_at DESC")
    rows = cursor.fetchall()
    conn.close()

    result = []
    for row in rows:
        result.append({
            "shipment_id": row["shipment_id"],
            "created_at": row["created_at"],
            "status": row["status"],
            "overall_risk_score": row["overall_risk_score"],
            "current_node": row["current_node"],
            "product_description": row["product_description"],
            "shipper_name": row["shipper_name"],
            "consignee_name": row["consignee_name"],
            "discrepancy_count": row["discrepancy_count"],
            "has_xml": bool(row["customs_xml"]),
            "approval_status": "APPROVED" if row["approval_record_json"] and json.loads(row["approval_record_json"]).get("status") == "APPROVED" else (
                "REJECTED" if row["approval_record_json"] and json.loads(row["approval_record_json"]).get("status") == "REJECTED" else "PENDING"
            )
        })
    return result

def delete_shipment(shipment_id: str) -> bool:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM audit_logs WHERE shipment_id = ?", (shipment_id,))
    cursor.execute("DELETE FROM shipments WHERE shipment_id = ?", (shipment_id,))
    deleted = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return deleted

def add_audit_log(entry: Dict[str, Any]):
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
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM audit_logs WHERE shipment_id = ? ORDER BY timestamp ASC", (shipment_id,))
    rows = cursor.fetchall()
    conn.close()

    logs = []
    for row in rows:
        logs.append({
            "id": row["id"],
            "shipment_id": row["shipment_id"],
            "timestamp": row["timestamp"],
            "action": row["action"],
            "agent": row["agent"],
            "description": row["description"],
            "metadata": json.loads(row["metadata_json"]) if row["metadata_json"] else {}
        })
    return logs
