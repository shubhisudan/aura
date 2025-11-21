"""Text-to-speech synthesis service."""

import base64
import uuid

from app.config import settings


class TextToVoiceService:
    def __init__(self) -> None:
        self.settings = settings

    async def synthesize(self, text: str, voice: str = "alloy") -> dict:
        if self.settings.enable_mock_llm:
            audio_bytes = f"Mock audio for: {text}".encode()
            provider = "mock"
        else:
            # Integrate with ElevenLabs, OpenAI TTS, or Azure Speech by
            # providing the necessary API key in config.
            audio_bytes = b""
            provider = "openai-tts"
        audio_base64 = base64.b64encode(audio_bytes).decode()
        return {
            "id": str(uuid.uuid4()),
            "voice": voice,
            "provider": provider,
            "audio_base64": audio_base64,
            "content_type": "audio/mpeg",
        }
