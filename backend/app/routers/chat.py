"""Chat endpoints for text requests."""

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import ConversationHistory
from app.services.llm_agent import LLMAgentService
from app.utils.security import get_current_user

router = APIRouter(prefix="/chat", tags=["Chat"])
llm_service = LLMAgentService()


class ChatRequest(BaseModel):
    message: str
    session_id: str | None = None


@router.post("/message")
async def send_message(payload: ChatRequest, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    llm_output = await llm_service.generate(payload.message)
    history = ConversationHistory(
        user_id=current_user.id,
        channel="text",
        user_input=payload.message,
        assistant_response=llm_output["message"],
        metadata={"session_id": payload.session_id, "llm": llm_output},
    )
    db.add(history)
    db.commit()
    return {"message": llm_output["message"], "actions": llm_output["actions"], "history_id": history.id}
