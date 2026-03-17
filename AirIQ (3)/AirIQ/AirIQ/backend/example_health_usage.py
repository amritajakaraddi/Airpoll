#!/usr/bin/env python3
"""
Example usage of the HealthAdvisor module
Demonstrates various health advisory features
"""

from health_advisor import HealthAdvisor

def main():
    # Initialize the health advisor
    advisor = HealthAdvisor()
    
    print("=== AirIQ Health Advisor Demo ===\n")
    
    # Example 1: Basic health advisory for different AQI levels
    print("1. Basic Health Advisory for Different AQI Levels:")
    print("-" * 50)
    
    aqi_levels = [45, 85, 125, 175, 225, 350]
    
    for aqi in aqi_levels:
        advisory = advisor.get_advisory(aqi)
        print(f"AQI {aqi} ({advisory['category']}):")
        print(f"  Risk Level: {advisory['riskLevel']}")
        print(f"  Key Recommendations: {advisory['generalRecommendations'][0]}")
        print()
    
    # Example 2: Personalized advice for different risk groups
    print("2. Personalized Advice for Risk Groups (AQI 150):")
    print("-" * 50)
    
    risk_groups = ['healthy_adult', 'children', 'elderly', 'asthma', 'heart_disease']
    
    for group in risk_groups:
        user_profile = {'risk_group': group, 'activity_level': 'moderate'}
        advisory = advisor.get_advisory(150, user_profile)
        
        print(f"{advisor.risk_groups[group]['label']}:")
        print(f"  Risk Score: {advisory['riskScore']}")
        print(f"  Mask Required: {advisory['maskRecommendation']['required']}")
        if advisory['personalizedAdvice']:
            print(f"  Special Advice: {advisory['personalizedAdvice'][0]}")
        print()
    
    # Example 3: Health effects and symptoms
    print("3. Health Effects and Symptom Warnings (AQI 180):")
    print("-" * 50)
    
    advisory = advisor.get_advisory(180, {'risk_group': 'asthma'})
    
    print("Health Effects:")
    print(f"  Short-term: {', '.join(advisory['healthEffects']['shortTerm'])}")
    print(f"  Long-term: {', '.join(advisory['healthEffects']['longTerm'])}")
    print(f"  Severity: {advisory['healthEffects']['severity']}")
    
    print("\nSymptom Warnings:")
    if advisory['symptoms']['watchFor']:
        print(f"  Watch for: {', '.join(advisory['symptoms']['watchFor'])}")
    if advisory['symptoms']['seekHelp']:
        print(f"  Seek help if: {', '.join(advisory['symptoms']['seekHelp'])}")
    if advisory['symptoms']['emergency']:
        print(f"  Emergency signs: {', '.join(advisory['symptoms']['emergency'])}")
    
    print("\nProtective Measures:")
    for measure in advisory['protectiveMeasures'][:3]:
        print(f"  • {measure}")
    
    print("\n=== Demo Complete ===")

if __name__ == "__main__":
    main()