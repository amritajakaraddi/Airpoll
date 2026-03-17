from flask import Flask, jsonify, request
from flask_cors import CORS
import requests
import os
from datetime import datetime, timedelta
import numpy as np
from dotenv import load_dotenv
import logging

load_dotenv()

app = Flask(__name__)
CORS(app)

# Register blueprints
from routes import api
app.register_blueprint(api, url_prefix='/api')

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# API Keys
OPENWEATHER_API_KEY = os.getenv('OPENWEATHER_API_KEY', '')
OPENAQ_API_KEY = os.getenv('OPENAQ_API_KEY', '')

# Cache for API responses
cache = {
    'openaq_data': {'data': None, 'timestamp': None},
    'weather_data': {'data': None, 'timestamp': None}
}

CACHE_DURATION = 300  # 5 minutes

def is_cache_valid(cache_key):
    if cache[cache_key]['data'] is None or cache[cache_key]['timestamp'] is None:
        return False
    return (datetime.now() - cache[cache_key]['timestamp']).seconds < CACHE_DURATION

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'timestamp': datetime.now().isoformat()})

@app.route('/api/air-quality/current', methods=['GET'])
def get_current_air_quality():
    """Get real-time air quality data from OpenAQ"""
    try:
        if is_cache_valid('openaq_data'):
            return jsonify(cache['openaq_data']['data'])
        
        # Get coordinates from request or use default (Delhi, India)
        lat = request.args.get('lat', '28.6139')
        lon = request.args.get('lon', '77.2090')
        
        # OpenAQ API v2
        url = f"https://api.openaq.org/v2/latest"
        params = {
            'coordinates': f"{lat},{lon}",
            'radius': 25000,  # 25km radius
            'limit': 100
        }
        
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        processed_data = process_openaq_data(data)
        
        cache['openaq_data'] = {
            'data': processed_data,
            'timestamp': datetime.now()
        }
        
        return jsonify(processed_data)
    
    except Exception as e:
        logger.error(f"Error fetching OpenAQ data: {str(e)}")
        return jsonify({'error': str(e), 'fallback': get_fallback_air_quality()}), 200

def process_openaq_data(data):
    """Process OpenAQ API response"""
    results = data.get('results', [])
    
    stations = []
    pollutants = {'pm25': [], 'pm10': [], 'no2': [], 'o3': [], 'so2': [], 'co': []}
    
    for result in results:
        measurements = result.get('measurements', [])
        station_data = {
            'location': result.get('location', 'Unknown'),
            'city': result.get('city', 'Unknown'),
            'country': result.get('country', 'Unknown'),
            'coordinates': result.get('coordinates', {}),
            'measurements': {}
        }
        
        for measurement in measurements:
            parameter = measurement.get('parameter', '').lower()
            value = measurement.get('value')
            unit = measurement.get('unit')
            
            if parameter in pollutants and value is not None:
                pollutants[parameter].append(value)
                station_data['measurements'][parameter] = {
                    'value': value,
                    'unit': unit,
                    'lastUpdated': measurement.get('lastUpdated')
                }
        
        if station_data['measurements']:
            stations.append(station_data)
    
    # Calculate averages
    averages = {}
    for pollutant, values in pollutants.items():
        if values:
            averages[pollutant] = round(np.mean(values), 2)
    
    # Calculate AQI
    aqi = calculate_aqi(averages)
    
    return {
        'aqi': aqi,
        'averages': averages,
        'stations': stations[:10],  # Return top 10 stations
        'timestamp': datetime.now().isoformat(),
        'totalStations': len(stations)
    }

