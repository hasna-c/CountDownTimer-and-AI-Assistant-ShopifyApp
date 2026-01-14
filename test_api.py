#!/usr/bin/env python3.12
"""
Test the Countdown Timer API
"""
import subprocess
import sys
import time
import requests
import json

def test_api():
    # Start backend in subprocess
    print("Starting backend server...")
    proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "backend.server:app", "--port", "8000"],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE
    )
    
    try:
        time.sleep(3)
        
        # Test health
        print("\n1. Testing /health endpoint...")
        r = requests.get("http://localhost:8000/health", timeout=5)
        print(f"   Status: {r.status_code}")
        print(f"   Response: {json.dumps(r.json(), indent=2)}")
        
        # Test API root
        print("\n2. Testing /api/ endpoint...")
        r = requests.get("http://localhost:8000/api/", timeout=5)
        print(f"   Status: {r.status_code}")
        print(f"   Response: {json.dumps(r.json(), indent=2)}")
        
        # Test create timer
        print("\n3. Testing POST /api/timers...")
        timer_data = {
            "shopId": "demo-shop",
            "name": "Test Timer",
            "type": "evergreen",
            "duration": 86400,
            "headline": "Limited Time!",
            "subtext": "Hurry up",
            "isActive": True
        }
        r = requests.post("http://localhost:8000/api/timers", json=timer_data, timeout=5)
        print(f"   Status: {r.status_code}")
        timer = r.json()
        print(f"   Created Timer ID: {timer.get('id')}")
        
        # Test get timers
        print("\n4. Testing GET /api/timers?shop_id=demo-shop...")
        r = requests.get("http://localhost:8000/api/timers", params={"shop_id": "demo-shop"}, timeout=5)
        print(f"   Status: {r.status_code}")
        print(f"   Found {len(r.json())} timers")
        
        # Test AI timer generation
        print("\n5. Testing POST /api/timers/generate-ai...")
        ai_request = {
            "shop_id": "demo-shop",
            "product_title": "Test Product",
            "intent": "Create flash sale urgency"
        }
        r = requests.post("http://localhost:8000/api/timers/generate-ai", json=ai_request, timeout=5)
        print(f"   Status: {r.status_code}")
        print(f"   Response: {json.dumps(r.json(), indent=2)}")
        
        print("\n✓ All tests passed!")
        return 0
        
    except Exception as e:
        print(f"\n Test failed: {e}")
        return 1
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except:
            proc.kill()

if __name__ == "__main__":
    sys.exit(test_api())
