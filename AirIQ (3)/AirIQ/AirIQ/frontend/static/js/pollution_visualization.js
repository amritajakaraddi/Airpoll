/**
 * Pollution Visualization System for 3D Digital Twin
 * Handles dynamic pollution coloring and intensity visualization
 */

const PollutionVisualization = {
    pollutionLevels: {},
    colorMap: {
        good: 0x00ff00,      // Green (AQI 0-50)
        moderate: 0xffff00,   // Yellow (AQI 51-100)
        unhealthy: 0xff8000,  // Orange (AQI 101-150)
        dangerous: 0xff0000   // Red (AQI 151+)
    },
    
    init() {
        this.setupPollutionOverlay();
        this.createHeatmapTexture();
    },

    updatePollutionLevels(zonesData) {
        this.pollutionLevels = zonesData;
        this.updateBuildingColors();
        this.updatePollutionClouds();
    },

    updateBuildingColors() {
        if (!window.ThreeScene || !window.ThreeScene.buildings) return;
        
        window.ThreeScene.buildings.forEach(building => {
            const zoneType = building.userData.zone;
            const zoneData = this.pollutionLevels[zoneType] || window.ThreeScene.zones[zoneType];
            
            if (zoneData) {
                const color = this.getColorForAQI(zoneData.aqi);
                building.material.color.setHex(color);
                
                // Add glow effect for high pollution
                if (zoneData.aqi > 150) {
                    building.material.emissive.setHex(0x330000);
                } else if (zoneData.aqi > 100) {
                    building.material.emissive.setHex(0x332200);
                } else {
                    building.material.emissive.setHex(0x000000);
                }
            }
        });
    },

    getColorForAQI(aqi) {
        if (aqi <= 50) return this.colorMap.good;
        if (aqi <= 100) return this.colorMap.moderate;
        if (aqi <= 150) return this.colorMap.unhealthy;
        return this.colorMap.dangerous;
    },

    updatePollutionClouds() {
        // Update particle clouds based on pollution levels
        Object.keys(this.pollutionLevels).forEach(zoneType => {
            const zoneData = this.pollutionLevels[zoneType];
            const zone = window.ThreeScene?.zones?.[zoneType];
            
            if (zone && zoneData.aqi > 100) {
                this.createPollutionCloud(zone.center, zoneData.aqi);
            }
        });
    },

    createPollutionCloud(position, intensity) {
        // Create particle system for pollution visualization
        const particleCount = Math.min(intensity * 2, 500);
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            
            // Position particles in a cloud formation
            positions[i3] = position.x + (Math.random() - 0.5) * 40;
            positions[i3 + 1] = 20 + Math.random() * 30;
            positions[i3 + 2] = position.z + (Math.random() - 0.5) * 40;
            
            // Color based on pollution intensity
            const color = new THREE.Color();
            if (intensity > 150) {
                color.setRGB(1, 0.2, 0.2); // Red
            } else if (intensity > 100) {
                color.setRGB(1, 0.6, 0.2); // Orange
            } else {
                color.setRGB(1, 1, 0.4); // Yellow
            }
            
            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: 2,
            vertexColors: true,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });
        
        const particles = new THREE.Points(geometry, material);
        particles.userData = { type: 'pollutionCloud', zone: position };
        
        // Remove existing cloud for this zone
        const existingClouds = window.ThreeScene?.scene?.children?.filter(
            child => child.userData.type === 'pollutionCloud' && 
                     child.userData.zone === position
        ) || [];
        existingClouds.forEach(cloud => window.ThreeScene?.scene?.remove(cloud));
        
        if (window.ThreeScene?.scene) {
            window.ThreeScene.scene.add(particles);
        }
        
        // Animate the cloud
        this.animatePollutionCloud(particles);
    },

    animatePollutionCloud(particles) {
        const positions = particles.geometry.attributes.position.array;
        const originalPositions = positions.slice();
        
        const animate = () => {
            const time = Date.now() * 0.001;
            
            for (let i = 0; i < positions.length; i += 3) {
                positions[i] = originalPositions[i] + Math.sin(time + i) * 2;
                positions[i + 1] = originalPositions[i + 1] + Math.cos(time + i) * 1;
                positions[i + 2] = originalPositions[i + 2] + Math.sin(time + i * 0.5) * 1.5;
            }
            
            particles.geometry.attributes.position.needsUpdate = true;
            
            if (window.ThreeScene?.scene?.children?.includes(particles)) {
                requestAnimationFrame(animate);
            }
        };
        
        animate();
    },

    setupPollutionOverlay() {
        // Create a semi-transparent overlay for heatmap visualization
        const overlayGeometry = new THREE.PlaneGeometry(500, 500);
        const overlayMaterial = new THREE.MeshBasicMaterial({
            transparent: true,
            opacity: 0.3,
            blending: THREE.MultiplyBlending
        });
        
        this.pollutionOverlay = new THREE.Mesh(overlayGeometry, overlayMaterial);
        this.pollutionOverlay.rotation.x = -Math.PI / 2;
        this.pollutionOverlay.position.y = 0.2;
        this.pollutionOverlay.visible = false;
        
        if (window.ThreeScene?.scene) {
            window.ThreeScene.scene.add(this.pollutionOverlay);
        }
    },

    createHeatmapTexture() {
        // Create a canvas-based heatmap texture
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');
        
        // Create gradient for heatmap
        const gradient = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
        gradient.addColorStop(0, 'rgba(255, 0, 0, 0.8)');
        gradient.addColorStop(0.3, 'rgba(255, 128, 0, 0.6)');
        gradient.addColorStop(0.6, 'rgba(255, 255, 0, 0.4)');
        gradient.addColorStop(1, 'rgba(0, 255, 0, 0.2)');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 512, 512);
        
        const texture = new THREE.CanvasTexture(canvas);
        this.pollutionOverlay.material.map = texture;
    },

    toggleHeatmapOverlay() {
        if (this.pollutionOverlay) {
            this.pollutionOverlay.visible = !this.pollutionOverlay.visible;
        }
    },

    // Simulate pollution spread based on wind
    simulatePollutionSpread(windDirection, windSpeed) {
        const windVector = new THREE.Vector2(
            Math.cos(windDirection * Math.PI / 180),
            Math.sin(windDirection * Math.PI / 180)
        ).multiplyScalar(windSpeed * 0.1);
        
        // Update pollution cloud positions based on wind
        window.ThreeScene?.scene?.children?.forEach(child => {
            if (child.userData.type === 'pollutionCloud') {
                child.position.x += windVector.x;
                child.position.z += windVector.y;
                
                // Reset position if moved too far
                if (Math.abs(child.position.x) > 300 || Math.abs(child.position.z) > 300) {
                    child.position.x = child.userData.zone.x;
                    child.position.z = child.userData.zone.z;
                }
            }
        });
    }
};

