/**
 * NCET 3D Scene Manager for Digital Twin
 * Handles 3D campus model creation, lighting, and camera controls
 */

const NCET3DScene = {
    scene: null,
    camera: null,
    renderer: null,
    controls: null,
    buildings: [],
    selectedBuilding: null,
    
    // NCET Campus coordinates
    campusCenter: { lat: 13.2858, lng: 77.7270 },
    
    // Campus building data
    campusBuildings: {
        academic_block: {
            name: 'NCET Main Academic Block',
            position: { x: 0, y: 20, z: 0 },
            dimensions: { width: 60, height: 40, depth: 30 },
            color: 0x4a90e2,
            aqi: 85,
            type: 'academic'
        },
        management_block: {
            name: 'Management Studies Block',
            position: { x: -80, y: 15, z: 20 },
            dimensions: { width: 40, height: 30, depth: 25 },
            color: 0x5cb85c,
            aqi: 75,
            type: 'academic'
        },
        admission_block: {
            name: 'Admission Block',
            position: { x: 70, y: 10, z: -30 },
            dimensions: { width: 35, height: 20, depth: 20 },
            color: 0xf0ad4e,
            aqi: 90,
            type: 'administrative'
        },
        hostel: {
            name: 'Student Hostel',
            position: { x: -50, y: 22.5, z: -60 },
            dimensions: { width: 30, height: 45, depth: 30 },
            color: 0xd9534f,
            aqi: 95,
            type: 'residential'
        },
        sports_ground: {
            name: 'Sports Ground Pavilion',
            position: { x: 40, y: 8, z: 50 },
            dimensions: { width: 50, height: 16, depth: 20 },
            color: 0x17a2b8,
            aqi: 65,
            type: 'sports'
        },
        security_post: {
            name: 'Security Check Post',
            position: { x: 90, y: 5, z: 10 },
            dimensions: { width: 15, height: 10, depth: 10 },
            color: 0x6c757d,
            aqi: 100,
            type: 'security'
        }
    },

    init(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error('Container not found:', containerId);
            return;
        }
        
        console.log('Initializing NCET 3D Scene...');
        
        this.setupScene();
        this.setupCamera();
        this.setupRenderer();
        this.setupLighting();
        this.setupControls();
        this.createCampusModel();
        this.setupMouseEvents();
        this.animate();
        
        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
        
        // Initialize dust particles after scene is ready
        setTimeout(() => {
            if (typeof DustParticles !== 'undefined') {
                DustParticles.init(this.scene);
            }
        }, 1000);
        
        // Add real-time stats overlay
        this.createStatsOverlay();
        
        console.log('NCET 3D Scene initialized successfully');
    },

    createStatsOverlay() {
        // Create a stats display overlay
        const statsDiv = document.createElement('div');
        statsDiv.id = 'scene-stats-overlay';
        statsDiv.style.cssText = `
            position: absolute;
            top: 10px;
            left: 10px;
            background: rgba(0, 0, 0, 0.7);
            color: white;
            padding: 10px;
            border-radius: 8px;
            font-family: Arial, sans-serif;
            font-size: 12px;
            z-index: 100;
            backdrop-filter: blur(5px);
            border: 1px solid rgba(139, 92, 246, 0.3);
        `;
        
        this.container.appendChild(statsDiv);
        
        // Update stats periodically
        this.updateStatsOverlay();
        setInterval(() => this.updateStatsOverlay(), 2000);
    },

    updateStatsOverlay() {
        const statsDiv = document.getElementById('scene-stats-overlay');
        if (!statsDiv) return;
        
        const buildingCount = this.buildings.length;
        const particleCount = this.scene.children.filter(child => 
            child.userData.type === 'buildingParticles' || 
            child.userData.type === 'ambientParticles'
        ).length;
        
        const avgAQI = this.buildings.reduce((sum, building) => 
            sum + (building.userData.aqi || 0), 0) / buildingCount;
        
        statsDiv.innerHTML = `
            <div style="color: #00ffff; font-weight: bold; margin-bottom: 5px;">NCET Campus Live Stats</div>
            <div>Buildings: ${buildingCount}</div>
            <div>Particle Systems: ${particleCount}</div>
            <div>Average AQI: ${Math.round(avgAQI)}</div>
            <div>Camera: ${Math.round(this.camera.position.x)}, ${Math.round(this.camera.position.y)}, ${Math.round(this.camera.position.z)}</div>
            <div style="color: #90EE90; margin-top: 5px;">360° View Enabled</div>
        `;
    },
    },

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87CEEB); // Sky blue background
        this.scene.fog = new THREE.Fog(0x87CEEB, 100, 500);
    },

    setupCamera() {
        const aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 2000);
        
        // Position camera for better initial view of campus
        this.camera.position.set(120, 80, 120);
        this.camera.lookAt(0, 0, 0);
        
        console.log('Camera setup complete - positioned for optimal campus view');
    },

    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true,
            alpha: true,
            powerPreference: "high-performance"
        });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.setClearColor(0x87CEEB, 1);
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.0;
        
        // Enable better rendering features
        this.renderer.physicallyCorrectLights = true;
        
        this.container.appendChild(this.renderer.domElement);
        
        console.log('High-quality renderer setup complete');
    },

    setupLighting() {
        // Enhanced lighting for better 3D visualization
        
        // Ambient light for general illumination
        const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
        this.scene.add(ambientLight);
        
        // Main directional light (sun)
        this.sunLight = new THREE.DirectionalLight(0xffffff, 1.2);
        this.sunLight.position.set(100, 200, 100);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.width = 4096;
        this.sunLight.shadow.mapSize.height = 4096;
        this.sunLight.shadow.camera.near = 0.5;
        this.sunLight.shadow.camera.far = 1000;
        this.sunLight.shadow.camera.left = -300;
        this.sunLight.shadow.camera.right = 300;
        this.sunLight.shadow.camera.top = 300;
        this.sunLight.shadow.camera.bottom = -300;
        this.sunLight.shadow.bias = -0.0001;
        this.scene.add(this.sunLight);
        
        // Additional directional light from opposite side for better illumination
        const fillLight = new THREE.DirectionalLight(0xffffff, 0.4);
        fillLight.position.set(-100, 150, -100);
        this.scene.add(fillLight);
        
        // Point lights for better building illumination
        const pointLight1 = new THREE.PointLight(0xffffff, 0.6, 200);
        pointLight1.position.set(50, 80, 50);
        pointLight1.castShadow = true;
        this.scene.add(pointLight1);
        
        const pointLight2 = new THREE.PointLight(0xffffff, 0.6, 200);
        pointLight2.position.set(-50, 80, -50);
        pointLight2.castShadow = true;
        this.scene.add(pointLight2);
        
        // Hemisphere light for natural sky lighting
        const hemisphereLight = new THREE.HemisphereLight(0x87CEEB, 0x90EE90, 0.3);
        this.scene.add(hemisphereLight);
        
        console.log('Enhanced lighting setup complete');
    },

    setupControls() {
        // Check if OrbitControls is available
        if (typeof THREE.OrbitControls !== 'undefined') {
            this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        } else {
            // Create basic controls if OrbitControls not available
            this.controls = this.createBasicControls();
        }
        
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.screenSpacePanning = false;
        this.controls.minDistance = 30;
        this.controls.maxDistance = 500;
        this.controls.maxPolarAngle = Math.PI / 2.1; // Allow full 360 degree view
        this.controls.minPolarAngle = 0; // Allow looking straight up
        this.controls.target.set(0, 0, 0);
        this.controls.enableRotate = true;
        this.controls.enableZoom = true;
        this.controls.enablePan = true;
        
        console.log('Camera controls setup complete - 360 degree view enabled');
    },

    createBasicControls() {
        // Basic fallback controls
        return {
            enableDamping: true,
            dampingFactor: 0.05,
            screenSpacePanning: false,
            minDistance: 30,
            maxDistance: 500,
            maxPolarAngle: Math.PI / 2.1,
            minPolarAngle: 0,
            target: new THREE.Vector3(0, 0, 0),
            enableRotate: true,
            enableZoom: true,
            enablePan: true,
            update: function() {
                // Basic update function
            }
        };
    },

    createCampusModel() {
        // Create ground plane
        this.createGround();
        
        // Create campus buildings
        this.createCampusBuildings();
        
        // Add campus landscaping
        this.addLandscaping();
        
        // Add campus roads
        this.addRoads();
        
        // Create ambient campus atmosphere particles
        this.createAmbientParticles();
        
        console.log('Campus model created with', Object.keys(this.campusBuildings).length, 'buildings');
    },

    createAmbientParticles() {
        // Create subtle ambient particles for atmosphere
        const particleCount = 500;
        const geometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);
        
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            
            // Distribute particles across campus
            positions[i3] = (Math.random() - 0.5) * 300;
            positions[i3 + 1] = Math.random() * 100 + 10;
            positions[i3 + 2] = (Math.random() - 0.5) * 300;
            
            // Subtle colors for atmosphere
            const color = new THREE.Color();
            color.setHSL(0.6, 0.3, 0.8 + Math.random() * 0.2);
            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;
            
            sizes[i] = Math.random() * 2 + 0.5;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        const material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                opacity: { value: 0.3 }
            },
            vertexShader: `
                attribute float size;
                uniform float time;
                varying vec3 vColor;
                
                void main() {
                    vColor = color;
                    
                    vec3 pos = position;
                    pos.x += sin(time * 0.5 + position.y * 0.01) * 3.0;
                    pos.y += sin(time * 0.3 + position.x * 0.01) * 2.0;
                    pos.z += cos(time * 0.4 + position.y * 0.01) * 2.0;
                    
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
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        
        this.ambientParticles = new THREE.Points(geometry, material);
        this.ambientParticles.userData = { type: 'ambientParticles' };
        this.scene.add(this.ambientParticles);
        
        // Animate ambient particles
        this.animateAmbientParticles();
    },

    animateAmbientParticles() {
        const animate = () => {
            if (this.ambientParticles && this.scene.children.includes(this.ambientParticles)) {
                const time = Date.now() * 0.001;
                this.ambientParticles.material.uniforms.time.value = time;
                requestAnimationFrame(animate);
            }
        };
        animate();
    },

    createGround() {
        // Create main campus ground with texture-like appearance
        const groundGeometry = new THREE.PlaneGeometry(400, 400, 32, 32);
        
        // Create a more realistic ground material
        const groundMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x90EE90,
            transparent: false
        });
        
        // Add some vertex color variation for more realistic ground
        const colors = [];
        const positionAttribute = groundGeometry.attributes.position;
        
        for (let i = 0; i < positionAttribute.count; i++) {
            const baseColor = new THREE.Color(0x90EE90);
            // Add slight color variation
            baseColor.offsetHSL(0, 0, (Math.random() - 0.5) * 0.1);
            colors.push(baseColor.r, baseColor.g, baseColor.b);
        }
        
        groundGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        ground.userData = { type: 'ground' };
        this.scene.add(ground);
        
        // Add campus pathways
        this.createCampusPathways();
        
        // Add campus entrance sign
        this.createCampusSign();
        
        console.log('Realistic campus ground created');
    },

    createCampusSign() {
        // Create NCET entrance sign
        const signGroup = new THREE.Group();
        
        // Sign post
        const postGeometry = new THREE.CylinderGeometry(0.3, 0.3, 8);
        const postMaterial = new THREE.MeshLambertMaterial({ color: 0x444444 });
        const post = new THREE.Mesh(postGeometry, postMaterial);
        post.position.y = 4;
        post.castShadow = true;
        signGroup.add(post);
        
        // Sign board
        const signGeometry = new THREE.BoxGeometry(25, 8, 1);
        const signMaterial = new THREE.MeshLambertMaterial({ color: 0x1a472a });
        const signBoard = new THREE.Mesh(signGeometry, signMaterial);
        signBoard.position.y = 8;
        signBoard.castShadow = true;
        signGroup.add(signBoard);
        
        // Sign text
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 512;
        canvas.height = 256;
        
        // Background
        context.fillStyle = '#1a472a';
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        // Border
        context.strokeStyle = '#ffd700';
        context.lineWidth = 8;
        context.strokeRect(0, 0, canvas.width, canvas.height);
        
        // Text
        context.fillStyle = '#ffffff';
        context.font = 'bold 36px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        
        context.fillText('NAGARJUNA COLLEGE OF', canvas.width / 2, canvas.height / 2 - 30);
        context.fillText('ENGINEERING & TECHNOLOGY', canvas.width / 2, canvas.height / 2 + 10);
        
        context.font = 'bold 24px Arial';
        context.fillStyle = '#ffd700';
        context.fillText('NCET CAMPUS', canvas.width / 2, canvas.height / 2 + 50);
        
        const signTexture = new THREE.CanvasTexture(canvas);
        const signTextMaterial = new THREE.MeshBasicMaterial({ 
            map: signTexture,
            transparent: true
        });
        
        const signText = new THREE.Mesh(
            new THREE.PlaneGeometry(24, 7.5),
            signTextMaterial
        );
        signText.position.set(0, 8, 0.6);
        signGroup.add(signText);
        
        // Position sign at campus entrance
        signGroup.position.set(0, 0, -120);
        signGroup.userData = { type: 'campusSign' };
        
        this.scene.add(signGroup);
    },
    },

    createCampusPathways() {
        // Create main pathway
        const pathGeometry = new THREE.PlaneGeometry(200, 6);
        const pathMaterial = new THREE.MeshLambertMaterial({ color: 0x696969 });
        
        const mainPath = new THREE.Mesh(pathGeometry, pathMaterial);
        mainPath.rotation.x = -Math.PI / 2;
        mainPath.position.y = 0.05;
        this.scene.add(mainPath);
        
        // Create cross pathways
        const crossPath1 = new THREE.Mesh(
            new THREE.PlaneGeometry(6, 150),
            pathMaterial
        );
        crossPath1.rotation.x = -Math.PI / 2;
        crossPath1.position.set(30, 0.05, 0);
        this.scene.add(crossPath1);
        
        const crossPath2 = new THREE.Mesh(
            new THREE.PlaneGeometry(6, 100),
            pathMaterial
        );
        crossPath2.rotation.x = -Math.PI / 2;
        crossPath2.position.set(-40, 0.05, 20);
        this.scene.add(crossPath2);
        
        // Add pathway to sports ground
        const sportsPath = new THREE.Mesh(
            new THREE.PlaneGeometry(80, 4),
            pathMaterial
        );
        sportsPath.rotation.x = -Math.PI / 2;
        sportsPath.rotation.z = Math.PI / 6;
        sportsPath.position.set(20, 0.05, 30);
        this.scene.add(sportsPath);
    },

    createCampusBuildings() {
        Object.keys(this.campusBuildings).forEach(buildingId => {
            const buildingData = this.campusBuildings[buildingId];
            this.createBuilding(buildingId, buildingData);
        });
    },

    createBuilding(buildingId, data) {
        console.log(`Creating building: ${data.name}`);
        
        const geometry = new THREE.BoxGeometry(
            data.dimensions.width,
            data.dimensions.height,
            data.dimensions.depth
        );
        
        // Create material with AQI-based color and better visual properties
        const color = this.getAQIColor(data.aqi);
        const material = new THREE.MeshPhongMaterial({ 
            color: color,
            transparent: true,
            opacity: 0.9,
            shininess: 30,
            specular: 0x111111
        });
        
        const building = new THREE.Mesh(geometry, material);
        building.position.set(data.position.x, data.position.y, data.position.z);
        building.castShadow = true;
        building.receiveShadow = true;
        
        // Store building data
        building.userData = {
            id: buildingId,
            name: data.name,
            type: data.type,
            aqi: data.aqi,
            pm25: Math.round(data.aqi * 0.4),
            temperature: Math.round(28 + Math.random() * 4),
            humidity: Math.round(65 + Math.random() * 10),
            prediction: Math.round(data.aqi + Math.random() * 20 - 10),
            isBuilding: true
        };
        
        this.scene.add(building);
        this.buildings.push(building);
        
        // Add building details (windows, doors, etc.)
        this.addBuildingDetails(building, data);
        
        // Add building label
        this.addBuildingLabel(building, data.name);
        
        // Create AQI particles for this building
        this.createBuildingParticles(building, data);
        
        console.log(`Building ${data.name} created successfully`);
    },

    addBuildingDetails(building, data) {
        // Add windows to make buildings more realistic
        const windowMaterial = new THREE.MeshBasicMaterial({ 
            color: 0x87CEEB, 
            transparent: true, 
            opacity: 0.7 
        });
        
        // Calculate window positions
        const width = data.dimensions.width;
        const height = data.dimensions.height;
        const depth = data.dimensions.depth;
        
        // Add windows on front and back faces
        for (let floor = 1; floor <= Math.floor(height / 5); floor++) {
            for (let window = 0; window < Math.floor(width / 8); window++) {
                // Front windows
                const frontWindow = new THREE.Mesh(
                    new THREE.PlaneGeometry(3, 3),
                    windowMaterial
                );
                frontWindow.position.set(
                    building.position.x - width/2 + 4 + window * 8,
                    building.position.y - height/2 + floor * 5,
                    building.position.z + depth/2 + 0.1
                );
                this.scene.add(frontWindow);
                
                // Back windows
                const backWindow = new THREE.Mesh(
                    new THREE.PlaneGeometry(3, 3),
                    windowMaterial
                );
                backWindow.position.set(
                    building.position.x - width/2 + 4 + window * 8,
                    building.position.y - height/2 + floor * 5,
                    building.position.z - depth/2 - 0.1
                );
                backWindow.rotation.y = Math.PI;
                this.scene.add(backWindow);
            }
        }
        
        // Add entrance door for ground floor
        if (data.type !== 'sports') {
            const doorMaterial = new THREE.MeshBasicMaterial({ color: 0x8B4513 });
            const door = new THREE.Mesh(
                new THREE.PlaneGeometry(4, 8),
                doorMaterial
            );
            door.position.set(
                building.position.x,
                building.position.y - height/2 + 4,
                building.position.z + depth/2 + 0.2
            );
            this.scene.add(door);
        }
    },

    createBuildingParticles(building, data) {
        // Create particle system for each building based on AQI
        if (data.aqi < 60) return; // No particles for very clean air
        
        const particleCount = Math.min(Math.floor(data.aqi * 2), 300);
        const geometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);
        const velocities = new Float32Array(particleCount * 3);
        
        // Get particle color based on AQI
        const particleColor = this.getParticleColor(data.aqi);
        
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            
            // Position particles around and above the building
            positions[i3] = building.position.x + (Math.random() - 0.5) * (data.dimensions.width + 20);
            positions[i3 + 1] = building.position.y + data.dimensions.height/2 + Math.random() * 30;
            positions[i3 + 2] = building.position.z + (Math.random() - 0.5) * (data.dimensions.depth + 20);
            
            // Particle colors with variation
            colors[i3] = particleColor.r + (Math.random() - 0.5) * 0.2;
            colors[i3 + 1] = particleColor.g + (Math.random() - 0.5) * 0.2;
            colors[i3 + 2] = particleColor.b + (Math.random() - 0.5) * 0.2;
            
            // Particle sizes
            sizes[i] = Math.random() * 3 + 1;
            
            // Initial velocities (slow upward drift)
            velocities[i3] = (Math.random() - 0.5) * 0.02;
            velocities[i3 + 1] = Math.random() * 0.01 + 0.005;
            velocities[i3 + 2] = (Math.random() - 0.5) * 0.02;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        // Create particle material with shader for better performance
        const material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                opacity: { value: Math.min(data.aqi / 200, 0.8) }
            },
            vertexShader: `
                attribute float size;
                uniform float time;
                varying vec3 vColor;
                
                void main() {
                    vColor = color;
                    
                    vec3 pos = position;
                    
                    // Add floating motion
                    pos.x += sin(time + position.y * 0.01) * 2.0;
                    pos.y += time * 5.0;
                    pos.z += cos(time + position.x * 0.01) * 1.5;
                    
                    // Reset particles that float too high
                    if (pos.y > position.y + 50.0) {
                        pos.y = position.y;
                    }
                    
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
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        
        const particles = new THREE.Points(geometry, material);
        particles.userData = {
            type: 'buildingParticles',
            buildingId: data.name,
            startTime: Date.now(),
            originalPositions: positions.slice()
        };
        
        this.scene.add(particles);
        
        // Animate particles
        this.animateParticles(particles);
        
        console.log(`Created ${particleCount} particles for ${data.name}`);
    },

    getParticleColor(aqi) {
        if (aqi <= 50) return new THREE.Color(0x90EE90);      // Light green
        if (aqi <= 100) return new THREE.Color(0xFFD700);     // Gold
        if (aqi <= 150) return new THREE.Color(0xFF8C00);     // Dark orange
        if (aqi <= 200) return new THREE.Color(0xFF4500);     // Orange red
        return new THREE.Color(0x8B0000);                     // Dark red
    },

    animateParticles(particles) {
        const animate = () => {
            if (!this.scene.children.includes(particles)) return;
            
            const time = (Date.now() - particles.userData.startTime) * 0.001;
            particles.material.uniforms.time.value = time;
            
            requestAnimationFrame(animate);
        };
        
        animate();
    },

    addBuildingLabel(building, name) {
        // Create a more detailed building label with better visibility
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 512;
        canvas.height = 128;
        
        // Create gradient background
        const gradient = context.createLinearGradient(0, 0, 512, 0);
        gradient.addColorStop(0, 'rgba(0, 0, 0, 0.8)');
        gradient.addColorStop(0.5, 'rgba(30, 30, 60, 0.9)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.8)');
        
        context.fillStyle = gradient;
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        // Add border
        context.strokeStyle = 'rgba(139, 92, 246, 0.8)';
        context.lineWidth = 3;
        context.strokeRect(0, 0, canvas.width, canvas.height);
        
        // Add text with better styling
        context.fillStyle = 'white';
        context.font = 'bold 24px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        
        // Add text shadow
        context.shadowColor = 'rgba(0, 0, 0, 0.8)';
        context.shadowBlur = 4;
        context.shadowOffsetX = 2;
        context.shadowOffsetY = 2;
        
        // Split long names into multiple lines
        const words = name.split(' ');
        if (words.length > 2) {
            const line1 = words.slice(0, Math.ceil(words.length / 2)).join(' ');
            const line2 = words.slice(Math.ceil(words.length / 2)).join(' ');
            
            context.fillText(line1, canvas.width / 2, canvas.height / 2 - 15);
            context.fillText(line2, canvas.width / 2, canvas.height / 2 + 15);
        } else {
            context.fillText(name, canvas.width / 2, canvas.height / 2);
        }
        
        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({ 
            map: texture,
            transparent: true,
            alphaTest: 0.1
        });
        const sprite = new THREE.Sprite(spriteMaterial);
        
        sprite.position.set(
            building.position.x,
            building.position.y + building.geometry.parameters.height / 2 + 15,
            building.position.z
        );
        sprite.scale.set(30, 7.5, 1);
        sprite.userData = { type: 'label', parent: building };
        
        this.scene.add(sprite);
    },

    addLandscaping() {
        // Add trees around campus in a more realistic pattern
        const treePositions = [
            // Around academic block
            { x: -30, z: -20 }, { x: -25, z: -15 }, { x: -35, z: -25 },
            { x: 30, z: -20 }, { x: 25, z: -15 }, { x: 35, z: -25 },
            
            // Around management block
            { x: -100, z: 40 }, { x: -90, z: 35 }, { x: -95, z: 45 },
            { x: -60, z: 30 }, { x: -65, z: 25 },
            
            // Around hostel
            { x: -70, z: -80 }, { x: -60, z: -75 }, { x: -75, z: -85 },
            { x: -30, z: -70 }, { x: -35, z: -65 },
            
            // Around sports ground
            { x: 60, z: 70 }, { x: 65, z: 65 }, { x: 70, z: 75 },
            { x: 20, z: 70 }, { x: 15, z: 65 },
            
            // Campus perimeter
            { x: -120, z: -120 }, { x: -100, z: -110 }, { x: -80, z: -120 },
            { x: 120, z: 120 }, { x: 100, z: 110 }, { x: 80, z: 120 },
            { x: -120, z: 120 }, { x: -100, z: 110 }, { x: -80, z: 120 },
            { x: 120, z: -120 }, { x: 100, z: -110 }, { x: 80, z: -120 },
            
            // Additional scattered trees
            { x: 0, z: 80 }, { x: -20, z: 60 }, { x: 40, z: -80 },
            { x: -60, z: -40 }, { x: 80, z: 20 }, { x: -40, z: 100 }
        ];
        
        treePositions.forEach((pos, index) => {
            this.createDetailedTree(pos.x, pos.z, index);
        });
        
        // Add some bushes and smaller plants
        this.addBushes();
        
        console.log(`Created ${treePositions.length} trees for campus landscaping`);
    },

    createDetailedTree(x, z, index) {
        // Create tree with more detail
        const treeGroup = new THREE.Group();
        
        // Tree trunk with slight taper
        const trunkGeometry = new THREE.CylinderGeometry(0.8, 1.5, 10, 8);
        const trunkMaterial = new THREE.MeshLambertMaterial({ 
            color: new THREE.Color().setHSL(0.08, 0.6, 0.3 + Math.random() * 0.1)
        });
        const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
        trunk.position.y = 5;
        trunk.castShadow = true;
        trunk.receiveShadow = true;
        treeGroup.add(trunk);
        
        // Tree foliage with multiple spheres for more natural look
        const foliageColors = [0x228B22, 0x32CD32, 0x006400];
        const foliageColor = foliageColors[index % foliageColors.length];
        
        // Main foliage
        const mainFoliageGeometry = new THREE.SphereGeometry(6 + Math.random() * 2, 12, 8);
        const mainFoliageMaterial = new THREE.MeshLambertMaterial({ 
            color: new THREE.Color(foliageColor).offsetHSL(0, 0, (Math.random() - 0.5) * 0.2)
        });
        const mainFoliage = new THREE.Mesh(mainFoliageGeometry, mainFoliageMaterial);
        mainFoliage.position.y = 14;
        mainFoliage.castShadow = true;
        mainFoliage.receiveShadow = true;
        treeGroup.add(mainFoliage);
        
        // Additional foliage clusters for more natural look
        for (let i = 0; i < 3; i++) {
            const clusterGeometry = new THREE.SphereGeometry(3 + Math.random() * 2, 8, 6);
            const clusterMaterial = new THREE.MeshLambertMaterial({ 
                color: new THREE.Color(foliageColor).offsetHSL(0, 0, (Math.random() - 0.5) * 0.3)
            });
            const cluster = new THREE.Mesh(clusterGeometry, clusterMaterial);
            
            const angle = (i / 3) * Math.PI * 2;
            cluster.position.set(
                Math.cos(angle) * 4,
                12 + Math.random() * 4,
                Math.sin(angle) * 4
            );
            cluster.castShadow = true;
            treeGroup.add(cluster);
        }
        
        // Position the tree group
        treeGroup.position.set(x, 0, z);
        treeGroup.userData = { type: 'tree', id: `tree_${index}` };
        
        // Add slight random rotation for variety
        treeGroup.rotation.y = Math.random() * Math.PI * 2;
        
        this.scene.add(treeGroup);
    },

    addBushes() {
        // Add smaller bushes around the campus
        const bushPositions = [
            { x: 10, z: 15 }, { x: -15, z: 10 }, { x: 20, z: -10 },
            { x: -25, z: -5 }, { x: 45, z: 25 }, { x: -55, z: 35 },
            { x: 35, z: -45 }, { x: -45, z: -35 }, { x: 55, z: 55 },
            { x: -65, z: 65 }, { x: 75, z: -25 }, { x: -35, z: 75 }
        ];
        
        bushPositions.forEach((pos, index) => {
            const bushGeometry = new THREE.SphereGeometry(2 + Math.random(), 8, 6);
            const bushMaterial = new THREE.MeshLambertMaterial({ 
                color: new THREE.Color(0x228B22).offsetHSL(0, 0, (Math.random() - 0.5) * 0.3)
            });
            const bush = new THREE.Mesh(bushGeometry, bushMaterial);
            
            bush.position.set(pos.x, 1.5, pos.z);
            bush.scale.y = 0.7; // Flatten slightly
            bush.castShadow = true;
            bush.receiveShadow = true;
            bush.userData = { type: 'bush', id: `bush_${index}` };
            
            this.scene.add(bush);
        });
    },

    createTree(x, z) {
        // Tree trunk
        const trunkGeometry = new THREE.CylinderGeometry(1, 1.5, 8);
        const trunkMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
        const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
        trunk.position.set(x, 4, z);
        trunk.castShadow = true;
        this.scene.add(trunk);
        
        // Tree foliage
        const foliageGeometry = new THREE.SphereGeometry(6, 8, 6);
        const foliageMaterial = new THREE.MeshLambertMaterial({ color: 0x228B22 });
        const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);
        foliage.position.set(x, 12, z);
        foliage.castShadow = true;
        this.scene.add(foliage);
    },

    addRoads() {
        // Create more detailed road system
        const roadMaterial = new THREE.MeshLambertMaterial({ color: 0x444444 });
        
        // Main campus entrance road
        const entranceRoad = new THREE.Mesh(
            new THREE.PlaneGeometry(150, 8),
            roadMaterial
        );
        entranceRoad.rotation.x = -Math.PI / 2;
        entranceRoad.position.set(0, 0.1, -80);
        this.scene.add(entranceRoad);
        
        // Main campus road (horizontal)
        const mainRoad = new THREE.Mesh(
            new THREE.PlaneGeometry(250, 10),
            roadMaterial
        );
        mainRoad.rotation.x = -Math.PI / 2;
        mainRoad.position.set(0, 0.1, 0);
        this.scene.add(mainRoad);
        
        // Cross road to academic blocks
        const academicRoad = new THREE.Mesh(
            new THREE.PlaneGeometry(8, 120),
            roadMaterial
        );
        academicRoad.rotation.x = -Math.PI / 2;
        academicRoad.position.set(-40, 0.1, 10);
        this.scene.add(academicRoad);
        
        // Road to sports ground
        const sportsRoad = new THREE.Mesh(
            new THREE.PlaneGeometry(8, 80),
            roadMaterial
        );
        sportsRoad.rotation.x = -Math.PI / 2;
        sportsRoad.position.set(40, 0.1, 30);
        this.scene.add(sportsRoad);
        
        // Hostel access road
        const hostelRoad = new THREE.Mesh(
            new THREE.PlaneGeometry(60, 6),
            roadMaterial
        );
        hostelRoad.rotation.x = -Math.PI / 2;
        hostelRoad.position.set(-25, 0.1, -45);
        this.scene.add(hostelRoad);
        
        // Add road markings
        this.addRoadMarkings();
        
        // Add parking areas
        this.addParkingAreas();
    },

    addRoadMarkings() {
        // Add white lane markings
        const markingMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
        
        // Main road center line
        for (let i = -100; i < 100; i += 20) {
            const marking = new THREE.Mesh(
                new THREE.PlaneGeometry(10, 0.5),
                markingMaterial
            );
            marking.rotation.x = -Math.PI / 2;
            marking.position.set(i, 0.12, 0);
            this.scene.add(marking);
        }
        
        // Cross road markings
        for (let i = -40; i < 60; i += 15) {
            const marking = new THREE.Mesh(
                new THREE.PlaneGeometry(0.5, 8),
                markingMaterial
            );
            marking.rotation.x = -Math.PI / 2;
            marking.position.set(-40, 0.12, i);
            this.scene.add(marking);
        }
    },

    addParkingAreas() {
        // Add parking areas near buildings
        const parkingMaterial = new THREE.MeshLambertMaterial({ color: 0x555555 });
        
        // Academic block parking
        const academicParking = new THREE.Mesh(
            new THREE.PlaneGeometry(40, 25),
            parkingMaterial
        );
        academicParking.rotation.x = -Math.PI / 2;
        academicParking.position.set(-15, 0.08, -25);
        this.scene.add(academicParking);
        
        // Management block parking
        const managementParking = new THREE.Mesh(
            new THREE.PlaneGeometry(30, 20),
            parkingMaterial
        );
        managementParking.rotation.x = -Math.PI / 2;
        managementParking.position.set(-65, 0.08, 35);
        this.scene.add(managementParking);
        
        // Sports ground parking
        const sportsParking = new THREE.Mesh(
            new THREE.PlaneGeometry(35, 20),
            parkingMaterial
        );
        sportsParking.rotation.x = -Math.PI / 2;
        sportsParking.position.set(60, 0.08, 15);
        this.scene.add(sportsParking);
        
        // Add some parked vehicles
        this.addParkedVehicles();
    },

    addParkedVehicles() {
        // Add some simple vehicle models
        const vehicleMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
        const vehicleColors = [0x333333, 0x666666, 0x999999, 0x222222, 0x444444];
        
        const parkingSpots = [
            { x: -20, z: -30 }, { x: -15, z: -30 }, { x: -10, z: -30 },
            { x: -20, z: -20 }, { x: -15, z: -20 }, { x: -10, z: -20 },
            { x: -70, z: 30 }, { x: -65, z: 30 }, { x: -60, z: 30 },
            { x: 55, z: 10 }, { x: 60, z: 10 }, { x: 65, z: 10 }
        ];
        
        parkingSpots.forEach((spot, index) => {
            if (Math.random() > 0.3) { // 70% chance of having a vehicle
                const vehicleGeometry = new THREE.BoxGeometry(4, 1.5, 8);
                const vehicleMat = new THREE.MeshLambertMaterial({ 
                    color: vehicleColors[index % vehicleColors.length] 
                });
                const vehicle = new THREE.Mesh(vehicleGeometry, vehicleMat);
                
                vehicle.position.set(spot.x, 0.75, spot.z);
                vehicle.castShadow = true;
                vehicle.userData = { type: 'parkedVehicle' };
                
                this.scene.add(vehicle);
            }
        });
    },

    getAQIColor(aqi) {
        if (aqi < 50) return 0x00ff00;      // Green
        if (aqi < 100) return 0xffff00;     // Yellow
        if (aqi < 150) return 0xff8000;     // Orange
        if (aqi < 200) return 0xff0000;     // Red
        return 0x800080;                    // Purple for very high AQI
    },

    updateBuildingColors() {
        this.buildings.forEach(building => {
            const aqi = building.userData.aqi;
            const color = this.getAQIColor(aqi);
            building.material.color.setHex(color);
            
            // Add glow effect for high pollution
            if (aqi > 100) {
                building.material.emissive.setHex(0x330000);
                building.material.emissiveIntensity = (aqi - 100) / 500;
            } else {
                building.material.emissive.setHex(0x000000);
                building.material.emissiveIntensity = 0;
            }
        });
    },

    setupMouseEvents() {
        const raycaster = new THREE.Raycaster();
        const mouse = new THREE.Vector2();
        
        this.renderer.domElement.addEventListener('click', (event) => {
            const rect = this.renderer.domElement.getBoundingClientRect();
            mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
            
            raycaster.setFromCamera(mouse, this.camera);
            const intersects = raycaster.intersectObjects(this.buildings);
            
            if (intersects.length > 0) {
                const building = intersects[0].object;
                this.selectBuilding(building);
                this.showBuildingInfo(building);
            } else {
                this.clearSelection();
            }
        });
        
        // Hover effects
        this.renderer.domElement.addEventListener('mousemove', (event) => {
            const rect = this.renderer.domElement.getBoundingClientRect();
            mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
            
            raycaster.setFromCamera(mouse, this.camera);
            const intersects = raycaster.intersectObjects(this.buildings);
            
            if (intersects.length > 0) {
                this.renderer.domElement.style.cursor = 'pointer';
            } else {
                this.renderer.domElement.style.cursor = 'default';
            }
        });
    },

    selectBuilding(building) {
        // Clear previous selection
        this.clearSelection();
        
        // Highlight selected building
        this.selectedBuilding = building;
        building.scale.set(1.1, 1.1, 1.1);
        building.material.emissive.setHex(0x444444);
        building.material.emissiveIntensity = 0.3;
    },

    clearSelection() {
        if (this.selectedBuilding) {
            this.selectedBuilding.scale.set(1, 1, 1);
            this.selectedBuilding.material.emissive.setHex(0x000000);
            this.selectedBuilding.material.emissiveIntensity = 0;
            this.selectedBuilding = null;
        }
        
        // Hide info panel
        const panel = document.getElementById('zone-info-panel');
        if (panel) {
            panel.classList.add('hidden');
        }
    },

    showBuildingInfo(building) {
        const data = building.userData;
        
        // Show zone information panel
        if (window.showZoneInfo) {
            window.showZoneInfo({
                name: data.name,
                type: data.type,
                aqi: data.aqi,
                pm25: data.pm25,
                temperature: data.temperature,
                humidity: data.humidity,
                forecast: data.prediction,
                buildingName: data.name,
                position: building.position
            });
        }
    },

    animate() {
        requestAnimationFrame(() => this.animate());
        
        if (this.controls) {
            this.controls.update();
        }
        
        this.renderer.render(this.scene, this.camera);
    },

    onWindowResize() {
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;
        
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    },

    // Public methods for external control
    updateAQI(buildingId, newAQI) {
        const building = this.buildings.find(b => b.userData.id === buildingId);
        if (building) {
            building.userData.aqi = newAQI;
            building.userData.pm25 = Math.round(newAQI * 0.4);
            building.userData.prediction = Math.round(newAQI + Math.random() * 20 - 10);
            
            const color = this.getAQIColor(newAQI);
            building.material.color.setHex(color);
            
            // Update glow effect
            if (newAQI > 100) {
                building.material.emissive.setHex(0x330000);
                building.material.emissiveIntensity = (newAQI - 100) / 500;
            } else {
                building.material.emissive.setHex(0x000000);
                building.material.emissiveIntensity = 0;
            }
        }
    },

    focusOnBuilding(buildingId) {
        const building = this.buildings.find(b => b.userData.id === buildingId);
        if (building) {
            const targetPosition = building.position.clone();
            targetPosition.y += 20;
            
            // Animate camera to building
            const startPosition = this.camera.position.clone();
            const endPosition = new THREE.Vector3(
                targetPosition.x + 50,
                targetPosition.y + 30,
                targetPosition.z + 50
            );
            
            let progress = 0;
            const duration = 1500;
            const startTime = Date.now();
            
            const animateCamera = () => {
                const elapsed = Date.now() - startTime;
                progress = Math.min(elapsed / duration, 1);
                
                const easeProgress = 1 - Math.pow(1 - progress, 3);
                
                this.camera.position.lerpVectors(startPosition, endPosition, easeProgress);
                this.camera.lookAt(targetPosition);
                
                if (progress < 1) {
                    requestAnimationFrame(animateCamera);
                }
            };
            
            animateCamera();
        }
    }
};

// Export for global access
window.NCET3DScene = NCET3DScene;