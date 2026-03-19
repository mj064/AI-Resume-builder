import json
from typing import Any, Dict, List, Optional

import httpx

from app.config import get_settings


class ClaudeClient:
    def __init__(self) -> None:
        self.settings = get_settings()

    @property
    def enabled(self) -> bool:
        provider = self.settings.ai_provider.lower().strip()
        if provider == "none":
            return False
        if provider == "claude":
            return bool(self.settings.claude_api_key)
        if provider == "ollama":
            return True
        # auto: enable if either provider could be available
        return bool(self.settings.claude_api_key) or bool(self.settings.ollama_base_url)

    async def _complete_claude(self, prompt: str, max_tokens: int) -> Optional[str]:
        if not self.settings.claude_api_key:
            return None

        headers = {
            "Content-Type": "application/json",
            "x-api-key": self.settings.claude_api_key,
            "anthropic-version": "2023-06-01",
        }
        payload = {
            "model": self.settings.claude_model,
            "max_tokens": max_tokens,
            "messages": [{"role": "user", "content": prompt}],
        }

        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post("https://api.anthropic.com/v1/messages", headers=headers, json=payload)
            response.raise_for_status()
            data = response.json()

        blocks = data.get("content", [])
        texts = [block.get("text", "") for block in blocks if block.get("type") == "text"]
        return "\n".join(texts).strip() if texts else None

    async def _complete_ollama(self, prompt: str) -> Optional[str]:
        if not self.settings.ollama_base_url or not self.settings.ollama_model:
            return None

        url = self.settings.ollama_base_url.rstrip("/") + "/api/generate"
        payload = {
            "model": self.settings.ollama_model,
            "prompt": prompt,
            "stream": False,
            "options": {
                "num_gpu": self.settings.ollama_num_gpu,
            },
        }

        async with httpx.AsyncClient(timeout=90) as client:
            response = await client.post(url, json=payload)
            response.raise_for_status()
            data = response.json()

        text = data.get("response")
        return text.strip() if isinstance(text, str) and text.strip() else None

    async def complete(self, prompt: str, max_tokens: int = 1000) -> Optional[str]:
        if not self.enabled:
            return None

        provider = self.settings.ai_provider.lower().strip()

        if provider == "claude":
            return await self._complete_claude(prompt, max_tokens)

        if provider == "ollama":
            return await self._complete_ollama(prompt)

        # auto mode: prefer Ollama first (no key), then Claude.
        if provider == "auto":
            try:
                ollama_text = await self._complete_ollama(prompt)
                if ollama_text:
                    return ollama_text
            except Exception:
                pass

            try:
                return await self._complete_claude(prompt, max_tokens)
            except Exception:
                return None

        return None


def parse_json(text: str) -> Optional[Dict[str, Any]]:
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        first = text.find("{")
        last = text.rfind("}")
        if first == -1 or last == -1 or first >= last:
            return None
        try:
            return json.loads(text[first : last + 1])
        except json.JSONDecodeError:
            return None


def parse_json_array(text: str) -> Optional[List[Dict[str, Any]]]:
    try:
        data = json.loads(text)
        if isinstance(data, list):
            return data
        return None
    except json.JSONDecodeError:
        first = text.find("[")
        last = text.rfind("]")
        if first == -1 or last == -1 or first >= last:
            return None
        try:
            data = json.loads(text[first : last + 1])
            return data if isinstance(data, list) else None
        except json.JSONDecodeError:
            return None
