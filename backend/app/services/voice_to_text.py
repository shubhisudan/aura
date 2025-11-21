"""Voice transcription service with mock + provider hooks."""

from typing import Any

import uuid

from app.config import settings


class VoiceToTextService:
    def __init__(self) -> None:
        self.settings = settings

    async def transcribe(self, audio_bytes: bytes, language: str = "en-US") -> dict[str, Any]:
        if self.settings.enable_mock_llm:
            transcript = "This is a mock transcription of the uploaded audio."
            confidence = 0.42
        else:
            # Placeholder for integrating a provider like OpenAI Whisper or AssemblyAI
            # Add API call here once OPENAI_API_KEY is configured.
            transcript = "Real transcription pending provider integration"
            confidence = 0.0
        return {
            "id": str(uuid.uuid4()),
            "language": language,
            "confidence": confidence,
            "text": transcript,
            "provider": "mock" if self.settings.enable_mock_llm else "openai-whisper",
        }
