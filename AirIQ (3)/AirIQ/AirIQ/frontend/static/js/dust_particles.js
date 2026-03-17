/**
 * Dust Particles System for NCET 3D Digital Twin
 * Creates and manages floating pollution particles with wind effects
 */

const DustParticles = {
    particleSystems: [],
    windSpeed: 5,
    windDirection: 45, // degrees
    isActive: true,
    
    // Particle system configurations
    particleConfigs: {
        dust: {
            count: 200,
            size: 2,
            color: 0xD2691E, // Sandy brown for dust
            opacity: 0.6,
            speed: 0.01,
            spread: 30
        },
        pollution: {
            count: 150,
            size: 3,
            color: 0xFF4500, // Orange red for pollution
            opacity: 0.7,
            speed: 0.015,
            spread: 25
        },
        smoke: {
            count: 100,
            size: 4,
            color: 0x696969, // Dim gray for smoke
            opacity: 0.5,
            speed: 0.02,
            spread: 20
        }
    },

    init(scene) {
        this.scene = scene;
        this.createParticleSystems();
        this.startAnimation();
        console.log('Dust Particles system initialized');
    },

    createParticleSystems() {
        // Get building data from CampusBuildings
        const buildings = window.CampusBuildings ? window.CampusBuildings.getAllBuildingsData() : {};
        
        Object.keys(buildings).forEach(buildingId => {
            const building = buildings[buildingId];
            this.createBuildingParticles(buildingId, building);
        });
        
        // Create general campus particles
        this.createGeneralParticles();
    },

    createBuildingParticles(buildingId, buildingData) {
        const aqi = buildingData.currentAQI || buildingData.baseAQI;
        
        // Only create particles for buildings with AQI > 70
        if (aqi < 70) return;
        
        const position = buildingData.coordinates || { x: 0, z: 0 };
        const particleType = this.getParticleTypeForBuilding(buildingData.type, aqi);
        const config = this.particleConfigs[particleType];
        
        // Adjust particle count based on AQI
        const particleCount = Math.floor((aqi / 100) * config.count);
        
        const particles = this.createParticleSystem(
            particleCount,
            position,
            config,
            buildingId
        );
        
        this.particleSystems.push(particles);
        this.scene.add(particles);
    },

    getParticleTypeForBuilding(buildingType, aqi) {
        switch (buildingType) {
            case 'security':
                return 'pollution'; // Vehicle emissions
            case 'residential':
                return 'smoke'; // Cooking and generator emissions
            case 'sports':
                return 'dust'; // Dust from activities
            default:
                return aqi > 120 ? 'pollution' : 'dust';
        }
    },

    createParticleSystem(count, position, config, buildingId = null) {
        const geometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(count * 3);
        const velocities = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const sizes = new Float32Array(count);
        const lifetimes = new Float32Array(count);
        
        const color = new THREE.Color(config.color);
        
        for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            
            // Initial positions around the building/area
            positions[i3] = position.x + (Math.random() - 0.5) * config.spread;
            positions[i3 + 1] = Math.random() * 20 + 5; // Height above ground
            positions[i3 + 2] = position.z + (Math.random() - 0.5) * config.spread;
            
            // Initial velocities
            velocities[i3] = (Math.random() - 0.5) * 0.02; // X velocity
            velocities[i3 + 1] = config.speed + Math.random() * 0.01; // Upward velocity
            velocities[i3 + 2] = (Math.random() - 0.5) * 0.02; // Z velocity
            
            // Colors with slight variation
            colors[i3] = color.r + (Math.random() - 0.5) * 0.1;
            colors[i3 + 1] = color.g + (Math.random() - 0.5) * 0.1;
            colors[i3 + 2] = color.b + (Math.random() - 0.5) * 0.1;
            
            // Particle sizes
            sizes[i] = config.size + Math.random() * 2;
            
            // Particle lifetimes (for recycling)
            lifetimes[i] = Math.random() * 100;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        geometry.setAttribute('lifetime', new THREE.BufferAttribute(lifetimes, 1));
        
        // Create shader material for better performance and effects
        const material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                opacity: { value: config.opacity },
                windDirection: { value: this.windDirection * Math.PI / 180 },
                windSpeed: { value: this.windSpeed }
            },
            vertexShader: `
                attribute float size;
                attribute vec3 velocity;
                attribute float lifetime;
                uniform float time;
                uniform float windDirection;
                uniform float windSpeed;
                varying vec3 vColor;
                varying float vOpacity;
                
                void main() {
                    vColor = color;
                    
                    vec3 pos = position;
                    
                    // Apply particle movement
                    pos += velocity * time;
                    
                    // Apply wind effect
                    float windX = cos(windDirection) * windSpeed * 0.01;
                    float windZ = sin(windDirection) * windSpeed * 0.01;
                    pos.x += windX * time;
                    pos.z += windZ * time;
                    
                    // Particle lifecycle (fade and recycle)
                    float life = mod(lifetime + time * 0.5, 100.0);
                    vOpacity = 1.0 - (life / 100.0);
                    
                    // Reset particles that have lived too long
                    if (life > 95.0) {
                        pos.y = 5.0 + mod(time * 10.0, 15.0);
                    }
                    
                    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                    gl_PointSize = size * (300.0 / -mvPosition.z);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                uniform float opacity;
                varying vec3 vColor;
                varying float vOpacity;
                
                void main() {
                    float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
                    float alpha = 1.0 - smoothstep(0.0, 0.5, distanceToCenter);
                    alpha *= vOpacity * opacity;
                    
                    gl_FragColor = vec4(vColor, alpha);
                }
            `,
            transparent: true,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        
        const particles = new THREE.Points(geometry, material);
        particles.userData = {
            type: 'dustParticles',
            buildingId: buildingId,
            config: config,
            startTime: Date.now(),
            originalPosition: { ...position }
        };
        
        return particles;
    },

    createGeneralParticles() {
        // Create ambient dust particles around the campus
        const ambientPositions = [
            { x: 0, z: 0 },     // Center
            { x: 50, z: 50 },   // Northeast
            { x: -50, z: 50 },  // Northwest
            { x: 50, z: -50 },  // Southeast
            { x: -50, z: -50 }  // Southwest
        ];
        
        ambientPositions.forEach((pos, index) => {
            const particles = this.createParticleSystem(
                50, // Fewer ambient particles
                pos,
                {
                    ...this.particleConfigs.dust,
                    count: 50,
                    opacity: 0.3,
                    spread: 40
                },
                `ambient_${index}`
            );
            
            this.particleSystems.push(particles);
            this.scene.add(particles);
        });
    },

    updateWindEffect(direction, speed) {
        this.windDirection = direction;
        this.windSpeed = speed;
        
        // Update all particle systems
        this.particleSystems.forEach(particles => {
            if (particles.material.uniforms) {
                particles.material.uniforms.windDirection.value = direction * Math.PI / 180;
                particles.material.uniforms.windSpeed.value = speed;
            }
        });
    },

    updateParticlesForBuilding(buildingId, newAQI) {
        // Find existing particle system for this building
        const existingIndex = this.particleSystems.findIndex(
            particles => particles.userData.buildingId === buildingId
        );
        
        if (existingIndex !== -1) {
            // Remove existing particles
            const oldParticles = this.particleSystems[existingIndex];
            this.scene.remove(oldParticles);
            this.particleSystems.splice(existingIndex, 1);
        }
        
        // Create new particles based on updated AQI
        if (newAQI > 70) {
            const buildingData = window.CampusBuildings ? 
                window.CampusBuildings.getBuildingData(buildingId) : null;
            
            if (buildingData) {
                this.createBuildingParticles(buildingId, buildingData);
            }
        }
    },

    startAnimation() {
        const animate = () => {
            if (!this.isActive) return;
            
            const time = (Date.now() - (this.startTime || Date.now())) * 0.001;
            
            // Update all particle systems
            this.particleSystems.forEach(particles => {
                if (particles.material.uniforms) {
                    particles.material.uniforms.time.value = time;
                }
            });
            
            requestAnimationFrame(animate);
        };
        
        this.startTime = Date.now();
        animate();
    },

    toggleParticles() {
        this.isActive = !this.isActive;
        
        this.particleSystems.forEach(particles => {
            particles.visible = this.isActive;
        });
        
        if (this.isActive) {
            this.startAnimation();
        }
    },

    updateParticleIntensity(factor) {
        // Adjust particle opacity based on overall pollution level
        const intensityFactor = Math.max(0.1, Math.min(1.0, factor));
        
        this.particleSystems.forEach(particles => {
            if (particles.material.uniforms) {
                const baseOpacity = particles.userData.config.opacity;
                particles.material.uniforms.opacity.value = baseOpacity * intensityFactor;
            }
        });
    },

    clearAllParticles() {
        this.particleSystems.forEach(particles => {
            this.scene.remove(particles);
            particles.geometry.dispose();
            particles.material.dispose();
        });
        
        this.particleSystems = [];
    },

    recreateParticles() {
        this.clearAllParticles();
        this.createParticleSystems();
    },

    // Get particle statistics
    getParticleStats() {
        const totalParticles = this.particleSystems.reduce((total, particles) => {
            return total + particles.geometry.attributes.position.count;
        }, 0);
        
        return {
            totalSystems: this.particleSystems.length,
            totalParticles: totalParticles,
            windSpeed: this.windSpeed,
            windDirection: this.windDirection,
            isActive: this.isActive
        };
    }
};

// Export for global access
window.DustParticles = DustParticles;