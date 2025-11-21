"""User profile helper functions."""

import json
from typing import Any, Dict

from sqlalchemy.orm import Session

from app.models import User


class UserProfileService:
    def __init__(self) -> None:
        ...

    def get_preferences(self, user: User) -> Dict[str, Any]:
        if not user.preferences:
            return {}
        try:
            return json.loads(user.preferences)
        except json.JSONDecodeError:
            return {}

    def update_preferences(self, db: Session, user: User, preferences: Dict[str, Any]) -> User:
        user.preferences = json.dumps(preferences)
        db.add(user)
        db.commit()
        db.refresh(user)
        return user
