"""Notification adapters for email and SMS."""

from typing import Dict

from app.config import settings


class NotificationService:
    def __init__(self) -> None:
        self.settings = settings

    async def send_email(self, to_email: str, subject: str, body: str) -> Dict[str, str]:
        if self.settings.enable_mock_notifications:
            return {"status": "mock-sent", "channel": "email", "to": to_email}
        # Integrate SendGrid or another provider here using SENDGRID_API_KEY.
        return {"status": "queued", "channel": "email", "to": to_email}

    async def send_sms(self, to_number: str, body: str) -> Dict[str, str]:
        if self.settings.enable_mock_notifications:
            return {"status": "mock-sent", "channel": "sms", "to": to_number}
        # Integrate Twilio using TWILIO credentials.
        return {"status": "queued", "channel": "sms", "to": to_number}
