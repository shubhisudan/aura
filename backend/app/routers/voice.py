"""Voice assistant pipeline routes."""

import tempfile
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import FileResponse, JSONResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import ConversationHistory
from app.services.llm_agent import LLMAgentService
from app.services.rag_engine import RAGEngine
from app.services.text_to_voice import TextToVoiceService
from app.services.voice_to_text import VoiceToTextService
from app.utils.security import get_current_user
from app.utils.validators import ValidationError, validate_audio_file

router = APIRouter(prefix="/voice", tags=["Voice"])

voice_to_text_service = VoiceToTextService()
text_to_voice_service = TextToVoiceService()
rag_engine = RAGEngine()
llm_service = LLMAgentService(rag_engine=rag_engine)


@router.post("/upload")
async def upload_audio(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        validate_audio_file(file.filename)
    except ValidationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    audio_bytes = await file.read()
    transcript = await voice_to_text_service.transcribe(audio_bytes)
    llm_output = await llm_service.generate(transcript["text"], user_id=current_user.id)
    speech_payload = await text_to_voice_service.synthesize(llm_output["message"])

    history = ConversationHistory(
        user_id=current_user.id,
        channel="voice",
        user_input=transcript["text"],
        assistant_response=llm_output["message"],
        meta_data={"voice_response": speech_payload, "llm": llm_output},
    )
    db.add(history)
    db.commit()

    tmp_dir = Path(tempfile.gettempdir())
    audio_filename = tmp_dir / f"aura-response-{history.id}.mp3"
    audio_filename.write_bytes(b"mock-bytes" if speech_payload["provider"] == "mock" else b"")

    return JSONResponse(
        {
            "transcript": transcript,
            "llm": llm_output,
            "audio": {
                "base64": speech_payload["audio_base64"],
                "download_url": f"/voice/audio/{history.id}",
            },
        }
    )


@router.get("/audio/{history_id}")
async def download_audio(
    history_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    history = (
        db.query(ConversationHistory)
        .filter(ConversationHistory.id == history_id, ConversationHistory.user_id == current_user.id)
        .first()
    )
    if not history:
        raise HTTPException(status_code=404, detail="Audio history not found")
    tmp_dir = Path(tempfile.gettempdir())
    audio_filename = tmp_dir / f"aura-response-{history_id}.mp3"
    if not audio_filename.exists():
        raise HTTPException(status_code=404, detail="Audio file not found")
    return FileResponse(audio_filename, media_type="audio/mpeg", filename=audio_filename.name)
