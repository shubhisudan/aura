"""Authentication endpoints."""

from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.services.voice_biometrics import VoiceBiometricsService
from app.utils.security import (
    authenticate_user,
    create_access_token,
    create_refresh_token,
    get_current_user,
    get_password_hash,
)
from app.utils.validators import ValidationError, validate_password_strength

router = APIRouter(prefix="/auth", tags=["Authentication"])
voice_biometrics = VoiceBiometricsService()


class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class RefreshRequest(BaseModel):
    refresh_token: str


class VoiceLoginRequest(BaseModel):
    email: EmailStr
    password: str  # Password is still required for two-factor auth


@router.post("/signup", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def signup(payload: SignupRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    try:
        validate_password_strength(payload.password)
    except ValidationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    user = User(email=payload.email, full_name=payload.full_name, hashed_password=get_password_hash(payload.password))
    db.add(user)
    db.commit()
    db.refresh(user)

    access = create_access_token({"sub": user.email})
    refresh = create_refresh_token({"sub": user.email})
    user.refresh_token = refresh
    db.add(user)
    db.commit()
    return TokenResponse(access_token=access, refresh_token=refresh)


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = authenticate_user(db, payload.email, payload.password)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    user.updated_at = datetime.utcnow()
    access = create_access_token({"sub": user.email})
    refresh = create_refresh_token({"sub": user.email})
    user.refresh_token = refresh
    db.add(user)
    db.commit()
    return TokenResponse(access_token=access, refresh_token=refresh)


@router.post("/refresh", response_model=TokenResponse)
def refresh(payload: RefreshRequest, db: Session = Depends(get_db)):
    from app.utils.security import decode_refresh_token

    try:
        decoded = decode_refresh_token(payload.refresh_token)
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=401, detail="Invalid refresh token") from exc
    email = decoded.get("sub")
    if not email:
        raise HTTPException(status_code=401, detail="Invalid refresh token")
    user = db.query(User).filter(User.email == email).first()
    if not user or user.refresh_token != payload.refresh_token:
        raise HTTPException(status_code=401, detail="Token revoked")
    access = create_access_token({"sub": user.email})
    new_refresh = create_refresh_token({"sub": user.email})
    user.refresh_token = new_refresh
    db.add(user)
    db.commit()
    return TokenResponse(access_token=access, refresh_token=new_refresh)


@router.post("/voice/enroll")
async def enroll_voice(
    file: UploadFile = File(...),
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Enroll user's voice for biometric authentication."""
    audio_bytes = await file.read()
    result = await voice_biometrics.enroll_voice(current_user.id, audio_bytes)
    
    if not result.get("success"):
        raise HTTPException(status_code=400, detail=result.get("error", "Enrollment failed"))
    
    return {"message": result["message"], "voiceprint_id": result["voiceprint_id"]}


@router.post("/voice/verify")
async def verify_voice(
    payload: VoiceLoginRequest,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    """Verify voice biometric with password (two-factor authentication)."""
    # First verify password
    user = authenticate_user(db, payload.email, payload.password)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    
    # Then verify voice
    audio_bytes = await file.read()
    
    # Check liveness first
    liveness = await voice_biometrics.detect_liveness(audio_bytes)
    if not liveness.get("is_live"):
        raise HTTPException(status_code=400, detail="Liveness check failed. Please use a live voice recording.")
    
    # Verify voiceprint
    verification = await voice_biometrics.verify_voice(user.id, audio_bytes)
    
    if not verification.get("success"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Voice verification failed. Score: {verification.get('score', 0):.2f}"
        )
    
    # Both password and voice verified - generate tokens
    user.updated_at = datetime.utcnow()
    access = create_access_token({"sub": user.email})
    refresh = create_refresh_token({"sub": user.email})
    user.refresh_token = refresh
    db.add(user)
    db.commit()
    
    return TokenResponse(
        access_token=access,
        refresh_token=refresh,
        token_type="bearer"
    )
