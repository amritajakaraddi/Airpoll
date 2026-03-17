import numpy as np

class DigitalTwin:
    """Digital Twin simulator for city pollution scenarios"""
    
    def __init__(self):
        self.baseline_aqi = 100
        
    def simulate(self, traffic_level, industrial_activity, wind_speed, green_cover, temperature):
        """
        Simulate city pollution based on various parameters
        
        Parameters:
        - traffic_level: 0-100 (percentage)
        - industrial_activity: 0-100 (percentage)
        - wind_speed: km/h
        - green_cover: 0-100 (percentage)
        - temperature: Celsius
        """
        
        # Base AQI calculation
        aqi = self.baseline_aqi
        
        # Traffic impact (0.8 multiplier)
        traffic_impact = (traffic_level / 100) * 80
        aqi += traffic_impact
        
        # Industrial impact (1.2 multiplier - higher impact)
        industrial_impact = (industrial_activity / 100) * 120
        aqi += industrial_impact
        
        # Wind speed impact (reduces pollution)
        wind_factor = max(0, 1 - (wind_speed / 25))
        aqi *= (1 + wind_factor * 0.4)
        
        # Green cover impact (reduces pollution)
        green_reduction = (green_cover / 100) * 50
        aqi -= green_reduction
        
        # Temperature impact
        if temperature > 30:
            aqi += (temperature - 30) * 2
        
        # Ensure AQI is within valid range
        aqi = max(0, min(500, int(aqi)))
        
        # Calculate pollutant concentrations
        pm25 = round(aqi * 0.35, 1)
        pm10 = round(aqi * 0.65, 1)
        no2 = round(aqi * 0.42, 1)
        o3 = round(aqi * 0.55, 1)
        
        # Calculate impacts
        impacts = self._calculate_impacts(traffic_level, industrial_activity, 
                                         wind_speed, green_cover)
        
        # Generate recommendations
        recommendations = self._generate_recommendations(aqi, traffic_level, 
                                                        industrial_activity, green_cover)
        
        return {
            'predictedAqi': aqi,
            'category': self._get_category(aqi),
            'color': self._get_color(aqi),
            'pollutants': {
                'pm25': pm25,
                'pm10': pm10,
                'no2': no2,
                'o3': o3
            },
            'impacts': impacts,
            'recommendations': recommendations,
            'parameters': {
                'traffic': traffic_level,
                'industrial': industrial_activity,
                'windSpeed': wind_speed,
                'greenCover': green_cover,
                'temperature': temperature
            }
        }
    
    def _calculate_impacts(self, traffic, industrial, wind, green):
        """Calculate individual parameter impacts"""
        return {
            'traffic': {
                'contribution': round((traffic / 100) * 35, 1),
                'label': 'Traffic Contribution'
            },
            'industrial': {
                'contribution': round((industrial / 100) * 45, 1),
                'label': 'Industrial Contribution'
            },
            'wind': {
                'reduction': round((wind / 25) * 20, 1),
                'label': 'Wind Dispersion'
            },
            'green': {
                'reduction': round((green / 100) * 25, 1),
                'label': 'Green Cover Benefit'
            }
        }
    
    def _generate_recommendations(self, aqi, traffic, industrial, green):
        """Generate actionable recommendations"""
        recommendations = []
        
        if traffic > 70:
            recommendations.append({
                'type': 'traffic',
                'priority': 'high',
                'action': 'Implement odd-even vehicle scheme',
                'expectedReduction': '15-20% AQI reduction'
            })
        
        if industrial > 70:
            recommendations.append({
                'type': 'industrial',
                'priority': 'high',
                'action': 'Enforce emission standards for factories',
                'expectedReduction': '20-25% AQI reduction'
            })
        
        if green < 30:
            recommendations.append({
                'type': 'green',
                'priority': 'medium',
                'action': 'Plant 5000 trees in pollution hotspots',
                'expectedReduction': '10-15% AQI reduction'
            })
        
        if aqi > 150:
            recommendations.append({
                'type': 'emergency',
                'priority': 'critical',
                'action': 'Declare pollution emergency, restrict construction',
                'expectedReduction': '25-30% AQI reduction'
            })
        
        return recommendations
    
    def _get_category(self, aqi):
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
    
    def _get_color(self, aqi):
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
