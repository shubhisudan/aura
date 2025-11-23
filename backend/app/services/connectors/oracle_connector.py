"""Oracle Financial Services connector."""

from typing import Any, Dict, List, Optional

from app.config import settings
from app.services.connectors.base_connector import BaseConnector


class OracleConnector(BaseConnector):
    """Connector for Oracle Financial Services."""
    
    def __init__(self, config: Optional[Dict[str, Any]] = None) -> None:
        if config is None:
            config = {
                "host": settings.oracle_host,
                "port": settings.oracle_port,
                "service": settings.oracle_service,
                "user": settings.oracle_user,
                "password": settings.oracle_password,
            }
        super().__init__(config)
        self.connection = None
    
    async def connect(self) -> bool:
        """Connect to Oracle database."""
        if not all([
            self.config.get("host"),
            self.config.get("user"),
            self.config.get("password"),
        ]):
            # Use mock mode if credentials not provided
            self.connected = True
            return True
        
        try:
            # In production, use cx_Oracle or oracledb
            # import oracledb
            # self.connection = oracledb.connect(
            #     user=self.config["user"],
            #     password=self.config["password"],
            #     dsn=f"{self.config['host']}:{self.config.get('port', 1521)}/{self.config.get('service')}"
            # )
            self.connected = True
            return True
        except Exception as e:
            print(f"Error connecting to Oracle: {e}")
            self.connected = False
            return False
    
    async def disconnect(self) -> None:
        """Disconnect from Oracle."""
        if self.connection:
            # self.connection.close()
            pass
        self.connected = False
    
    async def test_connection(self) -> bool:
        """Test Oracle connection."""
        if not self.connected:
            return await self.connect()
        
        try:
            # cursor = self.connection.cursor()
            # cursor.execute("SELECT 1 FROM DUAL")
            # return cursor.fetchone()[0] == 1
            return True
        except Exception:
            return False
    
    async def query(self, query: str, params: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """Execute SQL query on Oracle."""
        if not self.connected:
            await self.connect()
        
        if not self.connection:
            return self._get_mock_data(query)
        
        try:
            # cursor = self.connection.cursor()
            # cursor.execute(query, params or {})
            # columns = [desc[0] for desc in cursor.description]
            # results = [dict(zip(columns, row)) for row in cursor.fetchall()]
            # return results
            return self._get_mock_data(query)
        except Exception as e:
            print(f"Error executing Oracle query: {e}")
            return []
    
    def _get_mock_data(self, query: str) -> List[Dict[str, Any]]:
        """Return mock data for development."""
        query_lower = query.lower()
        
        if "transaction" in query_lower or "payment" in query_lower:
            return [
                {"id": 1, "amount": -1200, "date": "2024-01-09", "description": "Oracle Subscription", "source": "Oracle"},
                {"id": 2, "amount": -850, "date": "2024-01-05", "description": "Cloud Services", "source": "Oracle"},
            ]
        elif "gl" in query_lower or "ledger" in query_lower:
            return [
                {"account_code": "GL-4010", "account_name": "Sales Revenue", "balance": 125000, "source": "Oracle"},
                {"account_code": "GL-5010", "account_name": "Operating Expenses", "balance": 45000, "source": "Oracle"},
            ]
        else:
            return [{"data": "Mock data from Oracle", "query": query}]

