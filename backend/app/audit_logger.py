import uuid
from datetime import datetime, timezone
from typing import Dict, Any, Optional
from backend.app.database import add_audit_log, get_audit_logs
from backend.app.schema import AuditLogEntry

class AuditLogger:
    @staticmethod
    def log(
        shipment_id: str,
        action: str,
        agent: str,
        description: str,
        metadata: Optional[Dict[str, Any]] = None
    ) -> AuditLogEntry:
        entry = AuditLogEntry(
            id=f"audit_{uuid.uuid4().hex[:10]}",
            shipment_id=shipment_id,
            timestamp=datetime.now(timezone.utc).isoformat(),
            action=action,
            agent=agent,
            description=description,
            metadata=metadata or {}
        )
        add_audit_log(entry.model_dump())
        return entry

    @staticmethod
    def get_logs(shipment_id: str) -> list[AuditLogEntry]:
        raw_logs = get_audit_logs(shipment_id)
        return [AuditLogEntry(**log) for log in raw_logs]
