"""Financial data aggregation layer."""

from __future__ import annotations

from datetime import datetime
from random import uniform
from typing import Any, Dict

import httpx

from app.config import settings


class FinancialDataService:
    BASE_URL = "https://www.alphavantage.co/query"

    def __init__(self) -> None:
        self.settings = settings

    async def _fetch(self, params: Dict[str, str]) -> Dict[str, Any]:
        if self.settings.enable_mock_finance:
            return {"mock": True, "data": params}
        params["apikey"] = self.settings.alpha_vantage_api_key  # type: ignore[arg-type]
        async with httpx.AsyncClient(timeout=15) as client:
            resp = await client.get(self.BASE_URL, params=params)
            resp.raise_for_status()
            return resp.json()

    async def get_stock_quote(self, symbol: str) -> Dict[str, Any]:
        if self.settings.enable_mock_finance:
            price = round(uniform(50, 350), 2)
            return {
                "symbol": symbol.upper(),
                "price": price,
                "day_change": round(uniform(-5, 5), 2),
                "currency": "USD",
                "provider": "mock",
                "updated": datetime.utcnow().isoformat(),
            }
        data = await self._fetch({"function": "GLOBAL_QUOTE", "symbol": symbol})
        return {"symbol": symbol.upper(), "raw": data}

    async def analyze_portfolio(self, positions: list[dict[str, Any]]) -> Dict[str, Any]:
        total = sum(item.get("allocation", 0) for item in positions) or 1
        diversification = len({item.get("sector", "unknown") for item in positions})
        score = min(1.0, diversification / max(5, len(positions)))
        risk_bucket = "moderate" if score > 0.5 else "concentrated"
        return {
            "score": round(score, 2),
            "risk": risk_bucket,
            "suggestions": [
                "Review exposure to single assets",
                "Consider adding defensive ETFs" if risk_bucket == "concentrated" else "Portfolio looks balanced",
            ],
            "positions": positions,
            "provider": "mock" if self.settings.enable_mock_finance else "alphavantage",
        }

    async def get_trend_insights(self) -> Dict[str, Any]:
        if self.settings.enable_mock_finance:
            return {
                "timestamp": datetime.utcnow().isoformat(),
                "headlines": [
                    "Tech stocks rebound as yields ease",
                    "Investors rotate into value plays",
                    "Crypto volatility remains elevated",
                ],
                "macro_score": 0.61,
                "provider": "mock",
            }
        # Combine AlphaVantage + NewsAPI when keys exist.
        return {
            "timestamp": datetime.utcnow().isoformat(),
            "headlines": [],
            "macro_score": None,
            "provider": "alphavantage",
        }
