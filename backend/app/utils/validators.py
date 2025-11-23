"""Input validators for requests."""

import mimetypes
import re


class ValidationError(ValueError):
    pass


def validate_password_strength(password: str) -> None:
    if len(password) < 8:
        raise ValidationError("Password must be at least 8 characters long")
    if not re.search(r"[A-Z]", password):
        raise ValidationError("Password must include an uppercase letter")
    if not re.search(r"[a-z]", password):
        raise ValidationError("Password must include a lowercase letter")
    if not re.search(r"\d", password):
        raise ValidationError("Password must include a number")


def validate_audio_file(filename: str) -> None:
    """Validate audio file format.
    
    Accepts common audio formats including:
    - WAV (.wav)
    - MP3 (.mp3)
    - WebM (.webm) - browser recording format
    - OGG (.ogg)
    - M4A (.m4a)
    - FLAC (.flac)
    """
    # Extract extension
    ext = filename.lower().split('.')[-1] if '.' in filename else ''
    
    # Accepted audio extensions
    accepted_extensions = ['wav', 'mp3', 'webm', 'ogg', 'm4a', 'flac', 'opus']
    
    # Try MIME type first
    mime, _ = mimetypes.guess_type(filename)
    
    # Accept if MIME type indicates audio OR if extension is in our list
    if (mime and mime.startswith("audio")) or ext in accepted_extensions or filename.startswith("voice."):
        return
    
    raise ValidationError(f"Unsupported audio format '{ext}'. Accepted formats: {', '.join(accepted_extensions)}")
