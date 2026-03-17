/**
 * NCET Simulation Controls for Campus Digital Twin
 * Handles parameter changes and their effects on campus air quality
 */

const NCETSimulationControls = {
    parameters: {
        traffic: 40,
        construction: 20,
        wind: 50,
        green: 75
    },
    
    // Base AQI values for NCET buildings
    baseAQI: {
        academic_block: 85,
        management_block: 75,
        admission_block: 90,
        hostel: 95,
        sports_ground: 65,
        security_post: 100
    },
    
    init() {
        this.setupParameterEffects();
        console.log('NCET Simulation Controls initialized');
    },

    updateParameter(type, value) {
        this.parameters[type] = parseInt(value);
        this.recalculateCampusPollution();
        this.updateVisualEffects(type, value);
    },

    recalculateCampusPollution() {
        if (typeof CampusBuildings === 'undefined') return;
        
        // Calculate new AQI values based on simulation parameters
        const trafficFactor = this.parameters.traffic / 40; // 1.0 = baseline
        const constructionFactor = this.parameters.construction / 20;
        const windFactor = this.parameters.wind / 50;
        const greenFactor = this.parameters.green / 75;
        
        // Update each building's AQI
        Object.keys(this.baseAQI).forEach(buildingId => {
            let newAQI = this.baseAQI[buildingId];
            
            // Apply traffic effects (affects all buildings)
            newAQI *= (0.8 + trafficFactor * 0.4);
            
            // Apply construction effects (campus-wide impact)
            newAQI *= (0.9 + constructionFactor * 0.3);
            
            // Apply wind effects (disperses pollution)
            newAQI *= (1.3 - windFactor * 0.3);
            
            // Apply green cover effects (campus has good green cover)
            newAQI *= (1.2 - greenFactor * 0.2);
            
            // Building-specific factors
            switch (buildingId) {
                case 'security_post':
                    // More affected by traffic due to entrance location
                    newAQI *= (1.0 + trafficFactor * 0.2);
                    break;
                case 'sports_ground':
                    // Benefits more from wind and green cover
                    newAQI *= (1.1 - windFactor * 0.15);
                    newAQI *= (1.1 - greenFactor * 0.15);
                    break;
                case 'hostel':
                    // Affected by cooking and generator emissions
                    newAQI *= 1.05;
                    break;
            }
            
            // Ensure reasonable bounds
            newAQI = Math.max(20, Math.min(250, Math.round(newAQI)));
            
            // Update building data
            if (CampusBuildings.updateBuildingAQI) {
                CampusBuildings.updateBuildingAQI(buildingId, {
                    traffic: this.parameters.traffic,
                    industrial: this.parameters.construction,
                    wind: this.parameters.wind,
                    green: this.parameters.green
                });
            }
        });
        
        // Update particle effects
        this.updateParticleEffects();
    },

    updateVisualEffects(type, value) {
        switch (type) {
            case 'traffic':
                this.updateTrafficEffects(value);
                break;
            case 'construction':
                this.updateConstructionEffects(value);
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
        // Add/remove traffic particles and vehicles
        if (typeof NCET3DScene !== 'undefined' && NCET3DScene.scene) {
            // Remove existing traffic effects
            const existingTraffic = NCET3DScene.scene.children.filter(
                child => child.userData.type === 'campusTraffic'
            );
            
            existingTraffic.forEach(traffic => {
                NCET3DScene.scene.remove(traffic);
            });
            
            // Add new traffic based on level
            const vehicleCount = Math.floor(trafficLevel / 20);
            
            for (let i = 0; i < vehicleCount; i++) {
                this.createCampusVehicle(i);
            }
        }
        
        // Update dust particles from traffic
        if (typeof DustParticles !== 'undefined') {
            const intensity = trafficLevel / 100;
            DustParticles.updateParticleIntensity(intensity);
        }
    },

    createCampusVehicle(index) {
        if (typeof NCET3DScene === 'undefined' || !NCET3DScene.scene) return;
        
        const vehicleGeometry = new THREE.BoxGeometry(4, 1.5, 8);
        const vehicleMaterial = new THREE.MeshLambertMaterial({ 
            color: Math.random() > 0.5 ? 0x333333 : 0x666666 
        });
        const vehicle = new THREE.Mesh(vehicleGeometry, vehicleMaterial);
        
        // Position on campus roads
        const roadPositions = [
            { x: 0, z: 0 },     // Main road
            { x: 30, z: 0 },    // Cross road
            { x: -30, z: 20 },  // Side road
            { x: 50, z: -30 }   // Parking area
        ];
        
        const roadPos = roadPositions[index % roadPositions.length];
        vehicle.position.set(
            roadPos.x + (Math.random() - 0.5) * 20,
            1,
            roadPos.z + (Math.random() - 0.5) * 20
        );
        
        vehicle.userData = { type: 'campusTraffic', index: index };
        vehicle.castShadow = true;
        
        NCET3DScene.scene.add(vehicle);
        
        // Animate vehicle movement
        this.animateCampusVehicle(vehicle);
    },

    animateCampusVehicle(vehicle) {
        const speed = 0.3 + Math.random() * 0.3;
        const direction = Math.random() * Math.PI * 2;
        
        const animate = () => {
            if (!NCET3DScene.scene.children.includes(vehicle)) return;
            
            vehicle.position.x += Math.cos(direction) * speed;
            vehicle.position.z += Math.sin(direction) * speed;
            
            // Keep vehicles within campus bounds
            if (Math.abs(vehicle.position.x) > 100 || Math.abs(vehicle.position.z) > 100) {
                vehicle.position.set(
                    (Math.random() - 0.5) * 50,
                    1,
                    (Math.random() - 0.5) * 50
                );
            }
            
            setTimeout(() => requestAnimationFrame(animate), 100);
        };
        
        animate();
    },

    updateConstructionEffects(constructionLevel) {
        // Add/remove construction dust and equipment
        if (typeof DustParticles !== 'undefined') {
            // Increase dust particles for construction
            const dustIntensity = 0.5 + (constructionLevel / 100) * 0.5;
            DustParticles.updateParticleIntensity(dustIntensity);
        }
        
        // Add construction equipment visual effects
        if (constructionLevel > 40) {
            this.addConstructionEquipment();
        } else {
            this.removeConstructionEquipment();
        }
    },

    addConstructionEquipment() {
        if (typeof NCET3DScene === 'undefined' || !NCET3DScene.scene) return;
        
        // Remove existing construction equipment
        this.removeConstructionEquipment();
        
        // Add construction crane
        const craneGeometry = new THREE.BoxGeometry(2, 25, 2);
        const craneMaterial = new THREE.MeshLambertMaterial({ color: 0xFFD700 });
        const crane = new THREE.Mesh(craneGeometry, craneMaterial);
        
        crane.position.set(60, 12.5, 40);
        crane.userData = { type: 'construction' };
        crane.castShadow = true;
        
        NCET3DScene.scene.add(crane);
        
        // Add construction materials
        for (let i = 0; i < 3; i++) {
            const materialGeometry = new THREE.BoxGeometry(5, 2, 3);
            const materialMesh = new THREE.Mesh(materialGeometry, craneMaterial);
            
            materialMesh.position.set(
                55 + i * 6,
                1,
                35 + i * 3
            );
            materialMesh.userData = { type: 'construction' };
            materialMesh.castShadow = true;
            
            NCET3DScene.scene.add(materialMesh);
        }
    },

    removeConstructionEquipment() {
        if (typeof NCET3DScene === 'undefined' || !NCET3DScene.scene) return;
        
        const constructionItems = NCET3DScene.scene.children.filter(
            child => child.userData.type === 'construction'
        );
        
        constructionItems.forEach(item => {
            NCET3DScene.scene.remove(item);
        });
    },

    updateWindEffects(windLevel) {
        // Update wind speed and direction effects
        const windSpeed = (windLevel / 100) * 15; // Max 15 km/h
        const windDirection = 45 + (windLevel - 50) * 1; // Vary direction slightly
        
        if (typeof DustParticles !== 'undefined') {
            DustParticles.updateWindEffect(windDirection, windSpeed);
        }
        
        // Update tree swaying animation
        this.updateTreeSwaying(windSpeed);
    },

    updateTreeSwaying(windSpeed) {
        if (typeof NCET3DScene === 'undefined' || !NCET3DScene.scene) return;
        
        // Find trees in the scene and animate them
        NCET3DScene.scene.children.forEach(child => {
            if (child.userData && child.userData.type === 'tree') {
                const swayAmount = windSpeed * 0.01;
                child.rotation.z = Math.sin(Date.now() * 0.001) * swayAmount;
            }
        });
    },

    updateGreenEffects(greenLevel) {
        // Update vegetation density and air purification effects
        this.updateVegetationDensity(greenLevel);
        this.updateAirPurificationEffects(greenLevel);
    },

    updateVegetationDensity(greenLevel) {
        if (typeof NCET3DScene === 'undefined' || !NCET3DScene.scene) return;
        
        // Remove existing additional vegetation
        const existingVegetation = NCET3DScene.scene.children.filter(
            child => child.userData.type === 'additionalVegetation'
        );
        
        existingVegetation.forEach(vegetation => {
            NCET3DScene.scene.remove(vegetation);
        });
        
        // Add vegetation based on green level
        const vegetationCount = Math.floor(greenLevel / 15);
        
        for (let i = 0; i < vegetationCount; i++) {
            this.createAdditionalTree(i);
        }
    },

    createAdditionalTree(index) {
        if (typeof NCET3DScene === 'undefined' || !NCET3DScene.scene) return;
        
        // Tree trunk
        const trunkGeometry = new THREE.CylinderGeometry(0.8, 1.2, 6);
        const trunkMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
        const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
        
        // Tree foliage
        const foliageGeometry = new THREE.SphereGeometry(4, 8, 6);
        const foliageMaterial = new THREE.MeshLambertMaterial({ 
            color: new THREE.Color().setHSL(0.3, 0.7, 0.3 + Math.random() * 0.2)
        });
        const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);
        
        // Position trees around campus
        const x = (Math.random() - 0.5) * 120;
        const z = (Math.random() - 0.5) * 120;
        
        trunk.position.set(x, 3, z);
        foliage.position.set(x, 8, z);
        
        trunk.userData = { type: 'additionalVegetation', tree: true };
        foliage.userData = { type: 'additionalVegetation', tree: true };
        
        trunk.castShadow = true;
        foliage.castShadow = true;
        
        NCET3DScene.scene.add(trunk);
        NCET3DScene.scene.add(foliage);
    },

    updateAirPurificationEffects(greenLevel) {
        // Create visual effects for air purification
        if (greenLevel > 70 && typeof DustParticles !== 'undefined') {
            // Reduce particle intensity due to air purification
            const purificationFactor = 1.0 - ((greenLevel - 70) / 30) * 0.3;
            DustParticles.updateParticleIntensity(purificationFactor);
        }
    },

    updateParticleEffects() {
        // Update dust particles based on overall campus conditions
        if (typeof DustParticles !== 'undefined') {
            const avgPollution = Object.values(this.baseAQI).reduce((sum, aqi) => sum + aqi, 0) / Object.keys(this.baseAQI).length;
            const intensityFactor = Math.max(0.2, Math.min(1.0, avgPollution / 100));
            
            DustParticles.updateParticleIntensity(intensityFactor);
        }
    },

    reset() {
        // Reset all parameters to default values
        this.parameters = {
            traffic: 40,
            construction: 20,
            wind: 50,
            green: 75
        };
        
        // Remove all simulation effects
        this.removeAllSimulationEffects();
        
        // Recalculate with default values
        this.recalculateCampusPollution();
    },

    removeAllSimulationEffects() {
        if (typeof NCET3DScene === 'undefined' || !NCET3DScene.scene) return;
        
        const effectTypes = ['campusTraffic', 'construction', 'additionalVegetation'];
        
        effectTypes.forEach(type => {
            const effects = NCET3DScene.scene.children.filter(
                child => child.userData.type === type
            );
            
            effects.forEach(effect => {
                NCET3DScene.scene.remove(effect);
            });
        });
    },

    // Get current simulation state
    getSimulationState() {
        return {
            parameters: { ...this.parameters },
            baseAQI: { ...this.baseAQI },
            timestamp: new Date().toISOString()
        };
    }
};

// Export for global access
window.NCETSimulationControls = NCETSimulationControls;

// Initialize when ready
if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            if (typeof NCET3DScene !== 'undefined' && NCET3DScene.scene) {
                NCETSimulationControls.init();
            }
        }, 2000);
    });
}