// Initialize when ThreeScene is ready
if (typeof window !== 'undefined') {
    window.addEventListener('load', () => {
        setTimeout(() => {
            if (window.ThreeScene?.scene) {
                PollutionVisualization.init();
            }
        }, 2000);
    });
}
    // Traffic Simulation Integration
    updateTrafficReduction(trafficReduction, predictedAQI) {
        // Update building colors based on traffic reduction simulation
        if (!window.ThreeScene || !window.ThreeScene.buildings) return;
        
        console.log(`Updating 3D visualization: ${trafficReduction}% traffic reduction, predicted AQI: ${predictedAQI}`);
        
        window.ThreeScene.buildings.forEach(building => {
            const zoneType = building.userData.zone;
            const zoneData = window.ThreeScene.zones[zoneType];
            
            if (zoneData) {
                // Calculate simulated AQI for this zone based on traffic reduction
                let simulatedAQI = zoneData.aqi;
                
                // Traffic zones get more benefit from traffic reduction
                if (zoneType === 'airport' || zoneType === 'highway') {
                    simulatedAQI = Math.max(40, zoneData.aqi - (trafficReduction * 1.5));
                } else if (zoneType === 'residential') {
                    simulatedAQI = Math.max(40, zoneData.aqi - (trafficReduction * 1.2));
                } else {
                    simulatedAQI = Math.max(40, zoneData.aqi - (trafficReduction * 0.8));
                }
                
                const color = this.getColorForAQI(simulatedAQI);
                building.material.color.setHex(color);
                
                // Update glow effect
                if (simulatedAQI > 150) {
                    building.material.emissive.setHex(0x330000);
                } else if (simulatedAQI > 100) {
                    building.material.emissive.setHex(0x332200);
                } else {
                    building.material.emissive.setHex(0x000000);
                }
            }
        });
        
        // Update particle systems if available
        if (typeof ParticleClouds !== 'undefined' && ParticleClouds.updateTrafficReduction) {
            ParticleClouds.updateTrafficReduction(trafficReduction);
        }
    },
    
    resetTrafficSimulation() {
        // Reset buildings to original pollution levels
        this.updateBuildingColors();
    }
};