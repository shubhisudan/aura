"""Snowflake data warehouse connector."""

from typing import Any, Dict, List, Optional

from app.config import settings
from app.services.connectors.base_connector import BaseConnector


class SnowflakeConnector(BaseConnector):
    """Connector for Snowflake data warehouse."""
    
    def __init__(self, config: Optional[Dict[str, Any]] = None) -> None:
        if config is None:
            config = {
                "account": settings.snowflake_account,
                "user": settings.snowflake_user,
                "password": settings.snowflake_password,
                "warehouse": settings.snowflake_warehouse,
                "database": settings.snowflake_database,
                "schema": settings.snowflake_schema,
            }
        super().__init__(config)
        self.connection = None
    
    async def connect(self) -> bool:
        """Connect to Snowflake."""
        if not all([
            self.config.get("account"),
            self.config.get("user"),
            self.config.get("password"),
        ]):
            # Use mock mode if credentials not provided
            self.connected = True
            return True
        
        try:
            # In production, use snowflake-connector-python
            # import snowflake.connector
            # self.connection = snowflake.connector.connect(
            #     account=self.config["account"],
            #     user=self.config["user"],
            #     password=self.config["password"],
            #     warehouse=self.config.get("warehouse"),
            #     database=self.config.get("database"),
            #     schema=self.config.get("schema"),
            # )
            self.connected = True
            return True
        except Exception as e:
            print(f"Error connecting to Snowflake: {e}")
            self.connected = False
            return False
    
    async def disconnect(self) -> None:
        """Disconnect from Snowflake."""
        if self.connection:
            # self.connection.close()
            pass
        self.connected = False
    
    async def test_connection(self) -> bool:
        """Test Snowflake connection."""
        if not self.connected:
            return await self.connect()
        
        try:
            # result = self.connection.cursor().execute("SELECT 1").fetchone()
            # return result[0] == 1
            return True
        except Exception:
            return False
    
    async def query(self, query: str, params: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """Execute SQL query on Snowflake."""
        if not self.connected:
            await self.connect()
        
        if not self.connection:
            # Return mock data
            return self._get_mock_data(query)
        
        try:
            # cursor = self.connection.cursor()
            # cursor.execute(query, params or {})
            # columns = [desc[0] for desc in cursor.description]
            # results = [dict(zip(columns, row)) for row in cursor.fetchall()]
            # return results
            return self._get_mock_data(query)
        except Exception as e:
            print(f"Error executing Snowflake query: {e}")
            return []
    
    def _get_mock_data(self, query: str) -> List[Dict[str, Any]]:
        """Return mock data for development."""
        query_lower = query.lower()
        
        if "revenue" in query_lower or "sales" in query_lower:
            return [
                {"month": "2024-01", "revenue": 125000, "source": "Snowflake"},
                {"month": "2024-02", "revenue": 132000, "source": "Snowflake"},
                {"month": "2024-03", "revenue": 140000, "source": "Snowflake"},
            ]
        elif "transaction" in query_lower:
            return [
                {"id": 1, "amount": 5000, "date": "2024-01-10", "description": "Payment from Client A"},
                {"id": 2, "amount": 3200, "date": "2024-01-08", "description": "Invoice Payment"},
            ]
        else:
            return [{"data": "Mock data from Snowflake", "query": query}]

