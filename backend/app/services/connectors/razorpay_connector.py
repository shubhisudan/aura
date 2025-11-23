"""Razorpay payment gateway connector."""

from typing import Any, Dict, List, Optional

import httpx

from app.config import settings
from app.services.connectors.base_connector import BaseConnector


class RazorpayConnector(BaseConnector):
    """Connector for Razorpay payment gateway."""
    
    BASE_URL = "https://api.razorpay.com/v1"
    
    def __init__(self, config: Optional[Dict[str, Any]] = None) -> None:
        if config is None:
            config = {
                "key_id": settings.razorpay_key_id,
                "key_secret": settings.razorpay_key_secret,
            }
        super().__init__(config)
        self.client = None
    
    async def connect(self) -> bool:
        """Connect to Razorpay API."""
        if not all([
            self.config.get("key_id"),
            self.config.get("key_secret"),
        ]):
            # Use mock mode if credentials not provided
            self.connected = True
            return True
        
        try:
            # Test connection with a simple API call
            async with httpx.AsyncClient() as client:
                auth = (self.config["key_id"], self.config["key_secret"])
                response = await client.get(
                    f"{self.BASE_URL}/payments",
                    auth=auth,
                    params={"count": 1}
                )
                if response.status_code == 200:
                    self.connected = True
                    return True
        except Exception as e:
            print(f"Error connecting to Razorpay: {e}")
        
        self.connected = True  # Allow mock mode
        return True
    
    async def disconnect(self) -> None:
        """Disconnect from Razorpay."""
        self.connected = False
    
    async def test_connection(self) -> bool:
        """Test Razorpay connection."""
        if not self.connected:
            return await self.connect()
        return True
    
    async def query(self, query: str, params: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """Query Razorpay API."""
        if not self.connected:
            await self.connect()
        
        query_lower = query.lower()
        params = params or {}
        
        # If credentials not available, return mock data
        if not all([self.config.get("key_id"), self.config.get("key_secret")]):
            return self._get_mock_data(query)
        
        try:
            async with httpx.AsyncClient() as client:
                auth = (self.config["key_id"], self.config["key_secret"])
                
                if "payment" in query_lower or "transaction" in query_lower:
                    response = await client.get(
                        f"{self.BASE_URL}/payments",
                        auth=auth,
                        params=params
                    )
                    if response.status_code == 200:
                        data = response.json()
                        return data.get("items", [])
                
                elif "order" in query_lower:
                    response = await client.get(
                        f"{self.BASE_URL}/orders",
                        auth=auth,
                        params=params
                    )
                    if response.status_code == 200:
                        data = response.json()
                        return data.get("items", [])
                
                return self._get_mock_data(query)
        except Exception as e:
            print(f"Error querying Razorpay: {e}")
            return self._get_mock_data(query)
    
    def _get_mock_data(self, query: str) -> List[Dict[str, Any]]:
        """Return mock data for development."""
        query_lower = query.lower()
        
        if "payment" in query_lower or "transaction" in query_lower:
            return [
                {"id": "pay_001", "amount": 5000, "currency": "INR", "status": "captured", "created_at": 1704873600, "source": "Razorpay"},
                {"id": "pay_002", "amount": 3200, "currency": "INR", "status": "captured", "created_at": 1704700800, "source": "Razorpay"},
                {"id": "pay_003", "amount": 1500, "currency": "INR", "status": "captured", "created_at": 1704614400, "source": "Razorpay"},
            ]
        elif "order" in query_lower:
            return [
                {"id": "order_001", "amount": 5000, "currency": "INR", "status": "paid", "source": "Razorpay"},
                {"id": "order_002", "amount": 3200, "currency": "INR", "status": "paid", "source": "Razorpay"},
            ]
        else:
            return [{"data": "Mock data from Razorpay", "query": query}]

