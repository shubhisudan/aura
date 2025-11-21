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
    mime, _ = mimetypes.guess_type(filename)
    if mime is None or not mime.startswith("audio"):
        raise ValidationError("Unsupported audio format. Please upload a valid audio file.")
