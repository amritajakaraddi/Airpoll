/**
 * AirIQ Dashboard Management
 * Handles dashboard data loading, updates, and integration with traffic simulator
 */

class AirIQDashboard {
    constructor() {
        this.currentData = null;
        this.refreshInterval = null;
        this.trafficSimulator = null;
        
        this.init();
    }
    
    init() {
        this.loadDashboardData();
        this.startAutoRefresh();
        this.setupTrafficSimulatorIntegration();
        console.log('AirIQ Dashboard initialized');
    }
    
    async loadDashboardData() {
        try {
            // Load real-time data
            const realtimeData = await AirIQAPI.get('/realtime');
            this.currentData = realtimeData;
            
            // Update dashboard displays
            this.updateDashboardMetrics(realtimeData);
            this.updateAQIGauge(realtimeData.city_average.aqi);
            this.updateWeatherData();
            
            // Update traffic simulator if available
            if (window.trafficSimulator) {
                window.trafficSimulator.setCurrentAQI(realtimeData.city_average.aqi);
            }
            
            console.log('Dashboard data loaded successfully');
            
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.loadFallbackData();
        }
    }
    
    updateDashboardMetrics(data) {
        // Update current AQI
        const currentAQI = data.city_average.aqi;
        document.getElementById('current-aqi').textContent = currentAQI;
        document.getElementById('current-category').textContent = this.getAQICategory(currentAQI);
        
        // Update active zones count
        document.getElementById('active-zones-count').textContent = Object.keys(data.zones).length;
        
        // Update prediction trend (simulate for now)
        const trendElement = document.getElementById('prediction-trend');
        const trend = currentAQI > 120 ? 'Worsening' : currentAQI < 80 ? 'Improving' : 'Stable';
        trendElement.textContent = trend;
        
        // Update health alerts count
        const highPollutionZones = Object.values(data.zones).filter(zone => zone.aqi > 150).length;
        document.getElementById('health-alerts-count').textContent = highPollutionZones;
        
        // Update gauge values
        document.getElementById('gauge-aqi-value').textContent = currentAQI;
        document.getElementById('gauge-aqi-category').textContent = this.getAQICategory(currentAQI);
    }
    
    updateAQIGauge(aqi) {
        const canvas = document.getElementById('aqi-gauge');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = 120;
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw background circle
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.strokeStyle = '#374151';
        ctx.lineWidth = 20;
        ctx.stroke();
        
        // Calculate progress (AQI 0-300 scale)
        const progress = Math.min(aqi / 300, 1);
        const endAngle = -Math.PI / 2 + (2 * Math.PI * progress);
        
        // Draw progress arc
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, -Math.PI / 2, endAngle);
        ctx.strokeStyle = this.getAQIColor(aqi);
        ctx.lineWidth = 20;
        ctx.lineCap = 'round';
        ctx.stroke();
        
        // Add gradient effect
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius - 10, 0, 2 * Math.PI);
        ctx.fillStyle = gradient;
        ctx.fill();
    }
    
    async updateWeatherData() {
        try {
            // Simulate weather data (in real implementation, call weather API)
            const weatherData = {
                temperature: Math.round(28 + Math.random() * 8 - 4),
                humidity: Math.round(65 + Math.random() * 20 - 10),
                windSpeed: Math.round(5 + Math.random() * 10),
                pressure: Math.round(1013 + Math.random() * 10 - 5)
            };
            
            document.getElementById('weather-temp').textContent = `${weatherData.temperature} °C`;
            document.getElementById('weather-humidity').textContent = `${weatherData.humidity} %`;
            document.getElementById('weather-wind').textContent = `${weatherData.windSpeed} km/h`;
            document.getElementById('weather-pressure').textContent = `${weatherData.pressure} hPa`;
            
        } catch (error) {
            console.error('Error updating weather data:', error);
        }
    }
    
    setupTrafficSimulatorIntegration() {
        // Wait for traffic simulator to be available
        const checkSimulator = () => {
            if (window.trafficSimulator) {
                this.trafficSimulator = window.trafficSimulator;
                
                // Update simulator with current AQI when dashboard data changes
                if (this.currentData) {
                    this.trafficSimulator.setCurrentAQI(this.currentData.city_average.aqi);
                }
                
                console.log('Traffic simulator integration established');
            } else {
                setTimeout(checkSimulator, 500);
            }
        };
        
        setTimeout(checkSimulator, 2000);
    }
    
    startAutoRefresh() {
        // Refresh dashboard data every 30 seconds
        this.refreshInterval = setInterval(() => {
            this.loadDashboardData();
        }, 30000);
    }
    
    stopAutoRefresh() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
            this.refreshInterval = null;
        }
    }
    
    loadFallbackData() {
        // Fallback data when API is unavailable
        const fallbackData = {
            city_average: { aqi: 118 },
            zones: {
                zone1: { aqi: 95 },
                zone2: { aqi: 132 },
                zone3: { aqi: 168 },
                zone4: { aqi: 78 },
                zone5: { aqi: 145 }
            }
        };
        
        this.currentData = fallbackData;
        this.updateDashboardMetrics(fallbackData);
        this.updateAQIGauge(fallbackData.city_average.aqi);
        this.updateWeatherData();
        
        // Update traffic simulator
        if (window.trafficSimulator) {
            window.trafficSimulator.setCurrentAQI(fallbackData.city_average.aqi);
        }
        
        console.log('Using fallback dashboard data');
    }
    
    getAQICategory(aqi) {
        if (aqi <= 50) return 'Good';
        if (aqi <= 100) return 'Moderate';
        if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
        if (aqi <= 200) return 'Unhealthy';
        if (aqi <= 300) return 'Very Unhealthy';
        return 'Hazardous';
    }
    
    getAQIColor(aqi) {
        if (aqi <= 50) return '#10b981'; // Green
        if (aqi <= 100) return '#f59e0b'; // Yellow
        if (aqi <= 150) return '#f97316'; // Orange
        if (aqi <= 200) return '#ef4444'; // Red
        if (aqi <= 300) return '#8b5cf6'; // Purple
        return '#7c2d12'; // Dark red
    }
    
    // Public methods for external integration
    getCurrentAQI() {
        return this.currentData ? this.currentData.city_average.aqi : 118;
    }
    
    getCurrentData() {
        return this.currentData;
    }
    
    refreshData() {
        this.loadDashboardData();
    }
}

// Global functions for backward compatibility
window.loadDashboardData = function() {
    if (window.airiqDashboard) {
        window.airiqDashboard.loadDashboardData();
    }
};

window.startAutoRefresh = function() {
    if (window.airiqDashboard) {
        window.airiqDashboard.startAutoRefresh();
    }
};

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        window.airiqDashboard = new AirIQDashboard();
        console.log('AirIQ Dashboard ready');
    }, 500);
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AirIQDashboard;
}