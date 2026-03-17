#!/usr/bin/env python3
"""
Simple test script to verify AirIQ API endpoints are working
"""

import requests
import json
import time

def test_api_endpoints():
    base_url = "http://127.0.0.1:5000/api"
    
    print("Testing AirIQ Smart City API Endpoints...")
    print("=" * 50)
    
    # Test health endpoint
    try:
        response = requests.get(f"{base_url}/health", timeout=5)
        print(f"✓ Health Check: {response.status_code} - {response.json()}")
    except Exception as e:
        print(f"✗ Health Check Failed: {e}")
    
    # Test realtime data
    try:
        response = requests.get(f"{base_url}/realtime", timeout=5)
        print(f"✓ Realtime Data: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"  - Found {len(data.get('zones', {}))} zones")
            print(f"  - City average AQI: {data.get('city_average', {}).get('aqi', 'N/A')}")
    except Exception as e:
        print(f"✗ Realtime Data Failed: {e}")
    
    # Test predictions
    try:
        payload = {
            "type": "hourly",
            "temperature": 28,
            "humidity": 65,
            "windSpeed": 5,
            "traffic": 50,
            "industrial": 50
        }
        response = requests.post(f"{base_url}/predict", json=payload, timeout=5)
        print(f"✓ Predictions: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"  - Generated {len(data.get('predictions', []))} predictions")
    except Exception as e:
        print(f"✗ Predictions Failed: {e}")
    
    # Test health advisory
    try:
        payload = {
            "aqi": 100,
            "userProfile": {
                "risk_group": "healthy_adult",
                "activity_level": "moderate"
            }
        }
        response = requests.post(f"{base_url}/health/advisory", json=payload, timeout=5)
        print(f"✓ Health Advisory: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"  - Risk level: {data.get('riskLevel', 'N/A')}")
    except Exception as e:
        print(f"✗ Health Advisory Failed: {e}")
    
    # Test digital twin simulation
    try:
        payload = {
            "traffic": 60,
            "industrial": 40,
            "windSpeed": 8,
            "greenCover": 35,
            "temperature": 30
        }
        response = requests.post(f"{base_url}/digital-twin/simulate", json=payload, timeout=5)
        print(f"✓ Digital Twin: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"  - Predicted AQI: {data.get('predicted_aqi', 'N/A')}")
    except Exception as e:
        print(f"✗ Digital Twin Failed: {e}")
    
    # Test clean routes
    try:
        payload = {
            "start": "devanahalli_town",
            "end": "airport_zone"
        }
        response = requests.post(f"{base_url}/routes", json=payload, timeout=5)
        print(f"✓ Clean Routes: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"  - Found {len(data.get('routes', []))} routes")
    except Exception as e:
        print(f"✗ Clean Routes Failed: {e}")
    
    # Test school mode
    try:
        response = requests.get(f"{base_url}/school-mode", timeout=5)
        print(f"✓ School Mode: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"  - School zones: {len(data.get('school_zones', {}))}")
    except Exception as e:
        print(f"✗ School Mode Failed: {e}")
    
    print("\n" + "=" * 50)
    print("API Testing Complete!")
    print("\nTo access the Smart City Dashboard:")
    print("1. Open your web browser")
    print("2. Navigate to: file:///path/to/AirIQ/frontend/index.html")
    print("3. Or use a local web server for better functionality")

if __name__ == "__main__":
    # Wait a moment for server to be ready
    time.sleep(2)
    test_api_endpoints()