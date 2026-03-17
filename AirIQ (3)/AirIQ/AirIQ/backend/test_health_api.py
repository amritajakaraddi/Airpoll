#!/usr/bin/env python3
"""
Test script for Health Advisor API endpoints
"""

import requests
import json

def test_health_endpoints():
    base_url = "http://localhost:5000/api"
    
    print("=== Testing Health Advisor API Endpoints ===\n")
    
    # Test data
    test_data = {
        "aqi": 150,
        "userProfile": {
            "risk_group": "asthma",
            "activity_level": "moderate"
        }
    }
    
    # Test health advisory endpoint
    print("1. Testing /health/advisory endpoint:")
    try:
        response = requests.post(f"{base_url}/health/advisory", json=test_data, timeout=5)
        if response.status_code == 200:
            data = response.json()
            print(f"✓ Success: AQI {data['aqi']}, Category: {data['category']}")
            print(f"  Risk Level: {data['riskLevel']}")
            print(f"  Mask Required: {data['maskRecommendation']['required']}")
        else:
            print(f"✗ Error: {response.status_code}")
    except requests.exceptions.ConnectionError:
        print("✗ Server not running. Start with: python app.py")
    except Exception as e:
        print(f"✗ Error: {e}")
    
    print()
    
    # Test exposure risk endpoint
    print("2. Testing /health/exposure-risk endpoint:")
    exposure_data = {
        "distance": 10,
        "duration": 30,
        "avgAqi": 140,
        "transportMode": "walking",
        "userProfile": {
            "risk_group": "elderly"
        }
    }
    
    try:
        response = requests.post(f"{base_url}/health/exposure-risk", json=exposure_data, timeout=5)
        if response.status_code == 200:
            data = response.json()
            print(f"✓ Success: Exposure Score {data['exposureScore']}")
            print(f"  Risk Level: {data['riskLevel']}")
            print(f"  Transport Mode: {data['transportMode']}")
        else:
            print(f"✗ Error: {response.status_code}")
    except requests.exceptions.ConnectionError:
        print("✗ Server not running. Start with: python app.py")
    except Exception as e:
        print(f"✗ Error: {e}")
    
    print("\n=== API Test Complete ===")
    print("\nTo start the server, run: python app.py")
    print("Then run this test again to verify the endpoints work.")

if __name__ == "__main__":
    test_health_endpoints()