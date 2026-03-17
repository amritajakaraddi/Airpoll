/**
 * Particle Clouds System for Advanced Pollution Visualization
 * Creates animated particle systems to represent pollution flow
 */

const ParticleClouds = {
    particleSystems: [],
    windDirection: 45, // degrees
    windSpeed: 10, // km/h
    isFlowVisible: true,
    
    init() {
        this.createWindArrows();
        this.setupParticleFlow();
    },

    createWindArrows() {
        // Create wind direction indicators
        this.windArrows = [];
        
        for (let i = 0; i < 8; i++) {
            const arrowGeometry = new THREE.ConeGeometry(2, 8, 4);
            const arrowMaterial = new THREE.MeshBasicMaterial({ 
                color: 0x00ffff,
                transparent: true,
                opacity: 0.7
            });
            const arrow = new THREE.Mesh(arrowGeometry, arrowMaterial);
            
            // Position arrows around the city
            const angle = (i / 8) * Math.PI * 2;
            const radius = 200;
            arrow.position.set(
                Math.cos(angle) * radius,
                30,
                Math.sin(angle) * radius
            );
            
            // Point in wind direction
            arrow.rotation.z = -this.windDirection * Math.PI / 180;
            arrow.visible = false;
            
            this.windArrows.push(arrow);
            if (window.ThreeScene?.scene) {
                window.ThreeScene.scene.add(arrow);
            }
        }
    },

    setupParticleFlow() {
        // Create particle flow systems for each pollution source
        Object.keys(window.ThreeScene?.zones || {}).forEach(zoneType => {
            const zone = window.ThreeScene.zones[zoneType];
            if (zone.aqi > 80) { // Only create flow for polluted zones
                this.createParticleFlow(zone);
            }
        });
    },

    createParticleFlow(zone) {
        const particleCount = Math.min(zone.aqi * 3, 1000);
        const geometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(particleCount * 3);
        const velocities = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);
        
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            
            // Initial positions around the zone center
            positions[i3] = zone.center.x + (Math.random() - 0.5) * 50;
            positions[i3 + 1] = Math.random() * 40 + 5;
            positions[i3 + 2] = zone.center.z + (Math.random() - 0.5) * 50;
            
            // Velocities based on wind direction and speed
            const windRadians = this.windDirection * Math.PI / 180;
            const speed = (this.windSpeed / 10) * (0.5 + Math.random() * 0.5);
            velocities[i3] = Math.cos(windRadians) * speed;
            velocities[i3 + 1] = (Math.random() - 0.5) * 0.2; // Slight vertical movement
            velocities[i3 + 2] = Math.sin(windRadians) * speed;
            
            // Colors based on pollution type and intensity
            const color = this.getPollutionColor(zone.aqi);
            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;
            
            // Particle sizes
            sizes[i] = Math.random() * 3 + 1;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        const material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                opacity: { value: 0.6 }
            },
            vertexShader: `
                attribute float size;
                attribute vec3 velocity;
                uniform float time;
                varying vec3 vColor;
                
                void main() {
                    vColor = color;
                    
                    vec3 pos = position;
                    pos += velocity * time;
                    
                    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                    gl_PointSize = size * (300.0 / -mvPosition.z);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                uniform float opacity;
                varying vec3 vColor;
                
                void main() {
                    float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
                    float alpha = 1.0 - smoothstep(0.0, 0.5, distanceToCenter);
                    
                    gl_FragColor = vec4(vColor, alpha * opacity);
                }
            `,
            transparent: true,
            vertexColors: true,
            blending: THREE.AdditiveBlending
        });
        
        const particles = new THREE.Points(geometry, material);
        particles.userData = { 
            type: 'particleFlow', 
            zone: zone,
            startTime: Date.now()
        };
        
        this.particleSystems.push(particles);
        if (window.ThreeScene?.scene) {
            window.ThreeScene.scene.add(particles);
        }
        
        // Start animation
        this.animateParticleFlow(particles);
    },

    animateParticleFlow(particles) {
        const animate = () => {
            if (!window.ThreeScene?.scene?.children?.includes(particles)) return;
            
            const time = (Date.now() - particles.userData.startTime) * 0.001;
            particles.material.uniforms.time.value = time;
            
            // Reset particles that have moved too far
            const positions = particles.geometry.attributes.position.array;
            const velocities = particles.geometry.attributes.velocity.array;
            const zone = particles.userData.zone;
            
            for (let i = 0; i < positions.length; i += 3) {
                const x = positions[i] + velocities[i] * time;
                const z = positions[i + 2] + velocities[i + 2] * time;
                
                // Reset if particle moved too far from origin
                if (Math.abs(x - zone.center.x) > 150 || Math.abs(z - zone.center.z) > 150) {
                    positions[i] = zone.center.x + (Math.random() - 0.5) * 50;
                    positions[i + 2] = zone.center.z + (Math.random() - 0.5) * 50;
                    particles.userData.startTime = Date.now();
                }
            }
            
            requestAnimationFrame(animate);
        };
        
        animate();
    },

    getPollutionColor(aqi) {
        if (aqi <= 50) return new THREE.Color(0x00ff00);      // Green
        if (aqi <= 100) return new THREE.Color(0xffff00);     // Yellow  
        if (aqi <= 150) return new THREE.Color(0xff8000);     // Orange
        return new THREE.Color(0xff0000);                     // Red
    },

    updateWindDirection(direction, speed) {
        this.windDirection = direction;
        this.windSpeed = speed;
        
        // Update wind arrows
        this.windArrows.forEach(arrow => {
            arrow.rotation.z = -direction * Math.PI / 180;
        });
        
        // Update particle velocities
        this.particleSystems.forEach(particles => {
            const velocities = particles.geometry.attributes.velocity.array;
            const windRadians = direction * Math.PI / 180;
            const windSpeedFactor = speed / 10;
            
            for (let i = 0; i < velocities.length; i += 3) {
                const speedMultiplier = 0.5 + Math.random() * 0.5;
                velocities[i] = Math.cos(windRadians) * windSpeedFactor * speedMultiplier;
                velocities[i + 2] = Math.sin(windRadians) * windSpeedFactor * speedMultiplier;
            }
            
            particles.geometry.attributes.velocity.needsUpdate = true;
            particles.userData.startTime = Date.now(); // Reset animation
        });
    },

    toggleFlow() {
        this.isFlowVisible = !this.isFlowVisible;
        
        // Toggle particle systems visibility
        this.particleSystems.forEach(particles => {
            particles.visible = this.isFlowVisible;
        });
        
        // Toggle wind arrows visibility
        this.windArrows.forEach(arrow => {
            arrow.visible = this.isFlowVisible;
        });
    },

    addEmissionSource(position, intensity) {
        // Add a new pollution emission source
        const emissionGeometry = new THREE.SphereGeometry(5, 16, 16);
        const emissionMaterial = new THREE.MeshBasicMaterial({
            color: this.getPollutionColor(intensity),
            transparent: true,
            opacity: 0.5
        });
        
        const emission = new THREE.Mesh(emissionGeometry, emissionMaterial);
        emission.position.copy(position);
        emission.userData = { type: 'emissionSource', intensity: intensity };
        
        if (window.ThreeScene?.scene) {
            window.ThreeScene.scene.add(emission);
        }
        
        // Create particle stream from this source
        this.createEmissionStream(emission);
    },

    createEmissionStream(source) {
        const streamCount = source.userData.intensity * 2;
        const geometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(streamCount * 3);
        const colors = new Float32Array(streamCount * 3);
        
        for (let i = 0; i < streamCount; i++) {
            const i3 = i * 3;
            
            positions[i3] = source.position.x;
            positions[i3 + 1] = source.position.y;
            positions[i3 + 2] = source.position.z;
            
            const color = this.getPollutionColor(source.userData.intensity);
            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: 3,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });
        
        const stream = new THREE.Points(geometry, material);
        stream.userData = { type: 'emissionStream', source: source };
        
        if (window.ThreeScene?.scene) {
            window.ThreeScene.scene.add(stream);
        }
        
        // Animate the emission stream
        this.animateEmissionStream(stream);
    },

    animateEmissionStream(stream) {
        const positions = stream.geometry.attributes.position.array;
        const source = stream.userData.source;
        
        const animate = () => {
            if (!window.ThreeScene?.scene?.children?.includes(stream)) return;
            
            const time = Date.now() * 0.001;
            
            for (let i = 0; i < positions.length; i += 3) {
                const particleIndex = i / 3;
                const height = Math.sin(time + particleIndex * 0.1) * 10 + source.position.y + 10;
                const spread = Math.cos(time + particleIndex * 0.2) * 5;
                
                positions[i] = source.position.x + spread;
                positions[i + 1] = height;
                positions[i + 2] = source.position.z + spread;
            }
            
            stream.geometry.attributes.position.needsUpdate = true;
            requestAnimationFrame(animate);
        };
        
        animate();
    }
};

// Initialize when ThreeScene is ready
if (typeof window !== 'undefined') {
    window.addEventListener('load', () => {
        setTimeout(() => {
            if (window.ThreeScene?.scene) {
                ParticleClouds.init();
            }
        }, 3000);
    });
}