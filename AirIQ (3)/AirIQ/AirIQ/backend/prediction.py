import numpy as np
from datetime import datetime, timedelta
from sklearn.linear_model import LinearRegression
import pickle
import os

class PollutionPredictor:
    def __init__(self):
        self.model = None
        self.is_trained = False
        
    def train_model(self, historical_data):
        """Train prediction model with historical data"""
        if len(historical_data) < 10:
            return False
        
        X = []
        y = []
        
        for record in historical_data:
            features = [
                record.get('temperature', 25),
                record.get('humidity', 60),
                record.get('windSpeed', 5),
                record.get('traffic', 50),
                record.get('industrial', 50)
            ]
            X.append(features)
            y.append(record.get('aqi', 100))
        
        self.model = LinearRegression()
        self.model.fit(X, y)
        self.is_trained = True
        return True
    
    def predict(self, temperature, humidity, wind_speed, traffic_level, industrial_activity):
        """Predict AQI based on input parameters"""
        if not self.is_trained:
            # Use simple heuristic model
            return self._heuristic_prediction(temperature, humidity, wind_speed, 
                                             traffic_level, industrial_activity)
        
        features = np.array([[temperature, humidity, wind_speed, 
                             traffic_level, industrial_activity]])
        prediction = self.model.predict(features)[0]
        return max(0, min(500, int(prediction)))
    
    def _heuristic_prediction(self, temp, humidity, wind_speed, traffic, industrial):
        """Simple heuristic-based prediction"""
        base_aqi = 50
        
        # Temperature effect (higher temp = more pollution)
        if temp > 30:
            base_aqi += (temp - 30) * 2
        
        # Humidity effect (higher humidity can trap pollutants)
        if humidity > 70:
            base_aqi += (humidity - 70) * 0.5
        
        # Wind speed effect (higher wind = less pollution)
        wind_factor = max(0, 1 - (wind_speed / 20))
        base_aqi *= (1 + wind_factor * 0.5)
        
        # Traffic effect
        base_aqi += traffic * 0.8
        
        # Industrial activity effect
        base_aqi += industrial * 1.2
        
        return max(0, min(500, int(base_aqi)))
    
    def predict_hourly(self, current_conditions, hours=24):
        """Generate hourly predictions"""
        predictions = []
        
        for hour in range(hours):
            # Simulate time-based variations
            time_factor = np.sin(hour * np.pi / 12) * 0.2 + 1
            
            # Add some randomness
            noise = np.random.normal(0, 5)
            
            predicted_aqi = self.predict(
                current_conditions['temperature'] + np.random.normal(0, 2),
                current_conditions['humidity'] + np.random.normal(0, 5),
                current_conditions['windSpeed'] + np.random.normal(0, 1),
                current_conditions['traffic'] * time_factor,
                current_conditions['industrial']
            ) + noise
            
            timestamp = datetime.now() + timedelta(hours=hour)
            
            predictions.append({
                'timestamp': timestamp.isoformat(),
                'hour': timestamp.strftime('%H:%M'),
                'aqi': max(0, min(500, int(predicted_aqi))),
                'category': self._get_category(int(predicted_aqi))
            })
        
        return predictions
    
    def predict_daily(self, current_conditions, days=7):
        """Generate daily predictions"""
        predictions = []
        
        for day in range(days):
            # Simulate day-based variations
            day_factor = 1 + np.random.normal(0, 0.15)
            
            predicted_aqi = self.predict(
                current_conditions['temperature'] + np.random.normal(0, 3),
                current_conditions['humidity'] + np.random.normal(0, 8),
                current_conditions['windSpeed'] + np.random.normal(0, 1.5),
                current_conditions['traffic'] * day_factor,
                current_conditions['industrial'] * day_factor
            )
            
            timestamp = datetime.now() + timedelta(days=day)
            
            predictions.append({
                'date': timestamp.strftime('%Y-%m-%d'),
                'day': timestamp.strftime('%A'),
                'aqi': max(0, min(500, int(predicted_aqi))),
                'category': self._get_category(int(predicted_aqi)),
                'pm25': round(predicted_aqi * 0.35, 1),
                'pm10': round(predicted_aqi * 0.65, 1)
            })
        
        return predictions
    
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

# Global predictor instance
predictor = PollutionPredictor()
