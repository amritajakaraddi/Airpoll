/**
 * Pollution Particles System for Enhanced 3D Digital Twin
 * Creates realistic pollution particle effects above buildings
 */

class PollutionParticles {
    constructor(scene) {
        this.scene = scene;
        this.particleSystems = [];
        this.windDirection = 45; // degrees
        this.windSpeed = 5; // km/h
        this.isActive = true;
        this.visible = false;
        
        // Particle system parameters
        this.particleConfig = {
            count: 300,
            size: 2,
            opacity: 0.6,
            speed: 0.02,
            spread: 50,
            maxHeight: 80
        };
        
        this.init();
    }
    
    init() {
        this.createMainParticleSystem();
        this.startAnimation();
        console.log('Pollution Particles system initialized');
    }
    
    createMainParticleSystem() {
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(this.particleConfig.count * 3);
        const velocities = new Float32Array(this.particleConfig.count * 3);
        const colors = new Float32Array(this.particleConfig.count * 3);
        const sizes = new Float32Array(this.particleConfig.count);
        
        // Initialize particles
        for (let i = 0; i < this.particleConfig.count; i++) {
            this.resetParticle(i, positions, velocities, colors, sizes);
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        // Create material
        const material = new THREE.PointsMaterial({
            size: this.particleConfig.size,
            vertexColors: true,
            transparent: true,
            opacity: this.particleConfig.opacity,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            map: this.createParticleTexture()
        });
        
        const particles = new THREE.Points(geometry, material);
        particles.userData = { type: 'mainPollutionParticles' };
        particles.visible = this.visible;
        
        this.particleSystems.push(particles);
        this.scene.add(particles);
    }
    
    resetParticle(index, positions, velocities, colors, sizes) {
        const i3 = index * 3;
        
        // Random position within the area
        positions[i3] = (Math.random() - 0.5) * 800; // X
        positions[i3 + 1] = Math.random() * this.particleConfig.maxHeight + 10; // Y (height)
        positions[i3 + 2] = (Math.random() - 0.5) * 800; // Z
        
        // Initial velocities (mostly upward with some random drift)
        velocities[i3] = (Math.random() - 0.5) * 0.05; // X velocity
        velocities[i3 + 1] = this.particleConfig.speed + Math.random() * 0.01; // Upward velocity
        velocities[i3 + 2] = (Math.random() - 0.5) * 0.05; // Z velocity
        
        // Particle color (pollution-like colors)
        const colorType = Math.random();
        if (colorType < 0.4) {
            // Gray smoke
            colors[i3] = 0.5 + Math.random() * 0.2;     // R
            colors[i3 + 1] = 0.5 + Math.random() * 0.2; // G
            colors[i3 + 2] = 0.5 + Math.random() * 0.2; // B
        } else if (colorType < 0.7) {
            // Brown dust
            colors[i3] = 0.7 + Math.random() * 0.2;     // R
            colors[i3 + 1] = 0.5 + Math.random() * 0.2; // G
            colors[i3 + 2] = 0.3 + Math.random() * 0.1; // B
        } else {
            // Yellow/orange pollution
            colors[i3] = 0.9 + Math.random() * 0.1;     // R
            colors[i3 + 1] = 0.7 + Math.random() * 0.2; // G
            colors[i3 + 2] = 0.3 + Math.random() * 0.1; // B
        }
        
        // Particle size
        sizes[index] = this.particleConfig.size + Math.random() * 1.5;
    }
    
    createParticleTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 32;
        const context = canvas.getContext('2d');
        
        // Create radial gradient for soft particle
        const gradient = context.createRadialGradient(16, 16, 0, 16, 16, 16);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(0.4, 'rgba(255, 255, 255, 0.8)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        context.fillStyle = gradient;
        context.fillRect(0, 0, 32, 32);
        
        return new THREE.CanvasTexture(canvas);
    }
    
    update(buildings) {
        if (!buildings || buildings.length === 0) return;
        
        // Calculate pollution intensity
        const avgAQI = buildings.reduce((sum, b) => sum + (b.userData?.aqi || 85), 0) / buildings.length;
        const intensity = Math.max(0.2, Math.min(1.0, avgAQI / 150));
        
        // Update particle opacity based on pollution level
        this.particleSystems.forEach(particles => {
            if (particles.material.opacity !== undefined) {
                particles.material.opacity = this.particleConfig.opacity * intensity;
            }
        });
        
        // Create localized clouds for highly polluted buildings
        this.updateLocalizedClouds(buildings);
    }
    
    updateLocalizedClouds(buildings) {
        // Remove existing localized clouds
        const existingClouds = this.particleSystems.filter(
            particles => particles.userData.type === 'localizedCloud'
        );
        
        existingClouds.forEach(cloud => {
            this.scene.remove(cloud);
            cloud.geometry.dispose();
            cloud.material.dispose();
        });
        
        // Remove from array
        this.particleSystems = this.particleSystems.filter(
            particles => particles.userData.type !== 'localizedCloud'
        );
        
        // Create new clouds for highly polluted buildings
        buildings.forEach(building => {
            if ((building.userData?.aqi || 85) > 120) {
                this.createBuildingCloud(building);
            }
        });
    }
    
    createBuildingCloud(building) {
        const aqi = building.userData?.aqi || 85;
        const cloudSize = Math.min(50, Math.floor(aqi / 3));
        
        if (cloudSize < 10) return;
        
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(cloudSize * 3);
        const colors = new Float32Array(cloudSize * 3);
        const sizes = new Float32Array(cloudSize);
        
        const buildingPos = building.position;
        const buildingHeight = building.userData?.height || 15;
        
        for (let i = 0; i < cloudSize; i++) {
            const i3 = i * 3;
            
            // Position particles above the building
            positions[i3] = buildingPos.x + (Math.random() - 0.5) * 25;
            positions[i3 + 1] = buildingHeight + 8 + Math.random() * 15;
            positions[i3 + 2] = buildingPos.z + (Math.random() - 0.5) * 25;
            
            // Color based on AQI level
            const intensity = Math.min(1.0, aqi / 200);
            colors[i3] = 0.6 + intensity * 0.4;     // R
            colors[i3 + 1] = 0.4 + intensity * 0.2; // G
            colors[i3 + 2] = 0.2;                   // B
            
            sizes[i] = 1.5 + Math.random() * 1.5;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        const material = new THREE.PointsMaterial({
            size: 2.5,
            vertexColors: true,
            transparent: true,
            opacity: 0.7,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            map: this.createParticleTexture()
        });
        
        const cloud = new THREE.Points(geometry, material);
        cloud.userData = { 
            type: 'localizedCloud', 
            buildingId: building.userData?.buildingId || 'unknown',
            startTime: Date.now()
        };
        cloud.visible = this.visible;
        
        this.particleSystems.push(cloud);
        this.scene.add(cloud);
        
        // Start animation for this cloud
        this.animateLocalizedCloud(cloud);
    }
    
    animateLocalizedCloud(cloud) {
        const positions = cloud.geometry.attributes.position.array;
        const originalPositions = positions.slice();
        
        const animate = () => {
            if (!this.scene.children.includes(cloud)) return;
            
            const time = (Date.now() - cloud.userData.startTime) * 0.0005;
            
            for (let i = 0; i < positions.length; i += 3) {
                // Add gentle movement
                positions[i] = originalPositions[i] + Math.sin(time + i * 0.01) * 2;
                positions[i + 1] = originalPositions[i + 1] + time * 5; // Slow upward movement
                positions[i + 2] = originalPositions[i + 2] + Math.cos(time + i * 0.01) * 1.5;
                
                // Reset particles that have moved too high
                if (positions[i + 1] > originalPositions[i + 1] + 30) {
                    positions[i + 1] = originalPositions[i + 1];
                }
            }
            
            cloud.geometry.attributes.position.needsUpdate = true;
            
            if (this.isActive) {
                requestAnimationFrame(animate);
            }
        };
        
        animate();
    }
    
    animate() {
        if (!this.isActive) return;
        
        const time = Date.now() * 0.001;
        
        // Animate main particle system
        this.particleSystems.forEach(particles => {
            if (particles.userData.type === 'mainPollutionParticles') {
                const positions = particles.geometry.attributes.position.array;
                const velocities = particles.geometry.attributes.velocity.array;
                
                for (let i = 0; i < positions.length; i += 3) {
                    // Apply velocities
                    positions[i] += velocities[i];
                    positions[i + 1] += velocities[i + 1];
                    positions[i + 2] += velocities[i + 2];
                    
                    // Apply wind effect
                    const windX = Math.cos(this.windDirection * Math.PI / 180) * this.windSpeed * 0.01;
                    const windZ = Math.sin(this.windDirection * Math.PI / 180) * this.windSpeed * 0.01;
                    positions[i] += windX;
                    positions[i + 2] += windZ;
                    
                    // Reset particles that have moved too far
                    if (positions[i + 1] > this.particleConfig.maxHeight + 20 || 
                        Math.abs(positions[i]) > 500 || 
                        Math.abs(positions[i + 2]) > 500) {
                        
                        // Reset particle position
                        positions[i] = (Math.random() - 0.5) * 800;
                        positions[i + 1] = 10 + Math.random() * 20;
                        positions[i + 2] = (Math.random() - 0.5) * 800;
                    }
                }
                
                particles.geometry.attributes.position.needsUpdate = true;
            }
        });
    }
    
    startAnimation() {
        const animate = () => {
            this.animate();
            if (this.isActive) {
                requestAnimationFrame(animate);
            }
        };
        animate();
    }
    
    show() {
        this.visible = true;
        this.particleSystems.forEach(particles => {
            particles.visible = true;
        });
    }
    
    hide() {
        this.visible = false;
        this.particleSystems.forEach(particles => {
            particles.visible = false;
        });
    }
    
    updateWind(direction, speed) {
        this.windDirection = direction;
        this.windSpeed = speed;
    }
    
    setIntensity(factor) {
        const intensity = Math.max(0.1, Math.min(1.0, factor));
        
        this.particleSystems.forEach(particles => {
            if (particles.material.opacity !== undefined) {
                particles.material.opacity = this.particleConfig.opacity * intensity;
            }
        });
    }
    
    clear() {
        this.isActive = false;
        
        this.particleSystems.forEach(particles => {
            this.scene.remove(particles);
            particles.geometry.dispose();
            particles.material.dispose();
        });
        
        this.particleSystems = [];
    }
    
    getStats() {
        const totalParticles = this.particleSystems.reduce((total, particles) => {
            return total + particles.geometry.attributes.position.count;
        }, 0);
        
        return {
            totalSystems: this.particleSystems.length,
            totalParticles: totalParticles,
            windSpeed: this.windSpeed,
            windDirection: this.windDirection,
            isActive: this.isActive,
            visible: this.visible
        };
    }
}

// Export for global access
window.PollutionParticles = PollutionParticles;