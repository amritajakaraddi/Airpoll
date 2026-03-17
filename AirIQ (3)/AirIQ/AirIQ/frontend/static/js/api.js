// AirIQ API Management
const API_BASE = 'http://localhost:5000/api';

// API utility functions
class AirIQAPI {
    static async get(endpoint) {
        try {
            const response = await fetch(`${API_BASE}${endpoint}`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error(`API Error (${endpoint}):`, error);
            throw error;
        }
    }

    static async post(endpoint, data) {
        try {
            const response = await fetch(`${API_BASE}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error(`API Error (${endpoint}):`, error);
            throw error;
        }
    }

    // Real-time data
    static async getRealtimeData() {
        return await this.get('/realtime');
    }

    // Predictions
    static async getPredictions(type = 'hourly', conditions = {}) {
        return await this.post('/predict', { type, ...conditions });
    }

    // Health advisory
    static async getHealthAdvisory(aqi, userProfile = {}) {
        return await this.post('/health/advisory', { aqi, userProfile });
    }

    // Travel routes
    static async getCleanRoutes(start = 'devanahalli_town', end = 'airport_zone') {
        return await this.post('/routes', { start, end });
    }

    // Digital twin simulation
    static async simulateDigitalTwin(params) {
        return await this.post('/digital-twin/simulate', params);
    }

    // School mode
    static async getSchoolModeData() {
        return await this.get('/school-mode');
    }
}

// Utility functions
function getAQIColor(aqi) {
    if (aqi <= 50) return '#00e400';
    if (aqi <= 100) return '#ffff00';
    if (aqi <= 150) return '#ff7e00';
    if (aqi <= 200) return '#ff0000';
    if (aqi <= 300) return '#8f3f97';
    return '#7e0023';
}

function getAQICategory(aqi) {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
}

function formatTimestamp(timestamp) {
    return new Date(timestamp).toLocaleString();
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 transform transition-all duration-300 translate-x-full`;
    
    const colors = {
        info: 'bg-blue-500',
        success: 'bg-green-500',
        warning: 'bg-yellow-500',
        error: 'bg-red-500'
    };
    
    notification.classList.add(colors[type] || colors.info);
    notification.innerHTML = `
        <div class="flex items-center space-x-2 text-white">
            <i class="fas fa-info-circle"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Export for global use
window.AirIQAPI = AirIQAPI;
window.getAQIColor = getAQIColor;
window.getAQICategory = getAQICategory;
window.formatTimestamp = formatTimestamp;
window.showNotification = showNotification;