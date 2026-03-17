"""Health Advisor Module for AirIQ"""

class HealthAdvisor:
    def __init__(self):
        self.risk_groups = {
            'children': {'multiplier': 1.5, 'label': 'Children (0-12 years)'},
            'elderly': {'multiplier': 1.4, 'label': 'Elderly (65+ years)'},
            'asthma': {'multiplier': 2.0, 'label': 'People with Asthma'},
            'heart_disease': {'multiplier': 1.8, 'label': 'Heart Disease Patients'},
            'copd': {'multiplier': 2.2, 'label': 'COPD Patients'},
            'pregnant': {'multiplier': 1.6, 'label': 'Pregnant Women'},
            'healthy_adult': {'multiplier': 1.0, 'label': 'Healthy Adults'}
        }
        
        self.activity_levels = {
            'light': {'multiplier': 1.0},
            'moderate': {'multiplier': 1.5},
            'vigorous': {'multiplier': 2.5}
        }
    
    def get_advisory(self, aqi, user_profile=None):
        """Get comprehensive health advisory"""
        if user_profile is None:
            user_profile = {'risk_group': 'healthy_adult', 'activity_level': 'moderate'}
        
        risk_group = user_profile.get('risk_group', 'healthy_adult')
        activity_level = user_profile.get('activity_level', 'moderate')
        
        # Calculate risk
        base_risk = self._calculate_base_risk(aqi)
        risk_multiplier = self.risk_groups.get(risk_group, {'multiplier': 1.0})['multiplier']
        activity_multiplier = self.activity_levels.get(activity_level, {'multiplier': 1.0})['multiplier']
        
        personalized_risk = min(10, base_risk * risk_multiplier * activity_multiplier)
        
        return {
            'aqi': aqi,
            'category': self._get_aqi_category(aqi),
            'riskScore': round(personalized_risk, 1),
            'riskLevel': self._get_risk_level(personalized_risk),
            'generalRecommendations': self._get_general_recommendations(aqi),
            'personalizedAdvice': self._get_personalized_advice(aqi, risk_group, activity_level),
            'healthEffects': self._get_health_effects(aqi),
            'protectiveMeasures': self._get_protective_measures(aqi, risk_group),
            'outdoorActivities': self._get_activity_recommendations(aqi, risk_group),
            'maskRecommendation': self._get_mask_recommendation(aqi, risk_group),
            'indoorAirQuality': self._get_indoor_recommendations(aqi),
            'symptoms': self._get_symptom_warnings(aqi, risk_group)
        }
    
    def _calculate_base_risk(self, aqi):
        if aqi <= 50:
            return 1.0
        elif aqi <= 100:
            return 2.5
        elif aqi <= 150:
            return 5.0
        elif aqi <= 200:
            return 7.5
        elif aqi <= 300:
            return 9.0
        else:
            return 10.0
    
    def _get_risk_level(self, risk_score):
        if risk_score <= 2:
            return 'Low'
        elif risk_score <= 4:
            return 'Moderate'
        elif risk_score <= 6:
            return 'High'
        elif risk_score <= 8:
            return 'Very High'
        else:
            return 'Extreme'
    
    def _get_aqi_category(self, aqi):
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
    
    def _get_general_recommendations(self, aqi):
        if aqi <= 50:
            return [
                "Air quality is good - enjoy outdoor activities",
                "Perfect time for exercise and outdoor sports",
                "Open windows for natural ventilation"
            ]
        elif aqi <= 100:
            return [
                "Air quality is acceptable for most people",
                "Sensitive individuals should limit prolonged outdoor activities",
                "Consider reducing outdoor exercise intensity"
            ]
        elif aqi <= 150:
            return [
                "Sensitive groups should avoid outdoor activities",
                "Everyone should reduce prolonged outdoor exertion",
                "Keep windows closed during peak pollution hours"
            ]
        elif aqi <= 200:
            return [
                "Everyone should avoid outdoor activities",
                "Stay indoors and keep windows closed",
                "Use air purifiers if available"
            ]
        elif aqi <= 300:
            return [
                "Health alert - avoid all outdoor activities",
                "Stay indoors with air purification",
                "Seek medical attention if experiencing symptoms"
            ]
        else:
            return [
                "Health emergency - remain indoors",
                "Seal windows and use HEPA air filters",
                "Seek immediate medical attention for any symptoms"
            ]
    
    def _get_personalized_advice(self, aqi, risk_group, activity_level):
        advice = []
        
        if risk_group == 'children':
            if aqi > 100:
                advice.append("Keep children indoors during high pollution")
                advice.append("Cancel outdoor school activities")
            advice.append("Ensure children drink plenty of water")
        
        elif risk_group == 'elderly':
            if aqi > 100:
                advice.append("Avoid morning walks during high pollution")
                advice.append("Take medications as prescribed")
            advice.append("Monitor for breathing difficulties")
        
        elif risk_group in ['asthma', 'copd']:
            advice.append("Keep rescue inhalers readily available")
            if aqi > 100:
                advice.append("Consider staying indoors")
                advice.append("Use prescribed medications preventively")
        
        elif risk_group == 'heart_disease':
            if aqi > 100:
                advice.append("Avoid physical exertion outdoors")
                advice.append("Monitor for chest discomfort")
        
        elif risk_group == 'pregnant':
            if aqi > 100:
                advice.append("Limit outdoor exposure")
                advice.append("Ensure adequate indoor air quality")
        
        if activity_level == 'vigorous' and aqi > 100:
            advice.append("Postpone intense outdoor workouts")
            advice.append("Consider indoor exercise alternatives")
        
        return advice
    
    def _get_health_effects(self, aqi):
        if aqi <= 50:
            return {
                'shortTerm': ['None for healthy individuals'],
                'longTerm': ['No significant effects expected'],
                'severity': 'None'
            }
        elif aqi <= 100:
            return {
                'shortTerm': ['Mild irritation for sensitive individuals'],
                'longTerm': ['Minimal effects with occasional exposure'],
                'severity': 'Minimal'
            }
        elif aqi <= 150:
            return {
                'shortTerm': ['Eye, nose, throat irritation', 'Coughing', 'Shortness of breath'],
                'longTerm': ['Reduced lung function', 'Increased respiratory infections'],
                'severity': 'Moderate'
            }
        elif aqi <= 200:
            return {
                'shortTerm': ['Breathing difficulties', 'Chest pain', 'Fatigue'],
                'longTerm': ['Chronic respiratory problems', 'Cardiovascular issues'],
                'severity': 'Serious'
            }
        elif aqi <= 300:
            return {
                'shortTerm': ['Severe breathing problems', 'Heart palpitations', 'Headaches'],
                'longTerm': ['Permanent lung damage', 'Heart disease progression'],
                'severity': 'Severe'
            }
        else:
            return {
                'shortTerm': ['Life-threatening respiratory distress', 'Cardiac events'],
                'longTerm': ['Premature death', 'Severe organ damage'],
                'severity': 'Critical'
            }
    
    def _get_protective_measures(self, aqi, risk_group):
        measures = []
        
        if aqi > 100:
            measures.extend([
                "Wear N95 or equivalent masks when outdoors",
                "Use air purifiers indoors",
                "Keep windows and doors closed"
            ])
        
        if aqi > 150:
            measures.extend([
                "Create a clean air room with HEPA filtration",
                "Avoid cooking with gas stoves",
                "Use air quality apps to monitor conditions"
            ])
        
        if aqi > 200:
            measures.extend([
                "Seal gaps around windows and doors",
                "Run air purifiers continuously",
                "Consider relocating temporarily if possible"
            ])
        
        if risk_group in ['asthma', 'copd', 'heart_disease']:
            measures.append("Have emergency medications readily available")
            measures.append("Monitor symptoms closely")
        
        if risk_group == 'children':
            measures.append("Ensure school has proper air filtration")
            measures.append("Pack masks for children")
        
        return measures
    
    def _get_activity_recommendations(self, aqi, risk_group):
        if aqi <= 50:
            return {
                'outdoor': 'Recommended',
                'exercise': 'All activities safe',
                'duration': 'No restrictions',
                'timing': 'Any time of day'
            }
        elif aqi <= 100:
            return {
                'outdoor': 'Generally safe',
                'exercise': 'Light to moderate exercise OK',
                'duration': 'Limit prolonged activities',
                'timing': 'Avoid peak traffic hours'
            }
        elif aqi <= 150:
            return {
                'outdoor': 'Limited for sensitive groups',
                'exercise': 'Light exercise only',
                'duration': 'Short periods only',
                'timing': 'Early morning or late evening'
            }
        elif aqi <= 200:
            return {
                'outdoor': 'Not recommended',
                'exercise': 'Indoor exercise only',
                'duration': 'Minimize outdoor exposure',
                'timing': 'Avoid if possible'
            }
        else:
            return {
                'outdoor': 'Avoid completely',
                'exercise': 'Indoor only with air filtration',
                'duration': 'No outdoor exposure',
                'timing': 'Stay indoors'
            }
    
    def _get_mask_recommendation(self, aqi, risk_group):
        if aqi <= 50:
            return {
                'required': False,
                'type': 'None needed',
                'reason': 'Air quality is good'
            }
        elif aqi <= 100:
            return {
                'required': False,
                'type': 'Optional for sensitive individuals',
                'reason': 'Air quality is acceptable'
            }
        elif aqi <= 150:
            return {
                'required': True if risk_group != 'healthy_adult' else False,
                'type': 'N95 or KN95',
                'reason': 'Protection for sensitive groups'
            }
        else:
            return {
                'required': True,
                'type': 'N95, KN95, or P100',
                'reason': 'Essential protection for everyone'
            }
    
    def _get_indoor_recommendations(self, aqi):
        if aqi <= 50:
            return {
                'ventilation': 'Open windows for natural ventilation',
                'airPurifier': False,
                'plants': ['Spider plants', 'Peace lilies', 'Snake plants'],
                'activities': ['Open windows during cooking', 'Use exhaust fans']
            }
        elif aqi <= 100:
            return {
                'ventilation': 'Limited window opening during low pollution hours',
                'airPurifier': True,
                'plants': ['Aloe vera', 'Rubber plants', 'Boston ferns'],
                'activities': ['Use range hoods while cooking', 'Regular dusting']
            }
        else:
            return {
                'ventilation': 'Keep windows closed, use mechanical ventilation',
                'airPurifier': True,
                'plants': ['Bamboo palm', 'English ivy', 'Chrysanthemums'],
                'activities': ['Run air purifiers continuously', 'Avoid aerosols and candles']
            }
    
    def _get_symptom_warnings(self, aqi, risk_group):
        warnings = {
            'watchFor': [],
            'seekHelp': [],
            'emergency': []
        }
        
        if aqi > 100:
            warnings['watchFor'].extend([
                'Coughing or throat irritation',
                'Eye or nose irritation',
                'Shortness of breath during normal activities'
            ])
        
        if aqi > 150:
            warnings['seekHelp'].extend([
                'Persistent cough or wheezing',
                'Chest tightness or pain',
                'Unusual fatigue or weakness'
            ])
        
        if aqi > 200:
            warnings['emergency'].extend([
                'Severe difficulty breathing',
                'Chest pain or heart palpitations',
                'Dizziness or confusion'
            ])
        
        if risk_group in ['asthma', 'copd']:
            warnings['watchFor'].append('Increased use of rescue medications')
            warnings['seekHelp'].append('Worsening of usual symptoms')
        
        if risk_group == 'heart_disease':
            warnings['watchFor'].append('Unusual chest discomfort')
            warnings['emergency'].append('Any chest pain or pressure')
        
        return warnings
    
    def calculate_exposure_risk(self, travel_data, user_profile=None):
        """Calculate personal exposure risk based on travel patterns"""
        distance = travel_data.get('distance', 10)  # km
        duration = travel_data.get('duration', 30)  # minutes
        avg_aqi = travel_data.get('avgAqi', 100)
        transport_mode = travel_data.get('transportMode', 'car')
        
        # Transport mode exposure factors
        transport_factors = {
            'walking': 2.5,
            'cycling': 3.0,
            'motorcycle': 2.0,
            'car': 1.0,
            'bus': 1.2,
            'metro': 0.8
        }
        
        exposure_factor = transport_factors.get(transport_mode, 1.0)
        
        # Calculate base exposure
        base_exposure = (avg_aqi / 100) * (duration / 60) * exposure_factor
        
        # Apply user profile multiplier
        risk_group = user_profile.get('risk_group', 'healthy_adult') if user_profile else 'healthy_adult'
        risk_multiplier = self.risk_groups.get(risk_group, {'multiplier': 1.0})['multiplier']
        
        total_exposure = base_exposure * risk_multiplier
        
        # Generate recommendations
        recommendations = []
        if total_exposure > 3:
            recommendations.extend([
                "Consider alternative routes with less traffic",
                "Use public transport instead of walking/cycling",
                "Wear N95 mask during travel"
            ])
        elif total_exposure > 2:
            recommendations.extend([
                "Consider wearing a mask",
                "Avoid peak traffic hours if possible"
            ])
        
        return {
            'exposureScore': round(total_exposure, 2),
            'riskLevel': self._get_risk_level(total_exposure),
            'transportMode': transport_mode,
            'recommendations': recommendations
        }

# Global instance
health_advisor = HealthAdvisor()