// Interactive Map for AirIQ Smart City Platform
// Handles Leaflet.js map functionality, pollution markers, and route visualization

class AirIQMap {
    constructor(containerId, options = {}) {
        this.containerId = containerId;
        this.map = null;
        this.markers = [];
        this.heatmapLayer = null;
        this.routeLayer = null;
        this.options = {
            center: [13.2475, 77.7139], // Devanahalli coordinates
            zoom: 12,
            ...options
        };
        this.init();
    }

    init() {
        // Initialize Leaflet map
        this.map = L.map(this.containerId).setView(this.options.center, this.options.zoom);

        // Add tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(this.map);

        // Add custom controls
        this.addCustomControls();
        
        // Load initial data
        this.loadPollutionData();
        
        // Set up auto-refresh
        setInterval(() => this.loadPollutionData(), 30000);
    }

    addCustomControls() {
        // Legend control
        const legend = L.control({ position: 'bottomright' });
        legend.onAdd = () => {
            const div = L.DomUtil.create('div', 'map-legend');
            div.innerHTML = `
                <div class="bg-black/80 text-white p-4 rounded-lg backdrop-blur-lg">
                    <h4 class="font-bold mb-2">AQI Legend</h4>
                    <div class="space-y-1 text-sm">
                        <div class="flex items-center space-x-2">
                            <div class="w-4 h-4 rounded-full" style="background-color: #00e400"></div>
                            <span>Good (0-50)</span>
                        </div>
                        <div class="flex items-center space-x-2">
                            <div class="w-4 h-4 rounded-full" style="background-color: #ffff00"></div>
                            <span>Moderate (51-100)</span>
                        </div>
                        <div class="flex items-center space-x-2">
                            <div class="w-4 h-4 rounded-full" style="background-color: #ff7e00"></div>
                            <span>Unhealthy for Sensitive (101-150)</span>
                        </div>
                        <div class="flex items-center space-x-2">
                            <div class="w-4 h-4 rounded-full" style="background-color: #ff0000"></div>
                            <span>Unhealthy (151-200)</span>
                        </div>
                        <div class="flex items-center space-x-2">
                            <div class="w-4 h-4 rounded-full" style="background-color: #8f3f97"></div>
                            <span>Very Unhealthy (201-300)</span>
                        </div>
                        <div class="flex items-center space-x-2">
                            <div class="w-4 h-4 rounded-full" style="background-color: #7e0023"></div>
                            <span>Hazardous (300+)</span>
                        </div>
                    </div>
                </div>
            `;
            return div;
        };
        legend.addTo(this.map);

        // Layer control
        const layerControl = L.control({ position: 'topright' });
        layerControl.onAdd = () => {
            const div = L.DomUtil.create('div', 'map-controls');
            div.innerHTML = `
                <div class="bg-black/80 text-white p-4 rounded-lg backdrop-blur-lg">
                    <h4 class="font-bold mb-2">Map Layers</h4>
                    <div class="space-y-2">
                        <label class="flex items-center space-x-2 cursor-pointer">
                            <input type="checkbox" id="markers-toggle" checked class="form-checkbox">
                            <span class="text-sm">AQI Markers</span>
                        </label>
                        <label class="flex items-center space-x-2 cursor-pointer">
                            <input type="checkbox" id="heatmap-toggle" class="form-checkbox">
                            <span class="text-sm">Pollution Heatmap</span>
                        </label>
                        <label class="flex items-center space-x-2 cursor-pointer">
                            <input type="checkbox" id="routes-toggle" class="form-checkbox">
                            <span class="text-sm">Clean Routes</span>
                        </label>
                    </div>
                </div>
            `;
            return div;
        };
        layerControl.addTo(this.map);

        // Add event listeners for controls
        setTimeout(() => {
            document.getElementById('markers-toggle')?.addEventListener('change', (e) => {
                this.toggleMarkers(e.target.checked);
            });
            document.getElementById('heatmap-toggle')?.addEventListener('change', (e) => {
                this.toggleHeatmap(e.target.checked);
            });
            document.getElementById('routes-toggle')?.addEventListener('change', (e) => {
                this.toggleRoutes(e.target.checked);
            });
        }, 100);
    }

    async loadPollutionData() {
        try {
            const data = await AirIQAPI.getRealtimeData();
            this.updateMarkers(data.zones);
        } catch (error) {
            console.error('Error loading pollution data:', error);
            this.loadFallbackData();
        }
    }

    updateMarkers(zones) {
        // Clear existing markers
        this.clearMarkers();

        Object.entries(zones).forEach(([zoneId, zoneData]) => {
            const marker = this.createPollutionMarker(zoneData);
            this.markers.push(marker);
        });
    }

