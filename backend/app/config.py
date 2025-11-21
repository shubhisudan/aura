"""Application configuration and runtime flags.

API key guidance:
- OPENAI_API_KEY (required for production voice + LLM). Missing key forces mock
  voice transcription, mock speech synthesis, and lightweight rule-based agent.
- ALPHA_VANTAGE_API_KEY (stocks / indices) and NEWS_API_KEY (macro insights) are
  optional but recommended. Without them, the financial service reverts to cached
  sample data and clearly labels responses as mock.
- SENDGRID_API_KEY enables email notifications. TWILIO keys enable SMS delivery.
  Without either set, notification calls no-op but return acknowledged status.

The backend must boot without any keys. Keep MOCK_PROVIDERS_ENABLED=True to
operate entirely in stub mode during local development.
"""

from functools import lru_cache
from typing import List

from pydantic import BaseModel
from pydantic_settings import BaseSettings


class FeatureToggle(BaseModel):
    feature: str
    enabled: bool = True
    notes: str | None = None


class Settings(BaseSettings):
    app_name: str = "Aura Financial Voice Assistant API"
    environment: str = "development"
    database_url: str = "sqlite:///./aura.db"
    frontend_origin: str | None = None

    jwt_secret_key: str = "change-me"
    jwt_refresh_secret_key: str = "change-me-refresh"
    access_token_expire_minutes: int = 30
    refresh_token_expire_minutes: int = 60 * 24 * 14

    openai_api_key: str | None = None  # Required for real transcription + LLM
    alpha_vantage_api_key: str | None = None  # Needed for live stock + index data
    news_api_key: str | None = None  # Optional macro trend news summaries
    sendgrid_api_key: str | None = None  # Email notifications
    twilio_account_sid: str | None = None  # SMS notifications
    twilio_auth_token: str | None = None
    twilio_from_number: str | None = None

    mock_providers_enabled: bool = True
    feature_toggles: List[FeatureToggle] = [
        FeatureToggle(feature="voice_pipeline", enabled=True, notes="Runs in mock when no OpenAI key"),
        FeatureToggle(feature="notifications", enabled=True, notes="Falls back to noop when SendGrid/Twilio missing"),
        FeatureToggle(feature="financial_live_data", enabled=True, notes="Uses canned data if AlphaVantage missing"),
    ]

    allowed_origins: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ]

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

    @property
    def enable_mock_llm(self) -> bool:
        return self.mock_providers_enabled or not self.openai_api_key

    @property
    def enable_mock_finance(self) -> bool:
        return self.mock_providers_enabled or not self.alpha_vantage_api_key

    @property
    def enable_mock_notifications(self) -> bool:
        return self.mock_providers_enabled or (not self.sendgrid_api_key and not self.twilio_account_sid)


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
