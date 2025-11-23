"""Chat endpoints for text requests."""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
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
    session_id: Optional[str] = None


@router.post("/message")
async def send_message(payload: ChatRequest, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    """Handle chat message requests."""
    print(f"📨 Received chat message from user {current_user.id}: {payload.message[:100]}...")
    print(f"📨 Session ID: {payload.session_id}")
    
    try:
        # Generate LLM response
        print(f"🤖 Calling LLM service with message: {payload.message[:100]}...")
        llm_output = await llm_service.generate(payload.message, user_id=current_user.id)
        print(f"✅ LLM response received: {llm_output.get('message', '')[:100]}...")
        print(f"✅ LLM actions count: {len(llm_output.get('actions', []))}")
        print(f"✅ LLM using mock: {llm_output.get('mock', False)}")
        
        # Save to history
        history = ConversationHistory(
            user_id=current_user.id,
            channel="text",
            user_input=payload.message,
            assistant_response=llm_output["message"],
            meta_data={"session_id": payload.session_id, "llm": llm_output},
        )
        db.add(history)
        db.commit()
        db.refresh(history)
        
        print(f"✅ Chat history saved with ID: {history.id}")
        
        return {
            "message": llm_output["message"],
            "actions": llm_output["actions"],
            "history_id": history.id
        }
    except Exception as e:
        print(f"❌ Error processing chat message: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error processing chat message: {str(e)}")
