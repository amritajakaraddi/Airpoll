/**
 * Campus Buildings Manager for NCET 3D Digital Twin
 * Handles building data, AQI updates, and building interactions
 */

const CampusBuildings = {
    buildingsData: {},
    
    // NCET Campus building definitions
    ncetBuildings: {
        academic_block: {
            name: 'NCET Main Academic Block',
            type: 'academic',
            capacity: 2000,
            floors: 4,
            departments: ['CSE', 'ECE', 'ME', 'CE'],
            baseAQI: 85,
            pollutionSources: ['vehicle_emissions', 'construction_dust'],
            coordinates: { x: 0, z: 0 }
        },
        management_block: {
            name: 'Management Studies Block',
            type: 'academic',
            capacity: 500,
            floors: 3,
            departments: ['MBA', 'Administration'],
            baseAQI: 75,
            pollutionSources: ['vehicle_emissions'],
            coordinates: { x: -80, z: 20 }
        },
        admission_block: {
            name: 'Admission Block',
            type: 'administrative',
            capacity: 200,
            floors: 2,
            departments: ['Admissions', 'Finance'],
            baseAQI: 90,
            pollutionSources: ['vehicle_emissions', 'road_dust'],
            coordinates: { x: 70, z: -30 }
        },
        hostel: {
            name: 'Student Hostel',
            type: 'residential',
            capacity: 800,
            floors: 5,
            departments: ['Student Housing'],
            baseAQI: 95,
            pollutionSources: ['cooking_emissions', 'generator_exhaust'],
            coordinates: { x: -50, z: -60 }
        },
        sports_ground: {
            name: 'Sports Ground Pavilion',
            type: 'sports',
            capacity: 1000,
            floors: 1,
            departments: ['Sports', 'Physical Education'],
            baseAQI: 65,
            pollutionSources: ['dust_from_activities'],
            coordinates: { x: 40, z: 50 }
        },
        security_post: {
            name: 'Security Check Post',
            type: 'security',
            capacity: 10,
            floors: 1,
            departments: ['Security'],
            baseAQI: 100,
            pollutionSources: ['vehicle_emissions', 'road_dust'],
            coordinates: { x: 90, z: 10 }
        }
    },

    init() {
        console.log('Initializing Campus Buildings...');
        this.buildingsData = { ...this.ncetBuildings };
        this.initializeBuildingData();
        console.log('Campus Buildings initialized with', Object.keys(this.buildingsData).length, 'buildings');
        
        // Trigger initial UI update
        setTimeout(() => {
            this.updateBuildingMetrics();
        }, 500);
    },

    initializeBuildingData() {
        Object.keys(this.buildingsData).forEach(buildingId => {
            const building = this.buildingsData[buildingId];
            
            // Initialize real-time data
            building.currentAQI = building.baseAQI + this.getRandomVariation(-10, 15);
            building.pm25 = Math.round(building.currentAQI * 0.4);
            building.pm10 = Math.round(building.currentAQI * 0.7);
            building.no2 = Math.round(building.currentAQI * 0.45);
            building.o3 = Math.round(building.currentAQI * 0.6);
            building.temperature = Math.round(28 + Math.random() * 6);
            building.humidity = Math.round(65 + Math.random() * 15);
            building.windSpeed = Math.round(5 + Math.random() * 8);
            building.lastUpdated = new Date().toISOString();
            
            // Calculate health risk
            building.healthRisk = this.calculateHealthRisk(building.currentAQI);
            
            // Generate recommendations
            building.recommendations = this.generateRecommendations(building);
        });
    },

    getRandomVariation(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    calculateHealthRisk(aqi) {
        if (aqi <= 50) return 'Low';
        if (aqi <= 100) return 'Moderate';
        if (aqi <= 150) return 'High for Sensitive Groups';
        if (aqi <= 200) return 'High';
        return 'Very High';
    },

    generateRecommendations(building) {
        const recommendations = [];
        const aqi = building.currentAQI;
        
        // General recommendations based on AQI
        if (aqi > 150) {
            recommendations.push('Limit outdoor activities');
            recommendations.push('Use air purifiers indoors');
            recommendations.push('Wear N95 masks when outdoors');
        } else if (aqi > 100) {
            recommendations.push('Sensitive individuals should limit outdoor exposure');
            recommendations.push('Consider indoor air filtration');
        }
        
        // Building-specific recommendations
        switch (building.type) {
            case 'academic':
                if (aqi > 100) {
                    recommendations.push('Close windows during high pollution hours');
                    recommendations.push('Schedule outdoor classes indoors');
                }
                recommendations.push('Monitor air quality in classrooms');
                break;
                
            case 'residential':
                recommendations.push('Use exhaust fans while cooking');
                recommendations.push('Keep windows closed during peak traffic hours');
                if (aqi > 150) {
                    recommendations.push('Avoid balcony activities');
                }
                break;
                
            case 'sports':
                if (aqi > 100) {
                    recommendations.push('Cancel outdoor sports activities');
                    recommendations.push('Move activities to indoor facilities');
                } else {
                    recommendations.push('Monitor athletes for respiratory symptoms');
                }
                break;
                
            case 'administrative':
                recommendations.push('Ensure proper ventilation in offices');
                if (aqi > 150) {
                    recommendations.push('Consider work-from-home options');
                }
                break;
        }
        
        return recommendations;
    },

    updateBuildingAQI(buildingId, factors = {}) {
        const building = this.buildingsData[buildingId];
        if (!building) return;
        
        let newAQI = building.baseAQI;
        
        // Apply simulation factors
        const trafficFactor = factors.traffic || 50;
        const industrialFactor = factors.industrial || 30;
        const windFactor = factors.wind || 40;
        const greenFactor = factors.green || 60;
        
        // Traffic effects (affects all buildings)
        newAQI *= (0.8 + (trafficFactor / 50) * 0.4);
        
        // Industrial effects (minimal for campus)
        newAQI *= (0.9 + (industrialFactor / 30) * 0.2);
        
        // Wind effects (disperses pollution)
        newAQI *= (1.3 - (windFactor / 40) * 0.3);
        
        // Green cover effects
        newAQI *= (1.2 - (greenFactor / 60) * 0.2);
        
        // Building-specific factors
        switch (building.type) {
            case 'security':
                // More affected by traffic due to location near entrance
                newAQI *= (1.0 + (trafficFactor / 50) * 0.3);
                break;
            case 'sports':
                // Benefits more from wind and green cover
                newAQI *= (1.1 - (windFactor / 40) * 0.2);
                newAQI *= (1.1 - (greenFactor / 60) * 0.2);
                break;
            case 'residential':
                // Affected by cooking and generator emissions
                newAQI *= 1.1;
                break;
        }
        
        // Ensure reasonable bounds
        newAQI = Math.max(20, Math.min(300, Math.round(newAQI)));
        
        // Update building data
        building.currentAQI = newAQI;
        building.pm25 = Math.round(newAQI * 0.4);
        building.pm10 = Math.round(newAQI * 0.7);
        building.no2 = Math.round(newAQI * 0.45);
        building.o3 = Math.round(newAQI * 0.6);
        building.healthRisk = this.calculateHealthRisk(newAQI);
        building.recommendations = this.generateRecommendations(building);
        building.lastUpdated = new Date().toISOString();
        
        // Update 3D scene if available
        if (window.NCET3DScene && window.NCET3DScene.updateAQI) {
            window.NCET3DScene.updateAQI(buildingId, newAQI);
        }
        
        return building;
    },

    updateAllBuildings(factors) {
        Object.keys(this.buildingsData).forEach(buildingId => {
            this.updateBuildingAQI(buildingId, factors);
        });
        
        // Trigger UI updates
        this.updateBuildingMetrics();
    },

    updateBuildingMetrics() {
        // Update pollution count displays
        const buildings = Object.values(this.buildingsData);
        const highPollution = buildings.filter(b => b.currentAQI > 150).length;
        const moderatePollution = buildings.filter(b => b.currentAQI > 100 && b.currentAQI <= 150).length;
        const goodAirQuality = buildings.filter(b => b.currentAQI <= 100).length;
        
        // Update UI elements
        const highCount = document.getElementById('high-pollution-count');
        const moderateCount = document.getElementById('moderate-pollution-count');
        const goodCount = document.getElementById('good-pollution-count');
        
        if (highCount) highCount.textContent = highPollution;
        if (moderateCount) moderateCount.textContent = moderatePollution;
        if (goodCount) goodCount.textContent = goodAirQuality;
        
        // Update city average AQI
        const avgAQI = Math.round(buildings.reduce((sum, b) => sum + b.currentAQI, 0) / buildings.length);
        const cityAQIElement = document.getElementById('city-aqi');
        if (cityAQIElement) cityAQIElement.textContent = avgAQI;
    },

    getBuildingData(buildingId) {
        return this.buildingsData[buildingId];
    },

    getAllBuildingsData() {
        return this.buildingsData;
    },

    getBuildingsByType(type) {
        return Object.values(this.buildingsData).filter(building => building.type === type);
    },

    getHighPollutionBuildings(threshold = 150) {
        return Object.values(this.buildingsData).filter(building => building.currentAQI > threshold);
    },

    getCampusStatistics() {
        const buildings = Object.values(this.buildingsData);
        const totalCapacity = buildings.reduce((sum, b) => sum + b.capacity, 0);
        const avgAQI = Math.round(buildings.reduce((sum, b) => sum + b.currentAQI, 0) / buildings.length);
        const maxAQI = Math.max(...buildings.map(b => b.currentAQI));
        const minAQI = Math.min(...buildings.map(b => b.currentAQI));
        
        return {
            totalBuildings: buildings.length,
            totalCapacity: totalCapacity,
            averageAQI: avgAQI,
            maxAQI: maxAQI,
            minAQI: minAQI,
            buildingTypes: [...new Set(buildings.map(b => b.type))],
            highRiskBuildings: buildings.filter(b => b.currentAQI > 150).length,
            lastUpdated: new Date().toISOString()
        };
    },

    // Simulate real-time data updates
    startRealTimeUpdates() {
        setInterval(() => {
            Object.keys(this.buildingsData).forEach(buildingId => {
                const building = this.buildingsData[buildingId];
                
                // Add small random variations to simulate real-time changes
                const variation = this.getRandomVariation(-3, 3);
                const newAQI = Math.max(20, Math.min(300, building.currentAQI + variation));
                
                if (newAQI !== building.currentAQI) {
                    building.currentAQI = newAQI;
                    building.pm25 = Math.round(newAQI * 0.4);
                    building.healthRisk = this.calculateHealthRisk(newAQI);
                    building.lastUpdated = new Date().toISOString();
                    
                    // Update 3D visualization
                    if (window.NCET3DScene && window.NCET3DScene.updateAQI) {
                        window.NCET3DScene.updateAQI(buildingId, newAQI);
                    }
                }
            });
            
            this.updateBuildingMetrics();
        }, 10000); // Update every 10 seconds
    },

    // Export data for analysis
    exportBuildingData() {
        const data = {
            campus: 'Nagarjuna College of Engineering and Technology',
            location: { lat: 13.2858, lng: 77.7270 },
            timestamp: new Date().toISOString(),
            buildings: this.buildingsData,
            statistics: this.getCampusStatistics()
        };
        
        return JSON.stringify(data, null, 2);
    },

    // Focus camera on specific building type
    focusOnBuildingType(type) {
        const buildings = this.getBuildingsByType(type);
        if (buildings.length > 0 && window.NCET3DScene) {
            const buildingId = Object.keys(this.buildingsData).find(
                id => this.buildingsData[id].type === type
            );
            if (buildingId) {
                window.NCET3DScene.focusOnBuilding(buildingId);
            }
        }
    }
};

// Initialize when ready
if (typeof window !== 'undefined') {
    window.CampusBuildings = CampusBuildings;
    
    // Auto-initialize
    document.addEventListener('DOMContentLoaded', () => {
        CampusBuildings.init();
        
        // Start real-time updates after a delay
        setTimeout(() => {
            CampusBuildings.startRealTimeUpdates();
        }, 5000);
    });
}