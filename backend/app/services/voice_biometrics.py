"""Voice biometric authentication service."""

import base64
import hashlib
import json
from typing import Any, Dict, Optional

import numpy as np
from cryptography.fernet import Fernet

try:
    from sklearn.metrics.pairwise import cosine_similarity
    SKLEARN_AVAILABLE = True
except ImportError:
    SKLEARN_AVAILABLE = False
    # Fallback cosine similarity function
    def cosine_similarity(a, b):
        return np.dot(a.flatten(), b.flatten()) / (np.linalg.norm(a) * np.linalg.norm(b))

from app.config import settings
from app.database import get_db
from app.models.user import User


class VoiceBiometricsService:
    """Service for voice biometric authentication."""
    
    def __init__(self) -> None:
        # In production, use a proper key management system
        # For now, generate a key from settings
        key = hashlib.sha256(settings.jwt_secret_key.encode()).digest()[:32]
        self.cipher = Fernet(base64.urlsafe_b64encode(key))
    
    def extract_voice_features(self, audio_bytes: bytes) -> np.ndarray:
        """
        Extract voice features from audio.
        In production, use a proper voice feature extraction library like:
        - pyannote.audio
        - speechbrain
        - wav2vec2
        """
        # Mock feature extraction - returns a 128-dimensional vector
        # In production, this would use actual voice feature extraction
        np.random.seed(hash(audio_bytes[:100]) % 2**32)
        features = np.random.rand(128).astype(np.float32)
        return features
    
    def encrypt_voiceprint(self, voiceprint: np.ndarray) -> bytes:
        """Encrypt voiceprint for secure storage."""
        voiceprint_bytes = voiceprint.tobytes()
        encrypted = self.cipher.encrypt(voiceprint_bytes)
        return encrypted
    
    def decrypt_voiceprint(self, encrypted_voiceprint: bytes) -> np.ndarray:
        """Decrypt voiceprint from storage."""
        decrypted = self.cipher.decrypt(encrypted_voiceprint)
        voiceprint = np.frombuffer(decrypted, dtype=np.float32)
        return voiceprint
    
    async def enroll_voice(self, user_id: int, audio_bytes: bytes) -> Dict[str, Any]:
        """Enroll a user's voice for biometric authentication."""
        try:
            # Extract voice features
            voiceprint = self.extract_voice_features(audio_bytes)
            
            # Encrypt voiceprint
            encrypted_voiceprint = self.encrypt_voiceprint(voiceprint)
            
            # Store in database (add voiceprint field to User model)
            db = next(get_db())
            user = db.query(User).filter(User.id == user_id).first()
            if not user:
                return {"success": False, "error": "User not found"}
            
            # Store encrypted voiceprint (in production, add a voiceprint column)
            # For now, we'll store it in preferences as JSON
            import json
            preferences = json.loads(user.preferences) if user.preferences else {}
            preferences["voiceprint"] = base64.b64encode(encrypted_voiceprint).decode('utf-8')
            user.preferences = json.dumps(preferences)
            db.commit()
            
            return {
                "success": True,
                "message": "Voice enrolled successfully",
                "voiceprint_id": f"vp_{user_id}"
            }
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    async def verify_voice(self, user_id: int, audio_bytes: bytes, threshold: float = 0.85) -> Dict[str, Any]:
        """Verify a user's voice against enrolled voiceprint."""
        try:
            db = next(get_db())
            user = db.query(User).filter(User.id == user_id).first()
            if not user:
                return {"success": False, "error": "User not found", "score": 0.0}
            
            # Get enrolled voiceprint
            preferences = json.loads(user.preferences) if user.preferences else {}
            if "voiceprint" not in preferences:
                return {"success": False, "error": "No voiceprint enrolled", "score": 0.0}
            
            # Decrypt enrolled voiceprint
            encrypted_voiceprint = base64.b64decode(preferences["voiceprint"])
            enrolled_voiceprint = self.decrypt_voiceprint(encrypted_voiceprint)
            
            # Extract features from new audio
            new_voiceprint = self.extract_voice_features(audio_bytes)
            
            # Calculate similarity
            similarity = cosine_similarity(
                enrolled_voiceprint.reshape(1, -1),
                new_voiceprint.reshape(1, -1)
            )[0][0]
            
            # Check against threshold
            is_match = similarity >= threshold
            
            return {
                "success": is_match,
                "score": float(similarity),
                "threshold": threshold,
                "match": is_match
            }
        except Exception as e:
            return {"success": False, "error": str(e), "score": 0.0}
    
    async def detect_liveness(self, audio_bytes: bytes) -> Dict[str, Any]:
        """
        Detect if audio is from a live person (anti-spoofing).
        In production, use proper liveness detection techniques.
        """
        # Mock liveness detection
        # In production, analyze:
        # - Audio quality
        # - Background noise patterns
        # - Voice characteristics
        # - Temporal patterns
        
        # Simple heuristic: check audio length and basic properties
        audio_length = len(audio_bytes)
        is_live = audio_length > 1000  # Minimum audio length
        
        return {
            "is_live": is_live,
            "confidence": 0.85 if is_live else 0.3,
            "audio_length": audio_length
        }