    createPollutionMarker(zoneData) {
        const { coordinates, aqi, zone_name, category, pollutants, weather } = zoneData;
        
        // Create custom icon based on AQI
        const icon = L.divIcon({
            className: 'custom-aqi-marker',
            html: `
                <div class="aqi-marker" style="background-color: ${getAQIColor(aqi)}">
                    <div class="aqi-value">${aqi}</div>
                    <div class="aqi-pulse" style="background-color: ${getAQIColor(aqi)}"></div>
                </div>
            `,
            iconSize: [50, 50],
            iconAnchor: [25, 25]
        });

        const marker = L.marker([coordinates.lat, coordinates.lon], { icon })
            .addTo(this.map);

        // Create detailed popup
        const popupContent = `
            <div class="aqi-popup">
                <h3 class="font-bold text-lg mb-2">${zone_name}</h3>
                <div class="grid grid-cols-2 gap-2 mb-3">
                    <div class="text-center">
                        <div class="text-2xl font-bold" style="color: ${getAQIColor(aqi)}">${aqi}</div>
                        <div class="text-sm text-gray-600">${category}</div>
                    </div>
                    <div class="space-y-1 text-sm">
                        <div>PM2.5: ${pollutants.pm25} μg/m³</div>
                        <div>PM10: ${pollutants.pm10} μg/m³</div>
                        <div>NO2: ${pollutants.no2} μg/m³</div>
                    </div>
                </div>
                <div class="border-t pt-2 text-sm">
                    <div class="grid grid-cols-2 gap-2">
                        <div>Temp: ${weather.temperature}°C</div>
                        <div>Humidity: ${weather.humidity}%</div>
                        <div>Wind: ${weather.windSpeed} km/h</div>
                        <div>Pressure: ${weather.pressure} hPa</div>
                    </div>
                </div>
                <div class="mt-2 pt-2 border-t">
                    <button onclick="airiqMap.showRouteFrom('${zone_name}')" 
                            class="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600">
                        Find Clean Route
                    </button>
                </div>
            </div>
        `;

        marker.bindPopup(popupContent, {
            maxWidth: 300,
            className: 'custom-popup'
        });

        return marker;
    }

    clearMarkers() {
        this.markers.forEach(marker => {
            this.map.removeLayer(marker);
        });
        this.markers = [];
    }

    toggleMarkers(show) {
        this.markers.forEach(marker => {
            if (show) {
                marker.addTo(this.map);
            } else {
                this.map.removeLayer(marker);
            }
        });
    }

    toggleHeatmap(show) {
        if (show && !this.heatmapLayer) {
            this.createHeatmap();
        } else if (this.heatmapLayer) {
            if (show) {
                this.map.addLayer(this.heatmapLayer);
            } else {
                this.map.removeLayer(this.heatmapLayer);
            }
        }
    }

    createHeatmap() {
        // Simulate heatmap data points
        const heatmapData = [
            [13.2475, 77.7139, 0.8], // Devanahalli Town
            [13.1986, 77.7066, 1.0], // Airport Zone
            [13.2650, 77.7300, 0.9], // Industrial Zone
            [13.2300, 77.7000, 0.4], // Residential Area
            [13.2200, 77.7200, 0.7], // Highway Junction
        ];

        // Note: This would require a heatmap plugin like Leaflet.heat
        // For now, we'll create circle overlays to simulate heatmap
        this.heatmapLayer = L.layerGroup();
        
        heatmapData.forEach(([lat, lon, intensity]) => {
            const circle = L.circle([lat, lon], {
                color: this.getHeatmapColor(intensity),
                fillColor: this.getHeatmapColor(intensity),
                fillOpacity: 0.3,
                radius: 2000 * intensity
            });
            this.heatmapLayer.addLayer(circle);
        });
    }

    getHeatmapColor(intensity) {
        if (intensity < 0.3) return '#00ff00';
        if (intensity < 0.5) return '#ffff00';
        if (intensity < 0.7) return '#ff7e00';
        if (intensity < 0.9) return '#ff0000';
        return '#8f3f97';
    }

    async toggleRoutes(show) {
        if (show) {
            await this.loadCleanRoutes();
        } else if (this.routeLayer) {
            this.map.removeLayer(this.routeLayer);
        }
    }

    async loadCleanRoutes() {
        try {
            const routeData = await AirIQAPI.getCleanRoutes();
            this.displayRoutes(routeData.routes);
        } catch (error) {
            console.error('Error loading routes:', error);
            this.displayFallbackRoutes();
        }
    }

    displayRoutes(routes) {
        if (this.routeLayer) {
            this.map.removeLayer(this.routeLayer);
        }

        this.routeLayer = L.layerGroup();

        routes.forEach((route, index) => {
            const color = route.recommended ? '#00ff00' : '#ff0000';
            const opacity = route.recommended ? 0.8 : 0.5;

            const polyline = L.polyline(route.coordinates, {
                color: color,
                weight: 4,
                opacity: opacity,
                dashArray: route.recommended ? null : '10, 10'
            });

            polyline.bindPopup(`
                <div class="route-popup">
                    <h4 class="font-bold">${route.name}</h4>
                    <div class="text-sm space-y-1">
                        <div>Distance: ${route.distance} km</div>
                        <div>Duration: ${route.duration} min</div>
                        <div>Exposure Score: ${route.exposure_score}/10</div>
                        <div>Avg AQI: ${route.aqi_average}</div>
                        <div class="mt-2">
                            <span class="px-2 py-1 rounded text-xs ${route.recommended ? 'bg-green-500' : 'bg-red-500'} text-white">
                                ${route.recommended ? 'Recommended' : 'Not Recommended'}
                            </span>
                        </div>
                    </div>
                </div>
            `);

            this.routeLayer.addLayer(polyline);
        });

        this.routeLayer.addTo(this.map);
    }

