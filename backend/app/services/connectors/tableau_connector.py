"""Tableau BI connector."""

from typing import Any, Dict, List, Optional

from app.config import settings
from app.services.connectors.base_connector import BaseConnector


class TableauConnector(BaseConnector):
    """Connector for Tableau BI platform."""
    
    def __init__(self, config: Optional[Dict[str, Any]] = None) -> None:
        if config is None:
            config = {
                "server": settings.tableau_server,
                "username": settings.tableau_username,
                "password": settings.tableau_password,
                "site": settings.tableau_site,
            }
        super().__init__(config)
        self.server = None
    
    async def connect(self) -> bool:
        """Connect to Tableau Server."""
        if not all([
            self.config.get("server"),
            self.config.get("username"),
            self.config.get("password"),
        ]):
            # Use mock mode if credentials not provided
            self.connected = True
            return True
        
        try:
            # In production, use tableauserverclient
            # import tableauserverclient as TSC
            # self.server = TSC.Server(self.config["server"], use_server_version=True)
            # self.server.auth.sign_in(
            #     TSC.TableauAuth(
            #         self.config["username"],
            #         self.config["password"],
            #         site_id=self.config.get("site", "Default")
            #     )
            # )
            self.connected = True
            return True
        except Exception as e:
            print(f"Error connecting to Tableau: {e}")
            self.connected = False
            return False
    
    async def disconnect(self) -> None:
        """Disconnect from Tableau."""
        if self.server:
            # self.server.auth.sign_out()
            pass
        self.connected = False
    
    async def test_connection(self) -> bool:
        """Test Tableau connection."""
        if not self.connected:
            return await self.connect()
        return True
    
    async def query(self, query: str, params: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """Query Tableau dashboards/workbooks."""
        if not self.connected:
            await self.connect()
        
        if not self.server:
            return self._get_mock_data(query)
        
        try:
            # In production, query Tableau REST API
            # workbooks, pagination_item = self.server.workbooks.get()
            # return [{"name": wb.name, "id": wb.id} for wb in workbooks]
            return self._get_mock_data(query)
        except Exception as e:
            print(f"Error querying Tableau: {e}")
            return []
    
    def _get_mock_data(self, query: str) -> List[Dict[str, Any]]:
        """Return mock data for development."""
        query_lower = query.lower()
        
        if "dashboard" in query_lower:
            return [
                {"name": "Revenue Analytics", "id": "dash-001", "source": "Tableau"},
                {"name": "Expense Analysis", "id": "dash-002", "source": "Tableau"},
                {"name": "Customer Insights", "id": "dash-003", "source": "Tableau"},
            ]
        elif "workbook" in query_lower:
            return [
                {"name": "Financial Reports", "id": "wb-001", "source": "Tableau"},
                {"name": "Sales Dashboard", "id": "wb-002", "source": "Tableau"},
            ]
        else:
            return [{"data": "Mock data from Tableau", "query": query}]

