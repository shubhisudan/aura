"""Dashboard data endpoints."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.connector_manager import ConnectorManager
from app.utils.security import get_current_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

connector_manager = ConnectorManager()


@router.get("/transactions")
async def get_transactions(
    limit: int = 10,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get transactions from all connected sources."""
    transactions = await connector_manager.get_transactions(limit=limit)
    return {"transactions": transactions, "count": len(transactions)}


@router.get("/summary")
async def get_financial_summary(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get aggregated financial summary."""
    summary = await connector_manager.get_financial_summary()
    return summary


@router.get("/stocks/{symbol}")
async def get_stock_quote(
    symbol: str,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get stock quote."""
    from app.services.financial_data import FinancialDataService
    
    financial_service = FinancialDataService()
    quote = await financial_service.get_stock_quote(symbol)
    return quote


@router.get("/portfolio")
async def get_portfolio_analysis(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get portfolio analysis."""
    from app.services.financial_data import FinancialDataService
    
    financial_service = FinancialDataService()
    # Mock positions for now - in production, get from user's portfolio
    positions = [
        {"symbol": "AAPL", "allocation": 0.4, "sector": "Technology"},
        {"symbol": "GOOGL", "allocation": 0.3, "sector": "Technology"},
        {"symbol": "MSFT", "allocation": 0.3, "sector": "Technology"},
    ]
    analysis = await financial_service.analyze_portfolio(positions)
    return analysis


@router.get("/connectors/status")
async def get_connector_status(
    current_user=Depends(get_current_user),
):
    """Get status of all connectors."""
    status = {}
    for name, connector in connector_manager._connectors.items():
        status[name] = {
            "connected": connector.is_connected(),
            "name": name,
        }
    return {"connectors": status}

