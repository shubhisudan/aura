"""Financial data endpoints."""

from typing import Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from app.services.financial_data import FinancialDataService
from app.utils.security import get_current_user

router = APIRouter(tags=["Finance"])
service = FinancialDataService()


class PortfolioPosition(BaseModel):
    symbol: str
    allocation: float
    sector: Optional[str] = None


class PortfolioRequest(BaseModel):
    positions: list[PortfolioPosition]


@router.get("/stocks/{symbol}")
async def get_stock(symbol: str, current_user=Depends(get_current_user)):
    return await service.get_stock_quote(symbol)


@router.post("/portfolio/analyze")
async def analyze_portfolio(payload: PortfolioRequest, current_user=Depends(get_current_user)):
    formatted = [pos.dict() for pos in payload.positions]
    return await service.analyze_portfolio(formatted)


@router.get("/insights/trends")
async def insights(current_user=Depends(get_current_user)):
    return await service.get_trend_insights()
