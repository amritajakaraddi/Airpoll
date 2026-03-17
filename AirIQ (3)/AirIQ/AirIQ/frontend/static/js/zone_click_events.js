/**
 * Zone Click Events Handler for 3D Digital Twin
 * Manages interactive zone inspection and information display
 */

const ZoneClickEvents = {
    raycaster: null,
    mouse: null,
    selectedZone: null,
    hoverZone: null,
    
    init() {
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.setupEventListeners();
        this.setupHoverEffects();
    },

    setupEventListeners() {
        if (!window.ThreeScene?.renderer) return;
        
        const canvas = window.ThreeScene.renderer.domElement;
        
        // Click events
        canvas.addEventListener('click', (event) => this.onMouseClick(event));
        
        // Hover events
        canvas.addEventListener('mousemove', (event) => this.onMouseMove(event));
        
        // Touch events for mobile
        canvas.addEventListener('touchstart', (event) => this.onTouchStart(event));
        
        // Keyboard events for zone navigation
        document.addEventListener('keydown', (event) => this.onKeyDown(event));
    },

    onMouseClick(event) {
        this.updateMousePosition(event);
        
        const intersects = this.getIntersectedObjects();
        
        if (intersects.length > 0) {
            const clickedObject = intersects[0].object;
            this.handleObjectClick(clickedObject, intersects[0].point);
        } else {
            this.clearSelection();
        }
    },

    onMouseMove(event) {
        this.updateMousePosition(event);
        
        const intersects = this.getIntersectedObjects();
        
        if (intersects.length > 0) {
            const hoveredObject = intersects[0].object;
            this.handleObjectHover(hoveredObject, intersects[0].point);
        } else {
            this.clearHover();
        }
    },

    onTouchStart(event) {
        if (event.touches.length === 1) {
            // Convert touch to mouse event
            const touch = event.touches[0];
            const mouseEvent = {
                clientX: touch.clientX,
                clientY: touch.clientY
            };
            this.onMouseClick(mouseEvent);
        }
    },

    onKeyDown(event) {
        switch (event.key) {
            case 'Escape':
                this.clearSelection();
                break;
            case '1':
                this.selectZoneByType('airport');
                break;
            case '2':
                this.selectZoneByType('residential');
                break;
            case '3':
                this.selectZoneByType('industrial');
                break;
        }
    },

    updateMousePosition(event) {
        const rect = window.ThreeScene?.renderer?.domElement?.getBoundingClientRect();
        if (!rect) return;
        
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    },

    getIntersectedObjects() {
        if (!window.ThreeScene?.camera) return [];
        
        this.raycaster.setFromCamera(this.mouse, window.ThreeScene.camera);
        
        // Only check buildings and interactive objects
        const buildings = window.ThreeScene.buildings || [];
        const sceneChildren = window.ThreeScene.scene?.children || [];
        const interactiveObjects = buildings.concat(
            sceneChildren.filter(child => 
                child.userData.type === 'park' || 
                child.userData.type === 'emissionSource'
            )
        );
        
        return this.raycaster.intersectObjects(interactiveObjects);
    },

    handleObjectClick(object, point) {
        // Clear previous selection
        this.clearSelection();
        
        // Set new selection
        this.selectedZone = object;
        this.highlightObject(object, 0x00ffff, 1.2);
        
        // Get zone data
        const zoneData = this.getZoneData(object);
        
        if (zoneData) {
            // Show zone information panel
            this.showZoneInformation(zoneData, point);
            
            // Focus camera on zone
            this.focusOnZone(object);
            
            // Show additional zone details
            this.showZoneDetails(zoneData);
        }
    },

    handleObjectHover(object, point) {
        // Clear previous hover
        this.clearHover();
        
        // Set new hover
        this.hoverZone = object;
        this.highlightObject(object, 0xffff00, 1.1);
        
        // Show hover tooltip
        this.showHoverTooltip(object, point);
        
        // Change cursor
        ThreeScene.renderer.domElement.style.cursor = 'pointer';
    },

    clearSelection() {
        if (this.selectedZone) {
            this.removeHighlight(this.selectedZone);
            this.selectedZone = null;
        }
        
        // Hide zone information panel
        const panel = document.getElementById('zone-info-panel');
        if (panel) {
            panel.classList.add('hidden');
        }
    },

    clearHover() {
        if (this.hoverZone && this.hoverZone !== this.selectedZone) {
            this.removeHighlight(this.hoverZone);
        }
        
        this.hoverZone = null;
        
        // Hide hover tooltip
        this.hideHoverTooltip();
        
        // Reset cursor
        ThreeScene.renderer.domElement.style.cursor = 'default';
    },

    highlightObject(object, color, scale) {
        // Store original properties
        if (!object.userData.originalColor) {
            object.userData.originalColor = object.material.color.getHex();
            object.userData.originalScale = object.scale.clone();
        }
        
        // Apply highlight
        object.material.color.setHex(color);
        object.scale.multiplyScalar(scale);
        
        // Add glow effect
        object.material.emissive.setHex(color);
        object.material.emissiveIntensity = 0.2;
    },

    removeHighlight(object) {
        if (object.userData.originalColor !== undefined) {
            object.material.color.setHex(object.userData.originalColor);
            object.scale.copy(object.userData.originalScale);
            object.material.emissive.setHex(0x000000);
            object.material.emissiveIntensity = 0;
        }
    },

    getZoneData(object) {
        const zoneType = object.userData.zone;
        const zone = ThreeScene.zones[zoneType];
        
        if (zone) {
            return {
                name: zone.name,
                type: zoneType,
                aqi: zone.aqi,
                pm25: zone.pm25,
                temperature: zone.temperature,
                humidity: zone.humidity,
                forecast: zone.forecast,
                buildingName: object.userData.name || 'Unknown Building',
                position: object.position
            };
        }
        
        return null;
    },

    showZoneInformation(zoneData, point) {
        // Use the global showZoneInfo function
        if (window.showZoneInfo) {
            window.showZoneInfo(zoneData);
        }
    },

    showHoverTooltip(object, point) {
        // Create or update hover tooltip
        let tooltip = document.getElementById('hover-tooltip');
        
        if (!tooltip) {
            tooltip = document.createElement('div');
            tooltip.id = 'hover-tooltip';
            tooltip.className = 'zone-popup';
            document.body.appendChild(tooltip);
        }
        
        const zoneData = this.getZoneData(object);
        
        if (zoneData) {
            tooltip.innerHTML = `
                <div class="font-bold text-cyan-400">${zoneData.buildingName}</div>
                <div class="text-sm text-gray-300">${zoneData.name}</div>
                <div class="text-sm">AQI: <span class="text-${this.getAQIColor(zoneData.aqi)}-400">${zoneData.aqi}</span></div>
            `;
            
            // Position tooltip near mouse
            const rect = ThreeScene.renderer.domElement.getBoundingClientRect();
            tooltip.style.left = `${rect.left + (this.mouse.x + 1) * rect.width / 2}px`;
            tooltip.style.top = `${rect.top + (-this.mouse.y + 1) * rect.height / 2}px`;
            tooltip.style.display = 'block';
        }
    },

    hideHoverTooltip() {
        const tooltip = document.getElementById('hover-tooltip');
        if (tooltip) {
            tooltip.style.display = 'none';
        }
    },

    getAQIColor(aqi) {
        if (aqi <= 50) return 'green';
        if (aqi <= 100) return 'yellow';
        if (aqi <= 150) return 'orange';
        return 'red';
    },

    focusOnZone(object) {
        const targetPosition = object.position.clone();
        targetPosition.y += 20;
        
        // Animate camera to focus on the zone
        const startPosition = ThreeScene.camera.position.clone();
        const endPosition = new THREE.Vector3(
            targetPosition.x + 30,
            targetPosition.y + 30,
            targetPosition.z + 30
        );
        
        let progress = 0;
        const duration = 1000; // 1 second
        const startTime = Date.now();
        
        const animateCamera = () => {
            const elapsed = Date.now() - startTime;
            progress = Math.min(elapsed / duration, 1);
            
            // Smooth easing
            const easeProgress = 1 - Math.pow(1 - progress, 3);
            
            ThreeScene.camera.position.lerpVectors(startPosition, endPosition, easeProgress);
            ThreeScene.camera.lookAt(targetPosition);
            
            if (progress < 1) {
                requestAnimationFrame(animateCamera);
            }
        };
        
        animateCamera();
    },

    selectZoneByType(zoneType) {
        const zone = ThreeScene.zones[zoneType];
        if (zone && zone.buildings.length > 0) {
            const building = zone.buildings[0];
            this.handleObjectClick(building, building.position);
        }
    },

    showZoneDetails(zoneData) {
        // Create detailed zone analysis
        const details = {
            airQuality: this.analyzeAirQuality(zoneData.aqi),
            healthRisk: this.assessHealthRisk(zoneData.aqi),
            recommendations: this.generateRecommendations(zoneData),
            trends: this.analyzeTrends(zoneData)
        };
        
        // Add details to the zone panel
        const detailsContainer = document.getElementById('zone-details');
        if (detailsContainer) {
            const additionalInfo = document.createElement('div');
            additionalInfo.className = 'mt-6 space-y-4';
            additionalInfo.innerHTML = `
                <div class="border-t border-gray-600 pt-4">
                    <h4 class="font-bold text-cyan-400 mb-2">Air Quality Analysis</h4>
                    <p class="text-sm text-gray-300">${details.airQuality}</p>
                </div>
                
                <div>
                    <h4 class="font-bold text-orange-400 mb-2">Health Risk Assessment</h4>
                    <p class="text-sm text-gray-300">${details.healthRisk}</p>
                </div>
                
                <div>
                    <h4 class="font-bold text-green-400 mb-2">Recommendations</h4>
                    <ul class="text-sm text-gray-300 space-y-1">
                        ${details.recommendations.map(rec => `<li>• ${rec}</li>`).join('')}
                    </ul>
                </div>
                
                <div>
                    <h4 class="font-bold text-purple-400 mb-2">24h Trend</h4>
                    <p class="text-sm text-gray-300">${details.trends}</p>
                </div>
            `;
            
            // Remove existing additional info
            const existing = detailsContainer.querySelector('.mt-6');
            if (existing) {
                existing.remove();
            }
            
            detailsContainer.appendChild(additionalInfo);
        }
    },

    analyzeAirQuality(aqi) {
        if (aqi <= 50) {
            return "Air quality is satisfactory with little to no health risk from air pollution.";
        } else if (aqi <= 100) {
            return "Air quality is acceptable for most people, though sensitive individuals may experience minor issues.";
        } else if (aqi <= 150) {
            return "Members of sensitive groups may experience health effects. The general public is less likely to be affected.";
        } else {
            return "Health alert: everyone may experience serious health effects. Outdoor activities should be limited.";
        }
    },

    assessHealthRisk(aqi) {
        if (aqi <= 50) {
            return "Low risk. Safe for all outdoor activities including exercise.";
        } else if (aqi <= 100) {
            return "Moderate risk. Sensitive individuals should consider limiting prolonged outdoor exertion.";
        } else if (aqi <= 150) {
            return "Unhealthy for sensitive groups. Children, elderly, and people with respiratory conditions should limit outdoor activities.";
        } else {
            return "High risk. Everyone should avoid prolonged outdoor exertion. Consider wearing masks outdoors.";
        }
    },

    generateRecommendations(zoneData) {
        const recommendations = [];
        
        if (zoneData.aqi > 100) {
            recommendations.push("Limit outdoor activities during peak pollution hours");
            recommendations.push("Use air purifiers indoors");
            recommendations.push("Wear N95 masks when outdoors");
        }
        
        if (zoneData.type === 'industrial') {
            recommendations.push("Implement stricter emission controls");
            recommendations.push("Increase green buffer zones around facilities");
        }
        
        if (zoneData.type === 'residential') {
            recommendations.push("Plant more trees and vegetation");
            recommendations.push("Promote electric vehicle adoption");
        }
        
        if (zoneData.type === 'airport') {
            recommendations.push("Optimize flight schedules to reduce emissions");
            recommendations.push("Implement ground support equipment electrification");
        }
        
        return recommendations;
    },

    analyzeTrends(zoneData) {
        const currentAQI = zoneData.aqi;
        const forecastAQI = zoneData.forecast;
        const change = forecastAQI - currentAQI;
        
        if (change > 10) {
            return `Worsening trend: AQI expected to increase by ${change} points over the next 24 hours.`;
        } else if (change < -10) {
            return `Improving trend: AQI expected to decrease by ${Math.abs(change)} points over the next 24 hours.`;
        } else {
            return "Stable trend: Air quality expected to remain relatively unchanged over the next 24 hours.";
        }
    },

    setupHoverEffects() {
        // Add subtle animations for interactive elements
        ThreeScene.buildings.forEach(building => {
            building.userData.isInteractive = true;
        });
    }
};

// Initialize when ThreeScene is ready
if (typeof window !== 'undefined') {
    window.addEventListener('load', () => {
        setTimeout(() => {
            if (window.ThreeScene?.scene && window.ThreeScene?.renderer) {
                ZoneClickEvents.init();
            }
        }, 5000);
    });
}