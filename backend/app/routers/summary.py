"""Summary + history endpoints."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import ConversationHistory
from app.utils.security import get_current_user

router = APIRouter(prefix="/summary", tags=["Summary"])


@router.get("/history")
def conversation_history(limit: int = 20, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    records = (
        db.query(ConversationHistory)
        .filter(ConversationHistory.user_id == current_user.id)
        .order_by(ConversationHistory.created_at.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "id": record.id,
            "prompt": record.user_input,
            "response": record.assistant_response,
            "channel": record.channel,
            "created_at": record.created_at,
        }
        for record in records
    ]
