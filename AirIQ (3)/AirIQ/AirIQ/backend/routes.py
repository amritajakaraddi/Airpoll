from flask import Blueprint, jsonify, request
from prediction import predictor
from digital_twin import DigitalTwin
from health_advisor import HealthAdvisor
import numpy as np
from datetime import datetime, timedelta
import random

api = Blueprint('api', __name__)

digital_twin = DigitalTwin()
health_advisor = HealthAdvisor()

# Devanahalli area coordinates and zones
DEVANAHALLI_ZONES = {
    'devanahalli_town': {'lat': 13.2475, 'lon': 77.7139, 'name': 'Devanahalli Town'},
    'airport_zone': {'lat': 13.1986, 'lon': 77.7066, 'name': 'Kempegowda Airport Zone'},
    'industrial_zone': {'lat': 13.2650, 'lon': 77.7300, 'name': 'Industrial Zone'},
    'residential_area': {'lat': 13.2300, 'lon': 77.7000, 'name': 'Residential Area'},
    'highway_junction': {'lat': 13.2200, 'lon': 77.7200, 'name': 'NH44 Highway Junction'}
}

@api.route('/predict/hourly', methods=['POST'])
def predict_hourly():
    """Predict pollution for next 24 hours"""
    try:
        data = request.json
        current_conditions = {
            'temperature': data.get('temperature', 28),
            'humidity': data.get('humidity', 65),
            'windSpeed': data.get('windSpeed', 5),
            'traffic': data.get('traffic', 50),
            'industrial': data.get('industrial', 50)
        }
        
        predictions = predictor.predict_hourly(current_conditions, hours=24)
        return jsonify({'predictions': predictions, 'success': True})
    
    except Exception as e:
        return jsonify({'error': str(e), 'success': False}), 400

@api.route('/predict/daily', methods=['POST'])
def predict_daily():
    """Predict pollution for next 7 days"""
    try:
        data = request.json
        current_conditions = {
            'temperature': data.get('temperature', 28),
            'humidity': data.get('humidity', 65),
            'windSpeed': data.get('windSpeed', 5),
            'traffic': data.get('traffic', 50),
            'industrial': data.get('industrial', 50)
        }
        
        predictions = predictor.predict_daily(current_conditions, days=7)
        return jsonify({'predictions': predictions, 'success': True})
    
    except Exception as e:
        return jsonify({'error': str(e), 'success': False}), 400

@api.route('/digital-twin/simulate', methods=['POST'])
def simulate_digital_twin():
    """Simulate city changes"""
    try:
        data = request.json
        result = digital_twin.simulate(
            traffic_level=data.get('traffic', 50),
            industrial_activity=data.get('industrial', 50),
            wind_speed=data.get('windSpeed', 5),
            green_cover=data.get('greenCover', 30),
            temperature=data.get('temperature', 28)
        )
        return jsonify(result)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@api.route('/health/advisory', methods=['POST'])
def get_health_advisory():
    """Get comprehensive health recommendations based on AQI and user profile"""
    try:
        data = request.json
        aqi = data.get('aqi', 100)
        user_profile = data.get('userProfile', {})
        
        advisory = health_advisor.get_advisory(aqi, user_profile)
        return jsonify(advisory)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@api.route('/health/forecast', methods=['POST'])
def get_health_forecast():
    """Get daily health forecast based on predicted AQI values"""
    try:
        data = request.json
        daily_predictions = data.get('dailyPredictions', [])
        user_profile = data.get('userProfile', {})
        
        forecast = health_advisor.get_daily_health_forecast(daily_predictions, user_profile)
        return jsonify(forecast)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@api.route('/health/exposure-risk', methods=['POST'])
def calculate_exposure_risk():
    """Calculate personal exposure risk based on travel patterns"""
    try:
        data = request.json
        travel_data = {
            'distance': data.get('distance', 10),
            'duration': data.get('duration', 30),
            'avgAqi': data.get('avgAqi', 100),
            'transportMode': data.get('transportMode', 'car')
        }
        user_profile = data.get('userProfile', {})
        
        risk_assessment = health_advisor.calculate_exposure_risk(travel_data, user_profile)
        return jsonify(risk_assessment)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@api.route('/realtime', methods=['GET'])
