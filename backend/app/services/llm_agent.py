"""LLM agent with lightweight reasoning + tool dispatch."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Dict, List

from app.config import settings
from app.services.financial_data import FinancialDataService


@dataclass
class AgentAction:
    name: str
    input: Dict[str, Any]
    result: Dict[str, Any]


class LLMAgentService:
    def __init__(self, financial_service: FinancialDataService | None = None) -> None:
        self.settings = settings
        self.financial_service = financial_service or FinancialDataService()

    async def generate(self, prompt: str) -> Dict[str, Any]:
        actions: List[AgentAction] = []
        summary = prompt
        lower = prompt.lower()

        if "stock" in lower:
            symbol = self._extract_symbol(prompt)
            if symbol:
                quote = await self.financial_service.get_stock_quote(symbol)
                actions.append(AgentAction(name="stock_lookup", input={"symbol": symbol}, result=quote))
                summary = f"{symbol.upper()} is currently {quote.get('price')} {quote.get('currency', 'USD')}"
        elif "risk" in lower or "portfolio" in lower:
            actions.append(
                AgentAction(
                    name="risk_assessment",
                    input={"prompt": prompt},
                    result={"score": 0.58, "recommendation": "Consider diversifying into fixed income."},
                )
            )
            summary = "Your risk posture is moderate. Diversify further to reduce drawdowns."
        elif "expense" in lower:
            summary = "Categorized your recent expenses into needs vs wants to improve savings."
            actions.append(
                AgentAction(
                    name="expense_advisor",
                    input={"prompt": prompt},
                    result={"categories": ["Housing", "Utilities", "Dining"], "tip": "Automate savings transfers."},
                )
            )
        else:
            summary = "Here is a general financial insight based on your query."

        return {
            "message": summary,
            "actions": [action.__dict__ for action in actions],
            "mock": self.settings.enable_mock_llm,
        }

    def _extract_symbol(self, text: str) -> str | None:
        tokens = [token.strip(".,!?") for token in text.upper().split()]
        for token in tokens:
            if token.isalpha() and 2 <= len(token) <= 5:
                return token
        return None
