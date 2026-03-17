/**
 * Simulation Controls for Digital Twin
 * Handles dynamic parameter changes and their effects on pollution levels
 */

const SimulationControls = {
    parameters: {
        traffic: 50,
        industrial: 30,
        wind: 40,
        green: 60
    },
    
    baseAQI: {
        airport: 132,
        residential: 95,
        industrial: 168
    },
    
    init() {
        this.setupParameterEffects();
    },

    updateParameter(type, value) {
        this.parameters[type] = parseInt(value);
        this.recalculatePollution();
        this.updateVisualEffects(type, value);
    },

    recalculatePollution() {
        // Calculate new AQI values based on simulation parameters
        const trafficFactor = this.parameters.traffic / 50; // 1.0 = baseline
        const industrialFactor = this.parameters.industrial / 30; // 1.0 = baseline
        const windFactor = this.parameters.wind / 40; // Higher wind = lower pollution
        const greenFactor = this.parameters.green / 60; // More green = lower pollution
        
        // Update zone AQI values
        Object.keys(window.ThreeScene?.zones || {}).forEach(zoneType => {
            const zone = window.ThreeScene.zones[zoneType];
            let newAQI = this.baseAQI[zoneType] || 100;
            
            // Apply traffic effects (affects all zones)
            newAQI *= (0.7 + trafficFactor * 0.6);
            
            // Apply industrial effects (stronger on industrial zones)
            if (zoneType === 'industrial') {
                newAQI *= (0.5 + industrialFactor * 1.0);
            } else {
                newAQI *= (0.8 + industrialFactor * 0.4);
            }
            
            // Apply wind effects (disperses pollution)
            newAQI *= (1.5 - windFactor * 0.5);
            
            // Apply green cover effects (absorbs pollution)
            newAQI *= (1.3 - greenFactor * 0.3);
            
            // Ensure reasonable bounds
            newAQI = Math.max(20, Math.min(300, Math.round(newAQI)));
            
            zone.aqi = newAQI;
            zone.pm25 = Math.round(newAQI * 0.4);
            zone.forecast = Math.round(newAQI * (0.95 + Math.random() * 0.1));
        });
        
        // Update pollution visualization
        if (typeof PollutionVisualization !== 'undefined' && window.ThreeScene?.zones) {
            PollutionVisualization.updatePollutionLevels(window.ThreeScene.zones);
        }
        
        // Update particle flows
        this.updateParticleFlows();
    },

    updateVisualEffects(type, value) {
        switch (type) {
            case 'traffic':
                this.updateTrafficEffects(value);
                break;
            case 'industrial':
                this.updateIndustrialEffects(value);
                break;
            case 'wind':
                this.updateWindEffects(value);
                break;
            case 'green':
                this.updateGreenEffects(value);
                break;
        }
    },

    updateTrafficEffects(trafficLevel) {
        // Add/remove traffic particles on roads
        const existingTraffic = window.ThreeScene?.scene?.children?.filter(
            child => child.userData.type === 'traffic'
        ) || [];
        
        // Remove existing traffic
        existingTraffic.forEach(traffic => {
            window.ThreeScene?.scene?.remove(traffic);
        });
        
        // Add new traffic based on level
        const vehicleCount = Math.floor(trafficLevel / 10);
        
        for (let i = 0; i < vehicleCount; i++) {
            const vehicleGeometry = new THREE.BoxGeometry(3, 1, 6);
            const vehicleMaterial = new THREE.MeshLambertMaterial({ 
                color: Math.random() > 0.5 ? 0x333333 : 0x666666 
            });
            const vehicle = new THREE.Mesh(vehicleGeometry, vehicleMaterial);
            
            // Position on roads
            vehicle.position.set(
                (Math.random() - 0.5) * 400,
                1,
                Math.random() > 0.5 ? 0 : 50 // Main roads
            );
            
            vehicle.userData = { type: 'traffic' };
            if (window.ThreeScene?.scene) {
                window.ThreeScene.scene.add(vehicle);
            }
            
            // Animate vehicle movement
            this.animateVehicle(vehicle);
        }
        
        // Update exhaust emissions
        this.updateExhaustEmissions(trafficLevel);
    },

    animateVehicle(vehicle) {
        const speed = 0.5 + Math.random() * 0.5;
        const direction = Math.random() > 0.5 ? 1 : -1;
        
        const animate = () => {
            if (!window.ThreeScene?.scene?.children?.includes(vehicle)) return;
            
            vehicle.position.x += speed * direction;
            
            // Reset position if moved too far
            if (Math.abs(vehicle.position.x) > 250) {
                vehicle.position.x = -250 * direction;
            }
            
            requestAnimationFrame(animate);
        };
        
        animate();
    },

    updateExhaustEmissions(trafficLevel) {
        // Create exhaust particle systems based on traffic level
        const emissionIntensity = trafficLevel / 100;
        
        if (emissionIntensity > 0.3 && typeof ParticleClouds !== 'undefined') {
            // Add exhaust emissions along roads
            ParticleClouds.addEmissionSource(
                new THREE.Vector3(0, 2, 0), 
                Math.floor(emissionIntensity * 100)
            );
            ParticleClouds.addEmissionSource(
                new THREE.Vector3(50, 2, 0), 
                Math.floor(emissionIntensity * 80)
            );
        }
    },

    updateIndustrialEffects(industrialLevel) {
        // Update industrial building emissions
        const industrialZone = window.ThreeScene?.zones?.industrial;
        if (industrialZone) {
            industrialZone.buildings.forEach((building, index) => {
                // Add smokestacks for high industrial activity
                if (industrialLevel > 50) {
                    this.addSmokestack(building, industrialLevel);
                } else {
                    this.removeSmokestack(building);
                }
            });
        }
    },

    addSmokestack(building, intensity) {
        // Remove existing smokestack
        this.removeSmokestack(building);
        
        // Create smokestack
        const stackGeometry = new THREE.CylinderGeometry(1, 1, 15);
        const stackMaterial = new THREE.MeshLambertMaterial({ color: 0x444444 });
        const smokestack = new THREE.Mesh(stackGeometry, stackMaterial);
        
        smokestack.position.copy(building.position);
        smokestack.position.y += building.geometry.parameters.height / 2 + 7.5;
        smokestack.userData = { type: 'smokestack', parent: building };
        
        if (window.ThreeScene?.scene) {
            window.ThreeScene.scene.add(smokestack);
        }
        
        // Add smoke particles
        if (typeof ParticleClouds !== 'undefined') {
            const smokePosition = smokestack.position.clone();
            smokePosition.y += 7.5;
            ParticleClouds.addEmissionSource(smokePosition, intensity);
        }
    },

    removeSmokestack(building) {
        const smokestacks = window.ThreeScene?.scene?.children?.filter(
            child => child.userData.type === 'smokestack' && 
                     child.userData.parent === building
        ) || [];
        
        smokestacks.forEach(stack => {
            window.ThreeScene?.scene?.remove(stack);
        });
    },

    updateWindEffects(windLevel) {
        // Update wind speed and direction effects
        const windSpeed = windLevel / 100 * 30; // Max 30 km/h
        const windDirection = 45 + (windLevel - 50) * 2; // Vary direction slightly
        
        if (typeof ParticleClouds !== 'undefined') {
            ParticleClouds.updateWindDirection(windDirection, windSpeed);
        }
        
        // Update pollution dispersion
        this.updatePollutionDispersion(windLevel);
    },

    updatePollutionDispersion(windLevel) {
        // Higher wind disperses pollution more effectively
        const dispersionFactor = windLevel / 100;
        
        // Update particle cloud opacity and spread
        window.ThreeScene?.scene?.children?.forEach(child => {
            if (child.userData.type === 'pollutionCloud') {
                child.material.opacity = 0.8 - dispersionFactor * 0.4;
                
                // Spread particles more with higher wind
                const positions = child.geometry.attributes.position.array;
                const spreadFactor = 1 + dispersionFactor;
                
                for (let i = 0; i < positions.length; i += 3) {
                    positions[i] *= spreadFactor;
                    positions[i + 2] *= spreadFactor;
                }
                
                child.geometry.attributes.position.needsUpdate = true;
            }
        });
    },

    updateGreenEffects(greenLevel) {
        // Update vegetation and its pollution absorption effects
        this.updateVegetationDensity(greenLevel);
        this.updateAirPurificationEffects(greenLevel);
    },

    updateVegetationDensity(greenLevel) {
        // Remove existing additional vegetation
        const existingVegetation = ThreeScene.scene.children.filter(
            child => child.userData.type === 'additionalVegetation'
        );
        
        existingVegetation.forEach(vegetation => {
            ThreeScene.scene.remove(vegetation);
        });
        
        // Add vegetation based on green level
        const vegetationCount = Math.floor(greenLevel / 10);
        
        for (let i = 0; i < vegetationCount; i++) {
            const treeGeometry = new THREE.ConeGeometry(3, 12);
            const treeMaterial = new THREE.MeshLambertMaterial({ 
                color: new THREE.Color().setHSL(0.3, 0.7, 0.3 + Math.random() * 0.2)
            });
            const tree = new THREE.Mesh(treeGeometry, treeMaterial);
            
            tree.position.set(
                (Math.random() - 0.5) * 300,
                6,
                (Math.random() - 0.5) * 300
            );
            
            tree.userData = { type: 'additionalVegetation' };
            ThreeScene.scene.add(tree);
        }
    },

    updateAirPurificationEffects(greenLevel) {
        // Create visual effects for air purification
        if (greenLevel > 70) {
            // Add clean air particles around vegetation
            const cleanAirGeometry = new THREE.BufferGeometry();
            const particleCount = greenLevel * 5;
            const positions = new Float32Array(particleCount * 3);
            const colors = new Float32Array(particleCount * 3);
            
            for (let i = 0; i < particleCount; i++) {
                const i3 = i * 3;
                
                positions[i3] = (Math.random() - 0.5) * 400;
                positions[i3 + 1] = Math.random() * 30 + 5;
                positions[i3 + 2] = (Math.random() - 0.5) * 400;
                
                // Green/blue particles for clean air
                colors[i3] = 0.2 + Math.random() * 0.3;     // R
                colors[i3 + 1] = 0.8 + Math.random() * 0.2; // G
                colors[i3 + 2] = 0.4 + Math.random() * 0.3; // B
            }
            
            cleanAirGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            cleanAirGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            
            const cleanAirMaterial = new THREE.PointsMaterial({
                size: 1.5,
                vertexColors: true,
                transparent: true,
                opacity: 0.4,
                blending: THREE.AdditiveBlending
            });
            
            const cleanAirParticles = new THREE.Points(cleanAirGeometry, cleanAirMaterial);
            cleanAirParticles.userData = { type: 'cleanAir' };
            
            // Remove existing clean air particles
            const existingCleanAir = ThreeScene.scene.children.filter(
                child => child.userData.type === 'cleanAir'
            );
            existingCleanAir.forEach(particles => {
                ThreeScene.scene.remove(particles);
            });
            
            ThreeScene.scene.add(cleanAirParticles);
            
            // Animate clean air particles
            this.animateCleanAirParticles(cleanAirParticles);
        }
    },

    animateCleanAirParticles(particles) {
        const positions = particles.geometry.attributes.position.array;
        const originalPositions = positions.slice();
        
        const animate = () => {
            if (!ThreeScene.scene.children.includes(particles)) return;
            
            const time = Date.now() * 0.0005;
            
            for (let i = 0; i < positions.length; i += 3) {
                positions[i] = originalPositions[i] + Math.sin(time + i * 0.01) * 5;
                positions[i + 1] = originalPositions[i + 1] + Math.cos(time + i * 0.01) * 2;
                positions[i + 2] = originalPositions[i + 2] + Math.sin(time + i * 0.005) * 3;
            }
            
            particles.geometry.attributes.position.needsUpdate = true;
            requestAnimationFrame(animate);
        };
        
        animate();
    },

    updateParticleFlows() {
        // Update existing particle flows based on new pollution levels
        if (typeof ParticleClouds !== 'undefined') {
            ParticleClouds.particleSystems.forEach(system => {
                const zone = system.userData.zone;
                const newIntensity = zone.aqi;
                
                // Update particle count and colors based on new AQI
                const colors = system.geometry.attributes.color.array;
                const newColor = ParticleClouds.getPollutionColor(newIntensity);
                
                for (let i = 0; i < colors.length; i += 3) {
                    colors[i] = newColor.r;
                    colors[i + 1] = newColor.g;
                    colors[i + 2] = newColor.b;
                }
                
                system.geometry.attributes.color.needsUpdate = true;
                system.material.uniforms.opacity.value = Math.min(newIntensity / 200, 0.8);
            });
        }
    },

    reset() {
        // Reset all parameters to default values
        this.parameters = {
            traffic: 50,
            industrial: 30,
            wind: 40,
            green: 60
        };
        
        // Reset zone AQI to base values
        Object.keys(ThreeScene.zones).forEach(zoneType => {
            const zone = ThreeScene.zones[zoneType];
            zone.aqi = this.baseAQI[zoneType] || 100;
            zone.pm25 = Math.round(zone.aqi * 0.4);
            zone.forecast = Math.round(zone.aqi * 1.05);
        });
        
        // Remove all simulation effects
        this.removeAllSimulationEffects();
        
        // Update visualization
        if (typeof PollutionVisualization !== 'undefined') {
            PollutionVisualization.updatePollutionLevels(ThreeScene.zones);
        }
    },

    removeAllSimulationEffects() {
        const effectTypes = ['traffic', 'smokestack', 'additionalVegetation', 'cleanAir'];
        
        effectTypes.forEach(type => {
            const effects = ThreeScene.scene.children.filter(
                child => child.userData.type === type
            );
            
            effects.forEach(effect => {
                ThreeScene.scene.remove(effect);
            });
        });
    }
};

// Initialize when ready
if (typeof window !== 'undefined') {
    window.addEventListener('load', () => {
        setTimeout(() => {
            if (window.ThreeScene?.scene) {
                SimulationControls.init();
            }
        }, 4000);
    });
}