def get_realtime_data():
    """Get real-time air quality data for Devanahalli area"""
    try:
        # Simulate real-time data for different zones
        zones_data = {}
        
        for zone_id, zone_info in DEVANAHALLI_ZONES.items():
            base_aqi = {
                'devanahalli_town': 95,
                'airport_zone': 130,
                'industrial_zone': 150,
                'residential_area': 70,
                'highway_junction': 120
            }
            
            # Add some random variation
            aqi = base_aqi[zone_id] + random.randint(-10, 15)
            
            zones_data[zone_id] = {
                'zone_name': zone_info['name'],
                'coordinates': {'lat': zone_info['lat'], 'lon': zone_info['lon']},
                'aqi': max(0, min(500, aqi)),
                'category': _get_aqi_category(aqi),
                'color': _get_aqi_color(aqi),
                'pollutants': {
                    'pm25': round(aqi * 0.35 + random.uniform(-5, 5), 1),
                    'pm10': round(aqi * 0.65 + random.uniform(-8, 8), 1),
                    'no2': round(aqi * 0.42 + random.uniform(-6, 6), 1),
                    'o3': round(aqi * 0.55 + random.uniform(-7, 7), 1)
                },
                'weather': {
                    'temperature': round(28 + random.uniform(-3, 5), 1),
                    'humidity': round(65 + random.uniform(-10, 15)),
                    'windSpeed': round(5 + random.uniform(-2, 8), 1),
                    'pressure': round(1013 + random.uniform(-5, 5))
                },
                'timestamp': datetime.now().isoformat()
            }
        
        return jsonify({
            'zones': zones_data,
            'city_average': {
                'aqi': round(np.mean([zone['aqi'] for zone in zones_data.values()])),
                'category': _get_aqi_category(round(np.mean([zone['aqi'] for zone in zones_data.values()])))
            },
            'last_updated': datetime.now().isoformat()
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@api.route('/predict', methods=['POST'])
def get_predictions():
    """Get AI pollution predictions"""
    try:
        data = request.json
        forecast_type = data.get('type', 'hourly')  # hourly, daily, weekly
        
        current_conditions = {
            'temperature': data.get('temperature', 28),
            'humidity': data.get('humidity', 65),
            'windSpeed': data.get('windSpeed', 5),
            'traffic': data.get('traffic', 50),
            'industrial': data.get('industrial', 50)
        }
        
        if forecast_type == 'hourly':
            predictions = predictor.predict_hourly(current_conditions, hours=24)
        elif forecast_type == 'daily':
            predictions = predictor.predict_daily(current_conditions, days=7)
        else:  # weekly
            predictions = predictor.predict_daily(current_conditions, days=7)
        
        # Add AI insights
        avg_aqi = np.mean([p.get('aqi', 100) for p in predictions])
        trend = 'improving' if predictions[-1].get('aqi', 100) < predictions[0].get('aqi', 100) else 'worsening'
        
        ai_insights = {
            'trend': trend,
            'average_aqi': round(avg_aqi),
            'peak_pollution_time': '08:00-10:00 and 18:00-20:00',
            'recommendations': _get_ai_recommendations(avg_aqi, trend)
        }
        
        return jsonify({
            'predictions': predictions,
            'ai_insights': ai_insights,
            'forecast_type': forecast_type,
            'generated_at': datetime.now().isoformat()
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@api.route('/routes', methods=['POST'])
def get_clean_routes():
    """Get clean air route recommendations"""
    try:
        data = request.json
        start_zone = data.get('start', 'devanahalli_town')
        end_zone = data.get('end', 'airport_zone')
        
        # Sample routes with exposure scores
        routes = [
            {
                'id': 'route_a',
                'name': 'Airport Road (Direct)',
                'distance': 8.5,
                'duration': 15,
                'exposure_score': 6,
                'aqi_average': 110,
                'coordinates': [
                    [13.2475, 77.7139],  # Devanahalli
                    [13.2300, 77.7100],  # Intermediate
                    [13.1986, 77.7066]   # Airport
                ],
                'pollution_level': 'moderate',
                'recommended': True
            },
            {
                'id': 'route_b',
                'name': 'NH44 Highway',
                'distance': 12.2,
                'duration': 18,
                'exposure_score': 9,
                'aqi_average': 145,
                'coordinates': [
                    [13.2475, 77.7139],  # Devanahalli
                    [13.2200, 77.7200],  # Highway Junction
                    [13.2000, 77.7150],  # Highway stretch
                    [13.1986, 77.7066]   # Airport
                ],
                'pollution_level': 'high',
                'recommended': False
            },
            {
                'id': 'route_c',
                'name': 'Green Corridor',
                'distance': 10.8,
                'duration': 22,
                'exposure_score': 4,
                'aqi_average': 85,
                'coordinates': [
                    [13.2475, 77.7139],  # Devanahalli
                    [13.2400, 77.7050],  # Green area
                    [13.2250, 77.7000],  # Park route
                    [13.2100, 77.7030],  # Residential
                    [13.1986, 77.7066]   # Airport
                ],
                'pollution_level': 'low',
                'recommended': True
            }
        ]
        
        # Sort by exposure score (lower is better)
        routes.sort(key=lambda x: x['exposure_score'])
        
        return jsonify({
            'routes': routes,
            'recommendation': routes[0],
            'start_zone': DEVANAHALLI_ZONES.get(start_zone, {}),
            'end_zone': DEVANAHALLI_ZONES.get(end_zone, {}),
            'generated_at': datetime.now().isoformat()
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@api.route('/school-mode', methods=['GET'])
def get_school_mode_data():
    """Get school safety mode data"""
    try:
        # Get current AQI for school zones
        school_zones = ['residential_area', 'devanahalli_town']
        school_data = {}
        
        for zone in school_zones:
            zone_info = DEVANAHALLI_ZONES[zone]
            aqi = random.randint(60, 180)
            
            school_data[zone] = {
                'zone_name': zone_info['name'],
                'aqi': aqi,
                'outdoor_safe': aqi <= 100,
                'sports_allowed': aqi <= 150,
                'mask_required': aqi > 150,
                'ventilation_advice': _get_ventilation_advice(aqi),
                'alerts': _get_school_alerts(aqi)
            }
        
        return jsonify({
            'school_zones': school_data,
            'general_advisory': _get_school_general_advisory(),
            'last_updated': datetime.now().isoformat()
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def _get_aqi_category(aqi):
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

def _get_aqi_color(aqi):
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

def _get_ai_recommendations(avg_aqi, trend):
    recommendations = []
    
    if avg_aqi > 150:
        recommendations.extend([
            "Implement odd-even vehicle scheme",
            "Increase public transport frequency",
            "Restrict construction activities during peak hours"
        ])
    elif avg_aqi > 100:
        recommendations.extend([
            "Promote carpooling and public transport",
            "Monitor industrial emissions",
            "Increase green cover in high-traffic areas"
        ])
    
    if trend == 'worsening':
        recommendations.append("Deploy air purification systems in public areas")
    
    return recommendations

def _get_ventilation_advice(aqi):
    if aqi <= 50:
        return 'Open windows for fresh air circulation'
    elif aqi <= 100:
        return 'Moderate ventilation with air filtration'
    elif aqi <= 150:
        return 'Keep windows closed, use air purifiers'
    else:
        return 'Seal windows, use HEPA filtration systems'

def _get_school_alerts(aqi):
    alerts = []
    
    if aqi <= 50:
        alerts.append('✓ Perfect conditions for all outdoor activities')
    elif aqi <= 100:
        alerts.append('⚠ Monitor sensitive students during outdoor activities')
    elif aqi <= 150:
        alerts.append('⚠ Limit outdoor activities for sensitive students')
        alerts.append('⚠ Consider postponing sports events')
    else:
        alerts.append('🚫 Cancel all outdoor activities')
        alerts.append('🚫 Keep all students indoors')
        alerts.append('🚫 Consider early dismissal if AQI worsens')
    
    return alerts

def _get_school_general_advisory():
    return {
        'morning_check': 'Check AQI levels before school starts',
        'activity_planning': 'Plan indoor alternatives for high pollution days',
        'health_monitoring': 'Monitor students with respiratory conditions',
        'communication': 'Inform parents about air quality conditions'
    }
def recommend_green_zones():
    """Recommend locations for tree planting"""
    try:
        data = request.json
        hotspots = data.get('hotspots', [])
        
        recommendations = []
        priority_areas = [
            {'name': 'Highway Junction', 'type': 'traffic', 'priority': 'high'},
            {'name': 'Industrial Road', 'type': 'industrial', 'priority': 'high'},
            {'name': 'Bus Stand Area', 'type': 'traffic', 'priority': 'medium'},
            {'name': 'Market District', 'type': 'commercial', 'priority': 'medium'},
            {'name': 'Residential Zone', 'type': 'residential', 'priority': 'low'}
        ]
        
        for area in priority_areas:
            reduction = np.random.randint(15, 35)
            recommendations.append({
                'location': area['name'],
                'type': area['type'],
                'priority': area['priority'],
                'estimatedReduction': f"{reduction}%",
                'treesNeeded': np.random.randint(50, 200),
                'cost': f"${np.random.randint(5000, 20000)}"
            })
        
        return jsonify({'recommendations': recommendations, 'success': True})
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@api.route('/routes/compare', methods=['POST'])
def compare_routes():
    """Compare pollution exposure for different routes"""
    try:
        data = request.json
        routes = data.get('routes', [])
        
        route_comparisons = []
        for i, route in enumerate(routes):
            exposure_score = np.random.randint(4, 10)
            avg_aqi = np.random.randint(60, 180)
            
            route_comparisons.append({
                'routeId': i + 1,
                'name': route.get('name', f'Route {i + 1}'),
                'exposureScore': exposure_score,
                'avgAqi': avg_aqi,
                'distance': route.get('distance', np.random.randint(5, 15)),
                'duration': route.get('duration', np.random.randint(15, 45)),
                'recommendation': 'Recommended' if exposure_score <= 6 else 'Not Recommended'
            })
        
        # Sort by exposure score
        route_comparisons.sort(key=lambda x: x['exposureScore'])
        
        return jsonify({'routes': route_comparisons, 'success': True})
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@api.route('/school/status', methods=['POST'])
def get_school_status():
    """Get school outdoor activity recommendations"""
    try:
        data = request.json
        aqi = data.get('aqi', 100)
        
        status = {
            'aqi': aqi,
            'outdoorSafe': aqi <= 100,
            'sportsAllowed': aqi <= 150,
            'maskRequired': aqi > 150,
            'ventilationAdvice': '',
            'alerts': []
        }
        
        if aqi <= 50:
            status['ventilationAdvice'] = 'Open windows for fresh air'
            status['alerts'].append('✓ Perfect conditions for outdoor activities')
        elif aqi <= 100:
            status['ventilationAdvice'] = 'Moderate ventilation recommended'
            status['alerts'].append('✓ Outdoor activities allowed with caution')
        elif aqi <= 150:
            status['ventilationAdvice'] = 'Keep windows closed, use air purifiers'
            status['alerts'].append('⚠ Limit outdoor activities for sensitive students')
        elif aqi <= 200:
            status['ventilationAdvice'] = 'Keep windows closed, air purifiers essential'
            status['alerts'].append('⚠ Cancel outdoor sports')
            status['alerts'].append('⚠ Keep sensitive students indoors')
        else:
            status['ventilationAdvice'] = 'Seal windows, use HEPA filters'
            status['alerts'].append('🚫 All outdoor activities cancelled')
            status['alerts'].append('🚫 Consider school closure')
        
        return jsonify(status)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@api.route('/story/generate', methods=['POST'])
def generate_pollution_story():
    """Generate human-readable pollution story"""
    try:
        data = request.json
        current_aqi = data.get('currentAqi', 100)
        previous_aqi = data.get('previousAqi', 90)
        weather = data.get('weather', {})
        
        change = current_aqi - previous_aqi
        change_percent = abs(int((change / previous_aqi) * 100)) if previous_aqi > 0 else 0
        
        story = ""
        
        if change > 10:
            story = f"⚠ Pollution increased today by {change_percent}% "
        elif change < -10:
            story = f"✓ Good news! Pollution decreased by {change_percent}% "
        else:
            story = f"Pollution levels remain stable "
        
        # Add reasons
        reasons = []
        if weather.get('windSpeed', 5) < 3:
            reasons.append("low wind speed")
        if weather.get('humidity', 60) > 75:
            reasons.append("high humidity trapping pollutants")
        if weather.get('temperature', 25) > 32:
            reasons.append("high temperature")
        
        if reasons:
            story += f"due to {', '.join(reasons)}. "
        else:
            story += "with favorable weather conditions. "
        
        # Add PM2.5 info
        pm25 = data.get('pm25', current_aqi * 0.35)
        story += f"PM2.5 levels are at {pm25:.1f} µg/m³. "
        
        # Add recommendation
        if current_aqi <= 50:
            story += "Air quality is good for all outdoor activities."
        elif current_aqi <= 100:
            story += "Sensitive individuals should consider limiting prolonged outdoor activities."
        elif current_aqi <= 150:
            story += "Everyone should reduce prolonged outdoor exertion."
        else:
            story += "Avoid outdoor activities and stay indoors."
        
        return jsonify({
            'story': story,
            'sentiment': 'positive' if change < 0 else 'negative' if change > 10 else 'neutral',
            'timestamp': data.get('timestamp')
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@api.route('/twin/zones', methods=['GET'])
def get_3d_twin_zones():
    """Get 3D digital twin zone data with enhanced details"""
    try:
        zones_data = {}
        
        # Enhanced zone data for 3D visualization
        zone_configs = {
            'airport': {
                'name': 'Airport Zone',
                'center': {'x': 80, 'z': -50},
                'base_aqi': 132,
                'type': 'transportation',
                'buildings': 3,
                'area_km2': 15.2
            },
            'residential': {
                'name': 'Residential Area', 
                'center': {'x': -80, 'z': 50},
                'base_aqi': 95,
                'type': 'residential',
                'buildings': 15,
                'area_km2': 8.5
            },
            'industrial': {
                'name': 'Industrial Zone',
                'center': {'x': 120, 'z': 80}, 
                'base_aqi': 168,
                'type': 'industrial',
                'buildings': 8,
                'area_km2': 12.3
            }
        }
        
        for zone_id, config in zone_configs.items():
            # Add realistic variation
            aqi_variation = random.randint(-15, 20)
            current_aqi = max(20, min(300, config['base_aqi'] + aqi_variation))
            
            zones_data[zone_id] = {
                'name': config['name'],
                'center': config['center'],
                'aqi': current_aqi,
                'category': _get_aqi_category(current_aqi),
                'color': _get_aqi_color(current_aqi),
                'type': config['type'],
                'buildings_count': config['buildings'],
                'area_km2': config['area_km2'],
                'pollutants': {
                    'pm25': round(current_aqi * 0.4 + random.uniform(-5, 5), 1),
                    'pm10': round(current_aqi * 0.7 + random.uniform(-8, 8), 1),
                    'no2': round(current_aqi * 0.45 + random.uniform(-6, 6), 1),
                    'o3': round(current_aqi * 0.6 + random.uniform(-7, 7), 1),
                    'co': round(current_aqi * 0.3 + random.uniform(-3, 3), 1)
                },
                'weather': {
                    'temperature': round(28 + random.uniform(-3, 5), 1),
                    'humidity': round(65 + random.uniform(-10, 15)),
                    'windSpeed': round(5 + random.uniform(-2, 8), 1),
                    'windDirection': random.choice(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']),
                    'pressure': round(1013 + random.uniform(-5, 5))
                },
                'forecast': {
                    'next_hour': current_aqi + random.randint(-5, 8),
                    'next_6_hours': current_aqi + random.randint(-10, 15),
                    'next_24_hours': current_aqi + random.randint(-20, 25)
                },
                'emission_sources': _get_emission_sources(zone_id),
                'last_updated': datetime.now().isoformat()
            }
        
        return jsonify({
            'zones': zones_data,
            'city_overview': {
                'total_zones': len(zones_data),
                'avg_aqi': round(np.mean([zone['aqi'] for zone in zones_data.values()])),
                'high_pollution_zones': len([z for z in zones_data.values() if z['aqi'] > 150]),
                'wind_pattern': {
                    'dominant_direction': 'NE',
                    'average_speed': round(np.mean([z['weather']['windSpeed'] for z in zones_data.values()]), 1)
                }
            },
            'timestamp': datetime.now().isoformat()
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@api.route('/twin/simulate', methods=['POST'])
def simulate_3d_twin():
    """Advanced 3D twin simulation with parameter effects"""
    try:
        data = request.json
        
        # Simulation parameters
        traffic_level = data.get('traffic', 50)
        industrial_activity = data.get('industrial', 30)
        wind_speed = data.get('wind', 40)
        green_cover = data.get('green', 60)
        
        # Calculate effects on each zone
        simulation_results = {}
        
        base_values = {
            'airport': 132,
            'residential': 95, 
            'industrial': 168
        }
        
        for zone_id, base_aqi in base_values.items():
            # Calculate new AQI based on parameters
            traffic_factor = traffic_level / 50  # 1.0 = baseline
            industrial_factor = industrial_activity / 30
            wind_factor = wind_speed / 40
            green_factor = green_cover / 60
            
            new_aqi = base_aqi
            
            # Apply traffic effects
            new_aqi *= (0.7 + traffic_factor * 0.6)
            
            # Apply industrial effects (stronger on industrial zones)
            if zone_id == 'industrial':
                new_aqi *= (0.5 + industrial_factor * 1.0)
            else:
                new_aqi *= (0.8 + industrial_factor * 0.4)
            
            # Apply wind effects (disperses pollution)
            new_aqi *= (1.5 - wind_factor * 0.5)
            
            # Apply green cover effects
            new_aqi *= (1.3 - green_factor * 0.3)
            
            # Ensure reasonable bounds
            new_aqi = max(20, min(300, round(new_aqi)))
            
            simulation_results[zone_id] = {
                'original_aqi': base_aqi,
                'simulated_aqi': new_aqi,
                'change': new_aqi - base_aqi,
                'change_percent': round(((new_aqi - base_aqi) / base_aqi) * 100, 1),
                'category': _get_aqi_category(new_aqi),
                'color': _get_aqi_color(new_aqi)
            }
        
        # Calculate overall city impact
        avg_change = np.mean([result['change'] for result in simulation_results.values()])
        
        return jsonify({
            'simulation_results': simulation_results,
            'parameters': {
                'traffic': traffic_level,
                'industrial': industrial_activity,
                'wind': wind_speed,
                'green': green_cover
            },
            'city_impact': {
                'average_change': round(avg_change, 1),
                'trend': 'improving' if avg_change < -5 else 'worsening' if avg_change > 5 else 'stable',
                'affected_zones': len([r for r in simulation_results.values() if abs(r['change']) > 10])
            },
            'recommendations': _get_simulation_recommendations(simulation_results, {
                'traffic': traffic_level,
                'industrial': industrial_activity, 
                'wind': wind_speed,
                'green': green_cover
            }),
            'timestamp': datetime.now().isoformat()
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@api.route('/twin/wind', methods=['GET'])
def get_wind_data():
    """Get current wind data for particle flow visualization"""
    try:
        # Simulate realistic wind patterns
        wind_directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
        wind_angles = [0, 45, 90, 135, 180, 225, 270, 315]
        
        current_direction_idx = random.randint(0, len(wind_directions) - 1)
        
        wind_data = {
            'direction': wind_directions[current_direction_idx],
            'angle': wind_angles[current_direction_idx],
            'speed_kmh': round(5 + random.uniform(-2, 10), 1),
            'speed_ms': round((5 + random.uniform(-2, 10)) / 3.6, 1),
            'gusts_kmh': round(8 + random.uniform(-3, 15), 1),
            'stability': random.choice(['stable', 'variable', 'gusty']),
            'forecast': {
                'next_hour': {
                    'direction': random.choice(wind_directions),
                    'speed_kmh': round(5 + random.uniform(-2, 10), 1)
                },
                'next_6_hours': {
                    'direction': random.choice(wind_directions),
                    'speed_kmh': round(5 + random.uniform(-2, 10), 1)
                }
            },
            'pollution_dispersion': {
                'effectiveness': 'high' if 5 + random.uniform(-2, 10) > 8 else 'moderate' if 5 + random.uniform(-2, 10) > 4 else 'low',
                'direction_vector': {
                    'x': round(np.cos(np.radians(wind_angles[current_direction_idx])), 2),
                    'z': round(np.sin(np.radians(wind_angles[current_direction_idx])), 2)
                }
            },
            'timestamp': datetime.now().isoformat()
        }
        
        return jsonify(wind_data)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@api.route('/twin/particles', methods=['GET'])
def get_particle_data():
    """Get particle emission data for 3D visualization"""
    try:
        particle_sources = []
        
        # Airport emissions
        particle_sources.append({
            'id': 'airport_main',
            'name': 'Airport Terminal',
            'position': {'x': 80, 'y': 15, 'z': -50},
            'intensity': random.randint(120, 150),
            'type': 'transportation',
            'particle_count': random.randint(800, 1200),
            'emission_rate': random.randint(50, 80),
            'color': '#ff6b35'
        })
        
        # Industrial emissions
        for i in range(3):
            particle_sources.append({
                'id': f'industrial_{i+1}',
                'name': f'Industrial Stack {i+1}',
                'position': {
                    'x': 120 + random.randint(-20, 20),
                    'y': random.randint(25, 40),
                    'z': 80 + random.randint(-15, 15)
                },
                'intensity': random.randint(150, 200),
                'type': 'industrial',
                'particle_count': random.randint(1000, 1500),
                'emission_rate': random.randint(80, 120),
                'color': '#ff0000'
            })
        
        # Traffic emissions
        particle_sources.append({
            'id': 'highway_traffic',
            'name': 'Highway Traffic',
            'position': {'x': 0, 'y': 3, 'z': 0},
            'intensity': random.randint(90, 130),
            'type': 'traffic',
            'particle_count': random.randint(600, 900),
            'emission_rate': random.randint(40, 70),
            'color': '#ffaa00'
        })
        
        return jsonify({
            'particle_sources': particle_sources,
            'total_sources': len(particle_sources),
            'total_particles': sum([source['particle_count'] for source in particle_sources]),
            'wind_effect': {
                'dispersion_rate': random.uniform(0.3, 0.8),
                'drift_speed': random.uniform(1.0, 3.0)
            },
            'timestamp': datetime.now().isoformat()
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def _get_emission_sources(zone_id):
    """Get emission sources for each zone"""
    sources = {
        'airport': [
            {'type': 'aircraft', 'contribution': 60},
            {'type': 'ground_vehicles', 'contribution': 25},
            {'type': 'auxiliary_power', 'contribution': 15}
        ],
        'residential': [
            {'type': 'vehicle_traffic', 'contribution': 45},
            {'type': 'heating_cooking', 'contribution': 30},
            {'type': 'construction', 'contribution': 25}
        ],
        'industrial': [
            {'type': 'manufacturing', 'contribution': 50},
            {'type': 'heavy_vehicles', 'contribution': 30},
            {'type': 'waste_processing', 'contribution': 20}
        ]
    }
    
    return sources.get(zone_id, [])

def _get_simulation_recommendations(results, parameters):
    """Generate recommendations based on simulation results"""
    recommendations = []
    
    # Check if any zone has high pollution
    high_pollution_zones = [zone for zone, data in results.items() if data['simulated_aqi'] > 150]
    
    if high_pollution_zones:
        recommendations.append(f"High pollution detected in {', '.join(high_pollution_zones)}. Consider immediate intervention.")
    
    # Parameter-specific recommendations
    if parameters['traffic'] > 70:
        recommendations.append("High traffic levels detected. Implement traffic management measures.")
    
    if parameters['industrial'] > 60:
        recommendations.append("Industrial activity is high. Monitor emission compliance.")
    
    if parameters['wind'] < 30:
        recommendations.append("Low wind conditions. Pollution may accumulate. Increase monitoring.")
    
    if parameters['green'] < 40:
        recommendations.append("Low green cover. Consider urban forestry initiatives.")
    
    # Positive recommendations
    if parameters['green'] > 80:
        recommendations.append("Excellent green cover is helping reduce pollution levels.")
    
    if parameters['wind'] > 70:
        recommendations.append("Strong winds are effectively dispersing pollutants.")
    
    return recommendations

@api.route('/ncet/campus-data', methods=['GET'])
def get_ncet_campus_data():
    """Get NCET campus building data with air quality information"""
    try:
        # NCET Campus building data
        campus_buildings = {
            'academic_block': {
                'name': 'NCET Main Academic Block',
                'type': 'academic',
                'capacity': 2000,
                'floors': 4,
                'departments': ['CSE', 'ECE', 'ME', 'CE'],
                'coordinates': {'lat': 13.2858, 'lng': 77.7270},
                'base_aqi': 85,
                'current_aqi': 85 + random.randint(-10, 15),
                'pollution_sources': ['vehicle_emissions', 'construction_dust']
            },
            'management_block': {
                'name': 'Management Studies Block',
                'type': 'academic',
                'capacity': 500,
                'floors': 3,
                'departments': ['MBA', 'Administration'],
                'coordinates': {'lat': 13.2860, 'lng': 77.7268},
                'base_aqi': 75,
                'current_aqi': 75 + random.randint(-8, 12),
                'pollution_sources': ['vehicle_emissions']
            },
            'admission_block': {
                'name': 'Admission Block',
                'type': 'administrative',
                'capacity': 200,
                'floors': 2,
                'departments': ['Admissions', 'Finance'],
                'coordinates': {'lat': 13.2856, 'lng': 77.7272},
                'base_aqi': 90,
                'current_aqi': 90 + random.randint(-12, 18),
                'pollution_sources': ['vehicle_emissions', 'road_dust']
            },
            'hostel': {
                'name': 'Student Hostel',
                'type': 'residential',
                'capacity': 800,
                'floors': 5,
                'departments': ['Student Housing'],
                'coordinates': {'lat': 13.2854, 'lng': 77.7266},
                'base_aqi': 95,
                'current_aqi': 95 + random.randint(-10, 20),
                'pollution_sources': ['cooking_emissions', 'generator_exhaust']
            },
            'sports_ground': {
                'name': 'Sports Ground Pavilion',
                'type': 'sports',
                'capacity': 1000,
                'floors': 1,
                'departments': ['Sports', 'Physical Education'],
                'coordinates': {'lat': 13.2862, 'lng': 77.7274},
                'base_aqi': 65,
                'current_aqi': 65 + random.randint(-8, 15),
                'pollution_sources': ['dust_from_activities']
            },
            'security_post': {
                'name': 'Security Check Post',
                'type': 'security',
                'capacity': 10,
                'floors': 1,
                'departments': ['Security'],
                'coordinates': {'lat': 13.2859, 'lng': 77.7275},
                'base_aqi': 100,
                'current_aqi': 100 + random.randint(-15, 25),
                'pollution_sources': ['vehicle_emissions', 'road_dust']
            }
        }
        
        # Add detailed data for each building
        for building_id, building in campus_buildings.items():
            current_aqi = building['current_aqi']
            
            building.update({
                'pm25': round(current_aqi * 0.4 + random.uniform(-3, 3), 1),
                'pm10': round(current_aqi * 0.7 + random.uniform(-5, 5), 1),
                'no2': round(current_aqi * 0.45 + random.uniform(-4, 4), 1),
                'o3': round(current_aqi * 0.6 + random.uniform(-6, 6), 1),
                'temperature': round(28 + random.uniform(-2, 4), 1),
                'humidity': round(65 + random.uniform(-8, 12)),
                'wind_speed': round(5 + random.uniform(-2, 6), 1),
                'category': _get_aqi_category(current_aqi),
                'color': _get_aqi_color(current_aqi),
                'health_risk': _get_campus_health_risk(current_aqi),
                'recommendations': _get_campus_recommendations(building),
                'last_updated': datetime.now().isoformat()
            })
        
        # Calculate campus statistics
        all_aqis = [building['current_aqi'] for building in campus_buildings.values()]
        campus_stats = {
            'total_buildings': len(campus_buildings),
            'average_aqi': round(np.mean(all_aqis)),
            'max_aqi': max(all_aqis),
            'min_aqi': min(all_aqis),
            'high_pollution_count': len([aqi for aqi in all_aqis if aqi > 150]),
            'moderate_pollution_count': len([aqi for aqi in all_aqis if 100 < aqi <= 150]),
            'good_air_quality_count': len([aqi for aqi in all_aqis if aqi <= 100]),
            'total_capacity': sum([building['capacity'] for building in campus_buildings.values()]),
            'campus_center': {'lat': 13.2858, 'lng': 77.7270}
        }
        
        return jsonify({
            'campus_name': 'Nagarjuna College of Engineering and Technology',
            'buildings': campus_buildings,
            'statistics': campus_stats,
            'timestamp': datetime.now().isoformat()
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@api.route('/ncet/simulate-campus', methods=['POST'])
def simulate_ncet_campus():
    """Simulate NCET campus air quality based on various factors"""
    try:
        data = request.json
        
        # Campus simulation parameters
        traffic_level = data.get('traffic', 40)
        construction_activity = data.get('construction', 20)
        wind_speed = data.get('wind', 50)
        green_cover = data.get('green', 75)
        
        # Base AQI values for NCET buildings
        base_values = {
            'academic_block': 85,
            'management_block': 75,
            'admission_block': 90,
            'hostel': 95,
            'sports_ground': 65,
            'security_post': 100
        }
        
        simulation_results = {}
        
        for building_id, base_aqi in base_values.items():
            # Calculate effects
            traffic_factor = traffic_level / 40  # 1.0 = baseline
            construction_factor = construction_activity / 20
            wind_factor = wind_speed / 50
            green_factor = green_cover / 75
            
            new_aqi = base_aqi
            
            # Apply traffic effects (affects all buildings)
            new_aqi *= (0.8 + traffic_factor * 0.4)
            
            # Apply construction effects (campus-wide impact)
            new_aqi *= (0.9 + construction_factor * 0.3)
            
            # Apply wind effects (disperses pollution)
            new_aqi *= (1.3 - wind_factor * 0.3)
            
            # Apply green cover effects (campus has good green cover)
            new_aqi *= (1.2 - green_factor * 0.2)
            
            # Building-specific factors
            if building_id == 'security_post':
                # More affected by traffic due to entrance location
                new_aqi *= (1.0 + traffic_factor * 0.2)
            elif building_id == 'sports_ground':
                # Benefits more from wind and green cover
                new_aqi *= (1.1 - wind_factor * 0.15)
                new_aqi *= (1.1 - green_factor * 0.15)
            elif building_id == 'hostel':
                # Affected by cooking and other residential activities
                new_aqi *= 1.05
            
            # Ensure reasonable bounds
            new_aqi = max(20, min(250, round(new_aqi)))
            
            simulation_results[building_id] = {
                'original_aqi': base_aqi,
                'simulated_aqi': new_aqi,
                'change': new_aqi - base_aqi,
                'change_percent': round(((new_aqi - base_aqi) / base_aqi) * 100, 1),
                'category': _get_aqi_category(new_aqi),
                'color': _get_aqi_color(new_aqi),
                'health_risk': _get_campus_health_risk(new_aqi)
            }
        
        # Calculate campus-wide impact
        avg_change = np.mean([result['change'] for result in simulation_results.values()])
        
        return jsonify({
            'simulation_results': simulation_results,
            'parameters': {
                'traffic': traffic_level,
                'construction': construction_activity,
                'wind': wind_speed,
                'green': green_cover
            },
            'campus_impact': {
                'average_change': round(avg_change, 1),
                'trend': 'improving' if avg_change < -3 else 'worsening' if avg_change > 3 else 'stable',
                'affected_buildings': len([r for r in simulation_results.values() if abs(r['change']) > 5])
            },
            'recommendations': _get_campus_simulation_recommendations(simulation_results, {
                'traffic': traffic_level,
                'construction': construction_activity,
                'wind': wind_speed,
                'green': green_cover
            }),
            'timestamp': datetime.now().isoformat()
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def _get_campus_health_risk(aqi):
    """Get health risk level for campus buildings"""
    if aqi <= 50:
        return 'Low Risk - Safe for all activities'
    elif aqi <= 100:
        return 'Moderate Risk - Monitor sensitive individuals'
    elif aqi <= 150:
        return 'High Risk for Sensitive Groups - Limit outdoor activities'
    elif aqi <= 200:
        return 'High Risk - Avoid prolonged outdoor exposure'
    else:
        return 'Very High Risk - Stay indoors'

def _get_campus_recommendations(building):
    """Generate building-specific recommendations"""
    recommendations = []
    aqi = building['current_aqi']
    building_type = building['type']
    
    # General AQI-based recommendations
    if aqi > 150:
        recommendations.extend([
            'Close windows and use air purifiers',
            'Limit outdoor activities',
            'Wear masks when going outside'
        ])
    elif aqi > 100:
        recommendations.extend([
            'Monitor air quality regularly',
            'Sensitive individuals should be cautious'
        ])
    
    # Building-specific recommendations
    if building_type == 'academic':
        if aqi > 100:
            recommendations.extend([
                'Ensure proper classroom ventilation',
                'Consider indoor alternatives for outdoor classes'
            ])
        recommendations.append('Monitor student health during high pollution days')
        
    elif building_type == 'residential':
        recommendations.extend([
            'Use exhaust fans while cooking',
            'Keep windows closed during peak traffic hours'
        ])
        if aqi > 150:
            recommendations.append('Avoid balcony and outdoor activities')
            
    elif building_type == 'sports':
        if aqi > 100:
            recommendations.extend([
                'Cancel outdoor sports activities',
                'Move activities to indoor facilities'
            ])
        else:
            recommendations.append('Monitor athletes for respiratory symptoms')
            
    elif building_type == 'administrative':
        recommendations.extend([
            'Ensure proper office ventilation',
            'Consider flexible work arrangements during high pollution'
        ])
    
    return recommendations

def _get_campus_simulation_recommendations(results, parameters):
    """Generate campus simulation recommendations"""
    recommendations = []
    
    # Check for high pollution buildings
    high_pollution_buildings = [building for building, data in results.items() if data['simulated_aqi'] > 150]
    
    if high_pollution_buildings:
        recommendations.append(f"High pollution detected in {len(high_pollution_buildings)} buildings. Implement immediate measures.")
    
    # Parameter-specific recommendations
    if parameters['traffic'] > 60:
        recommendations.extend([
            'Implement campus traffic management',
            'Promote cycling and walking',
            'Designate vehicle-free zones'
        ])
    
    if parameters['construction'] > 40:
        recommendations.extend([
            'Use dust suppression techniques',
            'Schedule construction during low-occupancy hours',
            'Implement construction site barriers'
        ])
    
    if parameters['wind'] < 30:
        recommendations.append('Low wind conditions detected. Increase indoor air filtration.')
    
    if parameters['green'] < 50:
        recommendations.extend([
            'Increase campus green cover',
            'Plant more trees around buildings',
            'Create green corridors'
        ])
    
    # Positive recommendations
    if parameters['green'] > 80:
        recommendations.append('Excellent green cover is maintaining good air quality.')
    
    if parameters['wind'] > 70:
        recommendations.append('Strong winds are helping disperse pollutants effectively.')
    
    return recommendations

@api.route('/chatbot', methods=['POST'])
def chatbot_response():
    """AI Environmental Chatbot endpoint"""
    try:
        data = request.json
        user_message = data.get('message', '').lower().strip()
        
        if not user_message:
            return jsonify({'reply': 'Please ask me something about air quality or environmental conditions!'}), 400
        
        # Get current real-time data for context
        try:
            # Simulate getting current data (in real implementation, call get_realtime_data())
            current_aqi = random.randint(70, 150)
            current_pm25 = round(current_aqi * 0.4, 1)
            current_pm10 = round(current_aqi * 0.7, 1)
            current_temp = round(28 + random.uniform(-3, 5), 1)
            current_humidity = round(65 + random.uniform(-10, 15))
            current_wind = round(5 + random.uniform(-2, 8), 1)
            
            # Generate AI response based on message content
            reply = generate_ai_response(user_message, {
                'aqi': current_aqi,
                'pm25': current_pm25,
                'pm10': current_pm10,
                'temperature': current_temp,
                'humidity': current_humidity,
                'wind_speed': current_wind
            })
            
            return jsonify({
                'reply': reply,
                'timestamp': datetime.now().isoformat(),
                'data_used': {
                    'aqi': current_aqi,
                    'pm25': current_pm25,
                    'temperature': current_temp,
                    'wind_speed': current_wind
                }
            })
            
        except Exception as e:
            return jsonify({
                'reply': 'I apologize, but I\'m having trouble accessing the latest environmental data. Please try again in a moment.',
                'error': str(e)
            }), 500
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def generate_ai_response(message, current_data):
    """Generate intelligent responses based on user message and current data"""
    aqi = current_data['aqi']
    pm25 = current_data['pm25']
    pm10 = current_data['pm10']
    temp = current_data['temperature']
    humidity = current_data['humidity']
    wind = current_data['wind_speed']
    
    # Pollution level questions
    if any(word in message for word in ['pollution high', 'pollution bad', 'why pollution', 'pollution increased']):
        reasons = []
        if wind < 4:
            reasons.append('low wind speeds reducing pollutant dispersion')
        if humidity > 70:
            reasons.append('high humidity trapping pollutants near the ground')
        if temp > 30:
            reasons.append('high temperatures increasing ground-level ozone formation')
        
        if not reasons:
            reasons = ['heavy traffic during peak hours', 'industrial activities in nearby areas']
        
        return f"Current pollution levels are {'high' if aqi > 150 else 'moderate' if aqi > 100 else 'acceptable'} (AQI: {aqi}). This is mainly due to {', '.join(reasons)}. PM2.5 levels are at {pm25} µg/m³, which {'exceeds' if pm25 > 35 else 'is within'} WHO guidelines."
    
    # Current air quality questions
    elif any(word in message for word in ['air quality', 'current aqi', 'how is air', 'pollution now']):
        category = _get_aqi_category(aqi)
        health_advice = get_health_advice(aqi)
        
        return f"Current air quality in Devanahalli is {category} with an AQI of {aqi}. PM2.5: {pm25} µg/m³, PM10: {pm10} µg/m³. {health_advice} Temperature is {temp}°C with {humidity}% humidity and wind speed of {wind} km/h."
    
    # Safety questions
    elif any(word in message for word in ['safe outside', 'go outside', 'outdoor activities', 'safe to walk']):
        if aqi <= 50:
            return f"Yes, it's safe to go outside! Air quality is good (AQI: {aqi}). Perfect conditions for outdoor activities, exercise, and spending time outside."
        elif aqi <= 100:
            return f"Generally safe for most people (AQI: {aqi}). Sensitive individuals like children, elderly, or those with respiratory conditions should consider limiting prolonged outdoor activities."
        elif aqi <= 150:
            return f"Caution advised (AQI: {aqi}). Everyone should reduce prolonged outdoor exertion. Sensitive groups should avoid outdoor activities. Consider wearing a mask if you must go outside."
        else:
            return f"Not recommended to go outside (AQI: {aqi}). Air quality is unhealthy. Stay indoors, keep windows closed, and use air purifiers if available. Avoid all outdoor activities."
    
    # Health advice questions
    elif any(word in message for word in ['health advice', 'health effects', 'symptoms', 'breathing']):
        health_effects = get_health_effects(aqi)
        return f"With current AQI of {aqi}: {health_effects} If you experience symptoms like coughing, throat irritation, or breathing difficulties, stay indoors and consult a healthcare provider if symptoms persist."
    
    # Weather questions
    elif any(word in message for word in ['weather', 'temperature', 'humidity', 'wind']):
        weather_impact = get_weather_impact(temp, humidity, wind)
        return f"Current weather: {temp}°C, {humidity}% humidity, wind {wind} km/h. {weather_impact} This weather pattern is {'helping to' if wind > 6 else 'not effectively'} disperse pollutants."
    
    # Reduction/improvement questions
    elif any(word in message for word in ['reduce pollution', 'improve air', 'what can do', 'solutions']):
        return f"To reduce pollution in Devanahalli: 1) Use public transport or carpool, 2) Support electric vehicles, 3) Plant more trees, 4) Reduce industrial emissions through better technology, 5) Implement odd-even vehicle schemes during high pollution days. Current AQI is {aqi} - we need collective action to improve it!"
    
    # Forecast questions
    elif any(word in message for word in ['forecast', 'tomorrow', 'next few days', 'prediction']):
        trend = 'improve' if wind > 6 and humidity < 60 else 'worsen' if wind < 3 and humidity > 75 else 'remain similar'
        return f"Based on current conditions (AQI: {aqi}), air quality is likely to {trend} in the next 24 hours. Wind speed of {wind} km/h and humidity of {humidity}% are key factors. I recommend checking the predictions section for detailed forecasts."
    
    # PM2.5/PM10 specific questions
    elif any(word in message for word in ['pm2.5', 'pm10', 'particulate matter', 'particles']):
        return f"Current particulate matter levels: PM2.5 is {pm25} µg/m³ and PM10 is {pm10} µg/m³. PM2.5 {'exceeds' if pm25 > 35 else 'is within'} WHO guidelines (35 µg/m³). These fine particles can penetrate deep into lungs and bloodstream, so {'take precautions' if pm25 > 35 else 'conditions are acceptable'}."
    
    # School/children questions
    elif any(word in message for word in ['school', 'children', 'kids', 'students']):
        if aqi <= 100:
            return f"Current air quality (AQI: {aqi}) is acceptable for school activities. Children can play outside, but monitor those with asthma or respiratory sensitivities."
        elif aqi <= 150:
            return f"Caution for schools (AQI: {aqi}). Limit outdoor sports and activities. Keep children with respiratory conditions indoors. Ensure good classroom ventilation."
        else:
            return f"Schools should cancel outdoor activities (AQI: {aqi}). Keep children indoors, close windows, and use air purifiers. Consider early dismissal if conditions worsen."
    
    # Exercise questions
    elif any(word in message for word in ['exercise', 'running', 'jogging', 'sports', 'workout']):
        if aqi <= 50:
            return f"Great conditions for exercise (AQI: {aqi})! You can safely run, jog, or do outdoor sports. Air quality is good."
        elif aqi <= 100:
            return f"Moderate conditions (AQI: {aqi}). Light to moderate exercise is okay, but avoid intense outdoor workouts. Consider indoor alternatives for vigorous exercise."
        else:
            return f"Not recommended for outdoor exercise (AQI: {aqi}). High pollution can strain your respiratory system during physical activity. Stick to indoor workouts or wait for better air quality."
    
    # General questions
    elif any(word in message for word in ['hello', 'hi', 'help', 'what can you do']):
        return f"Hello! I'm your AI Environmental Assistant for Devanahalli. I can help you with air quality information, health advice, weather impacts, and pollution insights. Current AQI is {aqi}. Ask me about pollution levels, safety for outdoor activities, health effects, or ways to reduce pollution!"
    
    # Default response
    else:
        return f"I can help you understand air quality and environmental conditions in Devanahalli. Current AQI is {aqi} ({_get_aqi_category(aqi)}). You can ask me about pollution levels, health advice, weather impacts, outdoor safety, or ways to improve air quality. What would you like to know?"

def get_health_advice(aqi):
    """Get health advice based on AQI"""
    if aqi <= 50:
        return "Air quality is good. No health precautions needed for outdoor activities."
    elif aqi <= 100:
        return "Air quality is moderate. Sensitive individuals should consider limiting prolonged outdoor activities."
    elif aqi <= 150:
        return "Unhealthy for sensitive groups. Everyone should reduce prolonged outdoor exertion."
    elif aqi <= 200:
        return "Unhealthy air quality. Everyone should avoid prolonged outdoor activities."
    else:
        return "Very unhealthy air quality. Stay indoors and avoid all outdoor activities."

def get_health_effects(aqi):
    """Get health effects description based on AQI"""
    if aqi <= 50:
        return "No health effects expected. Air quality is good for everyone."
    elif aqi <= 100:
        return "Possible minor irritation for sensitive individuals. Most people won't be affected."
    elif aqi <= 150:
        return "Possible respiratory symptoms for sensitive groups. Healthy individuals may experience minor irritation."
    elif aqi <= 200:
        return "Everyone may experience respiratory symptoms. Sensitive groups may have more serious effects."
    else:
        return "Serious health effects possible for everyone. Respiratory symptoms likely. Seek medical attention if experiencing difficulty breathing."

def get_weather_impact(temp, humidity, wind):
    """Explain how weather affects air quality"""
    impacts = []
    
    if wind < 3:
        impacts.append("Low wind speed is allowing pollutants to accumulate")
    elif wind > 8:
        impacts.append("Strong winds are helping to disperse pollutants")
    
    if humidity > 75:
        impacts.append("High humidity is trapping pollutants near the ground")
    elif humidity < 40:
        impacts.append("Low humidity may increase dust particles")
    
    if temp > 32:
        impacts.append("High temperature is increasing ground-level ozone formation")
    
    if not impacts:
        impacts.append("Weather conditions are neutral for air quality")
    
    return ". ".join(impacts) + "."