    displayFallbackRoutes() {
        const fallbackRoutes = [
            {
                name: 'Airport Road (Direct)',
                coordinates: [[13.2475, 77.7139], [13.2300, 77.7100], [13.1986, 77.7066]],
                recommended: true,
                distance: 8.5,
                duration: 15,
                exposure_score: 6,
                aqi_average: 110
            },
            {
                name: 'NH44 Highway',
                coordinates: [[13.2475, 77.7139], [13.2200, 77.7200], [13.2000, 77.7150], [13.1986, 77.7066]],
                recommended: false,
                distance: 12.2,
                duration: 18,
                exposure_score: 9,
                aqi_average: 145
            }
        ];

        this.displayRoutes(fallbackRoutes);
    }

    showRouteFrom(zoneName) {
        // This would integrate with the route planning system
        showNotification(`Finding clean routes from ${zoneName}...`, 'info');
        this.toggleRoutes(true);
    }

    loadFallbackData() {
        const fallbackZones = {
            devanahalli_town: {
                zone_name: 'Devanahalli Town',
                coordinates: { lat: 13.2475, lon: 77.7139 },
                aqi: 95,
                category: 'Moderate',
                pollutants: { pm25: 33.3, pm10: 61.8, no2: 39.9, o3: 52.3 },
                weather: { temperature: 28.5, humidity: 65, windSpeed: 5.2, pressure: 1013 }
            },
            airport_zone: {
                zone_name: 'Kempegowda Airport Zone',
                coordinates: { lat: 13.1986, lon: 77.7066 },
                aqi: 130,
                category: 'Unhealthy for Sensitive Groups',
                pollutants: { pm25: 45.5, pm10: 84.5, no2: 54.6, o3: 71.5 },
                weather: { temperature: 29.2, humidity: 62, windSpeed: 4.8, pressure: 1012 }
            },
            industrial_zone: {
                zone_name: 'Industrial Zone',
                coordinates: { lat: 13.2650, lon: 77.7300 },
                aqi: 150,
                category: 'Unhealthy for Sensitive Groups',
                pollutants: { pm25: 52.5, pm10: 97.5, no2: 63.0, o3: 82.5 },
                weather: { temperature: 30.1, humidity: 58, windSpeed: 3.2, pressure: 1011 }
            }
        };

        this.updateMarkers(fallbackZones);
    }

    // Public methods for external control
    centerOnZone(zoneName) {
        const zoneCoords = {
            'Devanahalli Town': [13.2475, 77.7139],
            'Kempegowda Airport Zone': [13.1986, 77.7066],
            'Industrial Zone': [13.2650, 77.7300],
            'Residential Area': [13.2300, 77.7000]
        };

        if (zoneCoords[zoneName]) {
            this.map.setView(zoneCoords[zoneName], 14);
        }
    }

    addCustomMarker(lat, lon, content, options = {}) {
        const marker = L.marker([lat, lon], options).addTo(this.map);
        if (content) {
            marker.bindPopup(content);
        }
        return marker;
    }

    fitBounds() {
        if (this.markers.length > 0) {
            const group = new L.featureGroup(this.markers);
            this.map.fitBounds(group.getBounds().pad(0.1));
        }
    }
}

// CSS for custom markers and popups
const mapStyles = `
    .aqi-marker {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        position: relative;
        box-shadow: 0 2px 10px rgba(0,0,0,0.3);
        border: 3px solid white;
    }

    .aqi-value {
        font-size: 14px;
        z-index: 2;
    }

    .aqi-pulse {
        position: absolute;
        width: 100%;
        height: 100%;
        border-radius: 50%;
        animation: pulse 2s infinite;
        opacity: 0.6;
    }

    @keyframes pulse {
        0% { transform: scale(1); opacity: 0.6; }
        50% { transform: scale(1.2); opacity: 0.3; }
        100% { transform: scale(1); opacity: 0.6; }
    }

    .aqi-popup {
        min-width: 250px;
        font-family: system-ui, -apple-system, sans-serif;
    }

    .route-popup {
        min-width: 200px;
        font-family: system-ui, -apple-system, sans-serif;
    }

    .map-legend, .map-controls {
        font-family: system-ui, -apple-system, sans-serif;
    }

    .custom-popup .leaflet-popup-content-wrapper {
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.15);
    }
`;

// Inject styles
const styleSheet = document.createElement('style');
styleSheet.textContent = mapStyles;
document.head.appendChild(styleSheet);

// Export for global use
window.AirIQMap = AirIQMap;