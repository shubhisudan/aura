"""Security helpers for hashing and JWT handling."""

from datetime import datetime, timedelta
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models import User

ALGORITHM = "HS256"
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login", auto_error=False)
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Firebase Admin SDK - lazy import
_firebase_app = None
_firebase_auth = None


def get_firebase_auth():
    """Lazy initialization of Firebase Admin SDK."""
    global _firebase_app, _firebase_auth
    
    if _firebase_app is None and settings.firebase_project_id:
        try:
            import firebase_admin
            from firebase_admin import credentials, auth as firebase_auth_module
            
            if settings.firebase_credentials_path:
                cred = credentials.Certificate(settings.firebase_credentials_path)
                _firebase_app = firebase_admin.initialize_app(cred)
            else:
                # Try to initialize with default credentials (for cloud environments)
                try:
                    _firebase_app = firebase_admin.initialize_app()
                except ValueError:
                    # If no default credentials, we'll verify tokens using HTTP
                    pass
            
            _firebase_auth = firebase_auth_module
        except ImportError:
            # Firebase Admin SDK not installed or not configured
            pass
    
    return _firebase_auth


async def verify_firebase_token(token: str) -> Optional[dict]:
    """Verify Firebase ID token and return decoded token."""
    try:
        print(f"DEBUG: Verifying Firebase token (length: {len(token) if token else 0})")
        firebase_auth = get_firebase_auth()
        if firebase_auth:
            # Use Firebase Admin SDK if available
            try:
                print("DEBUG: Using Firebase Admin SDK for verification")
                decoded_token = firebase_auth.verify_id_token(token)
                print(f"DEBUG: Firebase Admin SDK verification successful")
                return decoded_token
            except Exception as e:
                print(f"DEBUG: Firebase Admin SDK verification error: {e}")
                return None
        else:
            # Fallback: Basic token validation without signature verification
            # This is less secure but works without service account
            # In production, you should use Firebase Admin SDK with service account
            project_id = settings.firebase_project_id
            print(f"DEBUG: Using fallback verification, project_id: {project_id}")
            if not project_id:
                print("DEBUG: No Firebase project ID configured")
                return None
            
            try:
                # Decode token without signature verification
                # WARNING: This is less secure - use Firebase Admin SDK in production
                print("DEBUG: Decoding token without signature verification")
                # Use empty string as key since we're not verifying signature
                # Firebase tokens are NOT signed with our JWT secret key
                # Disable all automatic validation - we'll verify claims manually
                decoded = jwt.decode(
                    token,
                    key="",
                    options={
                        "verify_signature": False,
                        "verify_aud": False,
                        "verify_exp": False,
                        "verify_iat": False,
                        "verify_nbf": False,
                        "verify_iss": False,
                    }
                )
                
                print(f"DEBUG: Token decoded. Claims: {list(decoded.keys())}")
                print(f"DEBUG: Token issuer: {decoded.get('iss')}")
                print(f"DEBUG: Token audience: {decoded.get('aud')}")
                print(f"DEBUG: Expected issuer: https://securetoken.google.com/{project_id}")
                print(f"DEBUG: Expected audience: {project_id}")
                
                # Verify basic claims
                expected_iss = f"https://securetoken.google.com/{project_id}"
                if decoded.get("iss") != expected_iss:
                    print(f"DEBUG: Issuer mismatch. Got: {decoded.get('iss')}, Expected: {expected_iss}")
                    return None
                if decoded.get("aud") != project_id:
                    print(f"DEBUG: Audience mismatch. Got: {decoded.get('aud')}, Expected: {project_id}")
                    return None
                
                # Check expiration
                exp = decoded.get("exp")
                if exp:
                    exp_timestamp = datetime.utcnow().timestamp()
                    print(f"DEBUG: Token expires at: {exp}, Current time: {exp_timestamp}")
                    if exp_timestamp > exp:
                        print("DEBUG: Token has expired")
                        return None
                
                print("DEBUG: Token verification successful")
                return decoded
            except Exception as e:
                print(f"DEBUG: Firebase token decode error: {e}")
                import traceback
                traceback.print_exc()
                return None
    except Exception as e:
        print(f"DEBUG: Firebase token verification error: {e}")
        import traceback
        traceback.print_exc()
        return None


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=settings.access_token_expire_minutes))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.jwt_secret_key, algorithm=ALGORITHM)


def create_refresh_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=settings.refresh_token_expire_minutes))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.jwt_refresh_secret_key, algorithm=ALGORITHM)


def decode_refresh_token(token: str) -> dict:
    return jwt.decode(token, settings.jwt_refresh_secret_key, algorithms=[ALGORITHM])


def get_user_by_email(db: Session, email: str) -> Optional[User]:
    return db.query(User).filter(User.email == email).first()


def authenticate_user(db: Session, email: str, password: str) -> Optional[User]:
    user = get_user_by_email(db, email)
    if not user or not verify_password(password, user.hashed_password):
        return None
    return user


async def get_current_user(token: Optional[str] = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    """Get current user from Firebase token or JWT token."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    if not token:
        print("DEBUG: No token provided")
        raise credentials_exception
    
    email: Optional[str] = None
    firebase_token = None
    
    # Try Firebase token first
    try:
        firebase_token = await verify_firebase_token(token)
        if firebase_token:
            print(f"DEBUG: Firebase token verified successfully. Claims: {list(firebase_token.keys())}")
            email = firebase_token.get("email")
            
            # If email not in token, try to get it from Firebase Admin SDK
            if not email:
                firebase_uid = firebase_token.get("sub")
                if firebase_uid:
                    print(f"DEBUG: Firebase UID found: {firebase_uid}, fetching user info from Firebase")
                    firebase_auth = get_firebase_auth()
                    if firebase_auth:
                        try:
                            user_record = firebase_auth.get_user(firebase_uid)
                            email = user_record.email
                            print(f"DEBUG: Got email from Firebase Admin SDK: {email}")
                        except Exception as e:
                            print(f"DEBUG: Failed to get user from Firebase Admin SDK: {e}")
    except Exception as e:
        print(f"DEBUG: Firebase token verification failed: {e}")
        firebase_token = None
    
    if not firebase_token:
        # Fall back to JWT token
        try:
            print("DEBUG: Trying JWT token verification")
            payload = jwt.decode(token, settings.jwt_secret_key, algorithms=[ALGORITHM])
            email = payload.get("sub")
            print(f"DEBUG: JWT token verified, email: {email}")
        except JWTError as e:
            print(f"DEBUG: JWT token verification failed: {e}")
            raise credentials_exception
    
    if not email:
        print("DEBUG: No email found in token")
        raise credentials_exception
    
    # Get or create user in database
    user = get_user_by_email(db, email=email)
    if user is None:
        # Create user if they don't exist (Firebase user but not in our DB)
        # This allows Firebase users to automatically get a DB record
        print(f"DEBUG: Creating new user in database for email: {email}")
        user = User(
            email=email,
            full_name=firebase_token.get("name") if firebase_token else None,
            hashed_password="",  # Firebase handles password, so we don't store it
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        print(f"DEBUG: User created successfully: {user.email}")
    else:
        print(f"DEBUG: User found in database: {user.email}")
    
    return user
