"""Authentication endpoints."""

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.utils.security import (
    authenticate_user,
    create_access_token,
    create_refresh_token,
    get_password_hash,
)
from app.utils.validators import ValidationError, validate_password_strength

router = APIRouter(prefix="/auth", tags=["Authentication"])


class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str | None = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class RefreshRequest(BaseModel):
    refresh_token: str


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