def calculate_aqi(pollutants):
    """Calculate AQI based on pollutant concentrations"""
    aqi_values = []
    
    # PM2.5 AQI calculation
    if 'pm25' in pollutants:
        pm25 = pollutants['pm25']
        if pm25 <= 12.0:
            aqi_pm25 = (50 / 12.0) * pm25
        elif pm25 <= 35.4:
            aqi_pm25 = 50 + ((100 - 50) / (35.4 - 12.1)) * (pm25 - 12.1)
        elif pm25 <= 55.4:
            aqi_pm25 = 100 + ((150 - 100) / (55.4 - 35.5)) * (pm25 - 35.5)
        elif pm25 <= 150.4:
            aqi_pm25 = 150 + ((200 - 150) / (150.4 - 55.5)) * (pm25 - 55.5)
        elif pm25 <= 250.4:
            aqi_pm25 = 200 + ((300 - 200) / (250.4 - 150.5)) * (pm25 - 150.5)
        else:
            aqi_pm25 = 300 + ((500 - 300) / (500.4 - 250.5)) * (pm25 - 250.5)
        aqi_values.append(aqi_pm25)
    
    # PM10 AQI calculation
    if 'pm10' in pollutants:
        pm10 = pollutants['pm10']
        if pm10 <= 54:
            aqi_pm10 = (50 / 54) * pm10
        elif pm10 <= 154:
            aqi_pm10 = 50 + ((100 - 50) / (154 - 55)) * (pm10 - 55)
        elif pm10 <= 254:
            aqi_pm10 = 100 + ((150 - 100) / (254 - 155)) * (pm10 - 155)
        elif pm10 <= 354:
            aqi_pm10 = 150 + ((200 - 150) / (354 - 255)) * (pm10 - 255)
        else:
            aqi_pm10 = 200 + ((300 - 200) / (604 - 355)) * (pm10 - 355)
        aqi_values.append(aqi_pm10)
    
    if aqi_values:
        return {
            'value': int(max(aqi_values)),
            'category': get_aqi_category(int(max(aqi_values))),
            'color': get_aqi_color(int(max(aqi_values)))
        }
    
    return {'value': 0, 'category': 'Unknown', 'color': '#gray'}

def get_aqi_category(aqi):
    if aqi <= 50:
        return 'Good'
    elif aqi <= 100:
        return 'Moderate'
    elif aqi <= 150:
        return 'Unhealthy for Sensitive Groups'
    elif aqi <= 200:
        return 'Unhealthy'
    elif aqi <= 300:
        return 'Very Unhealthy'
    else:
        return 'Hazardous'

def get_aqi_color(aqi):
    if aqi <= 50:
        return '#00e400'
    elif aqi <= 100:
        return '#ffff00'
    elif aqi <= 150:
        return '#ff7e00'
    elif aqi <= 200:
        return '#ff0000'
    elif aqi <= 300:
        return '#8f3f97'
    else:
        return '#7e0023'

def get_fallback_air_quality():
    """Fallback data when API is unavailable"""
    return {
        'aqi': {'value': 95, 'category': 'Moderate', 'color': '#ffff00'},
        'averages': {'pm25': 35.5, 'pm10': 65.2, 'no2': 42.1, 'o3': 55.3},
        'stations': [],
        'timestamp': datetime.now().isoformat(),
        'totalStations': 0,
        'note': 'Using fallback data - API unavailable'
    }

@app.route('/api/weather/current', methods=['GET'])
def get_current_weather():
    """Get weather data from OpenWeather API"""
    try:
        if is_cache_valid('weather_data'):
            return jsonify(cache['weather_data']['data'])
        
        lat = request.args.get('lat', '28.6139')
        lon = request.args.get('lon', '77.2090')
        
        if not OPENWEATHER_API_KEY:
            return jsonify(get_fallback_weather())
        
        url = f"https://api.openweathermap.org/data/2.5/weather"
        params = {
            'lat': lat,
            'lon': lon,
            'appid': OPENWEATHER_API_KEY,
            'units': 'metric'
        }
        
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        processed_data = {
            'temperature': data['main']['temp'],
            'humidity': data['main']['humidity'],
            'pressure': data['main']['pressure'],
            'windSpeed': data['wind']['speed'],
            'windDirection': data['wind'].get('deg', 0),
            'description': data['weather'][0]['description'],
            'icon': data['weather'][0]['icon'],
            'timestamp': datetime.now().isoformat()
        }
        
        cache['weather_data'] = {
            'data': processed_data,
            'timestamp': datetime.now()
        }
        
        return jsonify(processed_data)
    
    except Exception as e:
        logger.error(f"Error fetching weather data: {str(e)}")
        return jsonify(get_fallback_weather()), 200

def get_fallback_weather():
    """Fallback weather data"""
    return {
        'temperature': 28.5,
        'humidity': 65,
        'pressure': 1013,
        'windSpeed': 3.5,
        'windDirection': 180,
        'description': 'partly cloudy',
        'icon': '02d',
        'timestamp': datetime.now().isoformat(),
        'note': 'Using fallback data'
    }

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
