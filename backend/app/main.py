"""FastAPI entrypoint for Aura backend."""

from typing import Dict, List

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.routers import auth, chat, dashboard, stocks, summary, voice

Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.app_name, version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins in development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

app.include_router(auth.router)
app.include_router(voice.router)
app.include_router(dashboard.router)
app.include_router(stocks.router)
app.include_router(summary.router)
app.include_router(chat.router)


@app.get("/health", tags=["Utility"])
async def healthcheck() -> Dict[str, str]:
    return {"status": "ok", "environment": settings.environment}


active_connections: List[WebSocket] = []


@app.websocket("/ws/chat")
async def chat_socket(websocket: WebSocket):
    await websocket.accept()
    active_connections.append(websocket)
    try:
        while True:
            message = await websocket.receive_text()
            await websocket.send_text(f"Aura mock stream: {message}")
    except WebSocketDisconnect:
        active_connections.remove(websocket)
