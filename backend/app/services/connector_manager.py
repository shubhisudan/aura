"""Manager for all data connectors."""

from typing import Any, Dict, List, Optional

from app.services.connectors import (
    OracleConnector,
    RazorpayConnector,
    SnowflakeConnector,
    TableauConnector,
)


class ConnectorManager:
    """Manages all data connectors and provides unified query interface."""
    
    def __init__(self) -> None:
        self.snowflake = SnowflakeConnector()
        self.tableau = TableauConnector()
        self.oracle = OracleConnector()
        self.razorpay = RazorpayConnector()
        self._connectors = {
            "snowflake": self.snowflake,
            "tableau": self.tableau,
            "oracle": self.oracle,
            "razorpay": self.razorpay,
        }
    
    async def initialize_all(self) -> Dict[str, bool]:
        """Initialize all connectors."""
        results = {}
        for name, connector in self._connectors.items():
            try:
                results[name] = await connector.connect()
            except Exception as e:
                print(f"Error initializing {name} connector: {e}")
                results[name] = False
        return results
    
    async def query_all(self, query: str, sources: Optional[List[str]] = None) -> Dict[str, List[Dict[str, Any]]]:
        """Query multiple connectors and aggregate results."""
        if sources is None:
            sources = list(self._connectors.keys())
        
        results = {}
        for source in sources:
            if source in self._connectors:
                try:
                    connector = self._connectors[source]
                    results[source] = await connector.query(query)
                except Exception as e:
                    print(f"Error querying {source}: {e}")
                    results[source] = []
        
        return results
    
    async def get_transactions(self, limit: int = 10) -> List[Dict[str, Any]]:
        """Get transactions from all payment sources."""
        all_transactions = []
        
        # Get from Razorpay
        razorpay_txs = await self.razorpay.query("payments", {"count": limit})
        for tx in razorpay_txs:
            tx["source"] = "Razorpay"
            all_transactions.append(tx)
        
        # Get from Oracle
        oracle_txs = await self.oracle.query("SELECT * FROM transactions ORDER BY date DESC LIMIT ?", {"limit": limit})
        for tx in oracle_txs:
            tx["source"] = "Oracle"
            all_transactions.append(tx)
        
        # Sort by date (most recent first)
        # Handle different date formats safely
        def get_sort_key(tx):
            # Try created_at first
            created = tx.get("created_at")
            if created:
                # If it's a timestamp (int), return it
                if isinstance(created, (int, float)):
                    return created
                # If it's a string, try to parse it
                try:
                    from datetime import datetime
                    return datetime.fromisoformat(str(created).replace('Z', '+00:00')).timestamp()
                except:
                    pass
            
            # Try date field
            date = tx.get("date")
            if date:
                if isinstance(date, (int, float)):
                    return date
                try:
                    from datetime import datetime
                    return datetime.fromisoformat(str(date).replace('Z', '+00:00')).timestamp()
                except:
                    pass
            
            # Default to 0 if no valid date found
            return 0
        
        all_transactions.sort(key=get_sort_key, reverse=True)
        return all_transactions[:limit]
    
    async def get_financial_summary(self) -> Dict[str, Any]:
        """Get aggregated financial summary from all sources."""
        summary = {
            "revenue": 0,
            "expenses": 0,
            "transactions": [],
            "sources": {}
        }
        
        # Get revenue from Snowflake
        revenue_data = await self.snowflake.query("SELECT SUM(revenue) as total FROM revenue WHERE month >= DATE_SUB(NOW(), INTERVAL 1 MONTH)")
        if revenue_data:
            summary["revenue"] = revenue_data[0].get("total", 0)
            summary["sources"]["revenue"] = "Snowflake"
        
        # Get expenses from Oracle
        expense_data = await self.oracle.query("SELECT SUM(amount) as total FROM expenses WHERE month >= ADD_MONTHS(SYSDATE, -1)")
        if expense_data:
            summary["expenses"] = expense_data[0].get("total", 0)
            summary["sources"]["expenses"] = "Oracle"
        
        # Get recent transactions
        summary["transactions"] = await self.get_transactions(limit=5)
        
        return summary

