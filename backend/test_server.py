"""
Unit tests for Countdown Timer API
Tests cover critical business logic:
1. Timer creation with validation
2. Timer retrieval and filtering
3. AI timer generation
4. Timer deletion and persistence
5. Error handling
"""

import pytest
from fastapi.testclient import TestClient
from datetime import datetime, timedelta, timezone
from backend.server import app, timers_store, Timer, TimerCustomization, TimerTargeting

client = TestClient(app)

class TestTimerCreation:
    """Test timer creation endpoint"""
    
    def test_create_timer_success(self):
        """Test successful timer creation with valid data"""
        payload = {
            "shopId": "test-shop",
            "name": "Test Timer",
            "type": "evergreen",
            "duration": 3600,
            "headline": "Test Headline",
            "subtext": "Test Sub",
            "isActive": True
        }
        response = client.post("/api/timers", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "Test Timer"
        assert data["type"] == "evergreen"
        assert data["id"] is not None
    
    def test_create_timer_missing_required_fields(self):
        """Test timer creation fails without required fields"""
        payload = {
            "shopId": "test-shop",
            # Missing required 'name' field
            "type": "evergreen"
        }
        response = client.post("/api/timers", json=payload)
        assert response.status_code == 422  # Validation error
    
    def test_create_fixed_timer_with_dates(self):
        """Test fixed timer with start/end dates"""
        start = datetime.now(timezone.utc).isoformat()
        end = (datetime.now(timezone.utc) + timedelta(hours=24)).isoformat()
        
        payload = {
            "shopId": "test-shop",
            "name": "Flash Sale",
            "type": "fixed",
            "startDate": start,
            "endDate": end,
            "headline": "Flash Sale!",
            "isActive": True
        }
        response = client.post("/api/timers", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data["type"] == "fixed"
        assert data["startDate"] is not None


class TestTimerRetrieval:
    """Test timer retrieval endpoints"""
    
    def test_get_timers_by_shop(self):
        """Test retrieving timers for a specific shop"""
        # Create a timer first
        payload = {
            "shopId": "shop-123",
            "name": "Test Timer",
            "type": "evergreen",
            "duration": 3600,
            "headline": "Test",
            "isActive": True
        }
        client.post("/api/timers", json=payload)
        
        # Retrieve timers for that shop
        response = client.get("/api/timers?shopId=shop-123")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
    
    def test_get_timers_missing_shop_id(self):
        """Test that shop_id parameter is required"""
        response = client.get("/api/timers")
        assert response.status_code == 400
    
    def test_get_single_timer(self):
        """Test retrieving a single timer by ID"""
        # Create a timer
        payload = {
            "shopId": "test-shop",
            "name": "Single Timer",
            "type": "evergreen",
            "duration": 3600,
            "headline": "Test",
            "isActive": True
        }
        create_response = client.post("/api/timers", json=payload)
        timer_id = create_response.json()["id"]
        
        # Retrieve it
        response = client.get(f"/api/timers/{timer_id}")
        assert response.status_code == 200
        assert response.json()["id"] == timer_id


class TestAIGeneration:
    """Test AI-assisted timer generation"""
    
    def test_generate_ai_timer(self):
        """Test AI generates valid timer configuration"""
        payload = {
            "shop_id": "test-shop",
            "product_title": "Winter Jacket",
            "collection_title": "Winter Sale",
            "intent": "Create urgent promotion timer"
        }
        response = client.post("/api/timers/generate-ai", json=payload)
        assert response.status_code == 200
        data = response.json()
        
        # Verify response structure
        assert "timer_data" in data
        timer_data = data["timer_data"]
        assert "name" in timer_data
        assert "type" in timer_data
        assert "headline" in timer_data
    
    def test_generate_ai_missing_product_title(self):
        """Test AI endpoint handles missing required field gracefully"""
        payload = {
            "shop_id": "test-shop",
            # Missing product_title
            "intent": "Create timer"
        }
        response = client.post("/api/timers/generate-ai", json=payload)
        # Should still return 200 with fallback data
        assert response.status_code == 200


class TestTimerDeletion:
    """Test timer deletion"""
    
    def test_delete_timer(self):
        """Test successful timer deletion"""
        # Create a timer
        payload = {
            "shopId": "test-shop",
            "name": "Delete Me",
            "type": "evergreen",
            "duration": 3600,
            "headline": "Test",
            "isActive": True
        }
        create_response = client.post("/api/timers", json=payload)
        timer_id = create_response.json()["id"]
        
        # Delete it
        response = client.delete(f"/api/timers/{timer_id}")
        assert response.status_code == 200
        assert response.json()["status"] == "deleted"
        
        # Verify it's gone
        get_response = client.get(f"/api/timers/{timer_id}")
        assert get_response.status_code == 404
    
    def test_delete_nonexistent_timer(self):
        """Test deletion of non-existent timer returns 404"""
        response = client.delete("/api/timers/nonexistent-id")
        assert response.status_code == 404


# Run tests with: python -m pytest backend/test_server.py -v
if __name__ == "__main__":
    pytest.main([__file__, "-v"])
