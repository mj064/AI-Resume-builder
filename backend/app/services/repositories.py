from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from uuid import uuid4

from supabase import Client, create_client

from app.config import get_settings


class ResumeRepository:
    def __init__(self) -> None:
        self.settings = get_settings()
        self._client: Optional[Client] = None

    @property
    def client(self) -> Optional[Client]:
        if self._client:
            return self._client

        if not self.settings.supabase_url or not self.settings.supabase_service_role_key:
            return None

        self._client = create_client(self.settings.supabase_url, self.settings.supabase_service_role_key)
        return self._client

    def save_session(
        self,
        user_id: str,
        resume_payload: Dict[str, Any],
        resume_text: str,
        job_description: str,
        analysis: Dict[str, Any],
    ) -> Dict[str, Any]:
        record = {
            "id": str(uuid4()),
            "user_id": user_id,
            "resume_payload": resume_payload,
            "resume_text": resume_text,
            "job_description": job_description,
            "analysis": analysis,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }

        client = self.client
        if client is None:
            return {"stored": False, "reason": "Supabase is not configured", "record": record}

        client.table("resume_sessions").insert(record).execute()
        return {"stored": True, "record": record}

    def list_sessions(self, user_id: str) -> List[Dict[str, Any]]:
        client = self.client
        if client is None:
            return []

        result = (
            client.table("resume_sessions")
            .select("id,user_id,analysis,created_at,updated_at")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .limit(50)
            .execute()
        )
        return result.data or []

    def get_session(self, session_id: str) -> Optional[Dict[str, Any]]:
        client = self.client
        if client is None:
            return None

        result = client.table("resume_sessions").select("*").eq("id", session_id).limit(1).execute()
        rows = result.data or []
        return rows[0] if rows else None
