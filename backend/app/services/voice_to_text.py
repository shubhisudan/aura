"""Voice transcription service with mock + provider hooks."""

import base64
from typing import Any

try:
    import google.generativeai as genai
    GEMINI_AVAILABLE = True
except ImportError:
    GEMINI_AVAILABLE = False
    genai = None

import uuid

from app.config import settings


class VoiceToTextService:
    def __init__(self) -> None:
        self.settings = settings
        if self.settings.use_gemini and GEMINI_AVAILABLE:
            try:
                genai.configure(api_key=self.settings.gemini_api_key)
            except Exception:
                pass

    async def transcribe(self, audio_bytes: bytes, language: str = "en-US") -> dict[str, Any]:
        transcript = None
        confidence = 0.0
        provider = "none"
        
        # Prioritize real Gemini if API key is available
        if self.settings.use_gemini and GEMINI_AVAILABLE:
            try:
                import tempfile
                import os
                
                print(f"🎤 Using Gemini for voice transcription (audio size: {len(audio_bytes)} bytes)")
                
                # Gemini 1.5 Flash supports audio - save to temp file and upload
                with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as temp_audio:
                    temp_audio.write(audio_bytes)
                    temp_audio_path = temp_audio.name
                
                try:
                    # Upload file to Gemini
                    print("📤 Uploading audio file to Gemini...")
                    audio_file = genai.upload_file(path=temp_audio_path)
                    
                    # Use Gemini 1.5 Flash for audio transcription
                    model = genai.GenerativeModel('gemini-1.5-flash')
                    
                    # Prompt for transcription
                    prompt = """Transcribe this audio to text. 
                    Rules:
                    1. Return ONLY the transcribed text, no explanations
                    2. Use proper punctuation and capitalization  
                    3. If the audio is unclear, return your best attempt
                    4. Do not add any comments or analysis"""
                    
                    print("🤖 Sending to Gemini for transcription...")
                    response = model.generate_content(
                        [prompt, audio_file],
                        generation_config={
                            "temperature": 0.1,
                            "top_p": 0.95,
                            "top_k": 40,
                            "max_output_tokens": 512,
                        }
                    )
                    
                    transcript = response.text.strip() if response.text else "Unable to transcribe audio."
                    confidence = 0.90
                    provider = "gemini-1.5-flash"
                    print(f"✅ Transcription successful: {transcript[:50]}...")
                    
                    # Clean up uploaded file from Gemini
                    try:
                        genai.delete_file(audio_file.name)
                    except:
                        pass
                        
                finally:
                    # Clean up temp file
                    try:
                        os.unlink(temp_audio_path)
                    except:
                        pass
                        
            except Exception as e:
                # Fallback to mock on error
                print(f"⚠️ Gemini transcription error: {e}")
                import traceback
                traceback.print_exc()
                transcript = f"Transcription error: {str(e)[:100]}. Please check your GEMINI_API_KEY."
                confidence = 0.0
                provider = "gemini-error"
        
        # Fallback to mock ONLY if Gemini is not configured or failed
        if not transcript or provider == "none":
            if self.settings.enable_mock_llm:
                print("ℹ️ Using mock transcription (Gemini not available)")
                transcript = "This is a mock transcription of the uploaded audio."
                confidence = 0.42
                provider = "mock"
            else:
                transcript = "Real transcription requires GEMINI_API_KEY environment variable"
                confidence = 0.0
                provider = "none"
        
        return {
            "id": str(uuid.uuid4()),
            "language": language,
            "confidence": confidence,
            "text": transcript,
            "provider": provider,
        }
