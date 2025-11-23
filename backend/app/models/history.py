"""Conversation history ORM model."""

from datetime import datetime

from sqlalchemy import JSON, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database import Base


class ConversationHistory(Base):
    __tablename__ = "conversation_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    channel = Column(String(50), default="text")
    user_input = Column(Text, nullable=False)
    assistant_response = Column(Text, nullable=False)
    meta_data = Column(JSON, nullable=True)  # Renamed from 'metadata' to avoid SQLAlchemy reserved word
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="history")
