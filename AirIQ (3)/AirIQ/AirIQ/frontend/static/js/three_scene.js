/**
 * Three.js Scene Manager for AirIQ 3D Digital Twin
 * Handles 3D city model creation, lighting, and camera controls
 */

const ThreeScene = {
    scene: null,
    camera: null,
    renderer: null,
    controls: null,
    buildings: [],
    zones: {},
    isNightMode: false,
    isSatelliteView: false,
    
    // Devanahalli coordinates and city layout
    cityCenter: { lat: 13.2475, lng: 77.7139 },
    cityBounds: {
        north: 13.2575,
        south: 13.2375,
        east: 77.7239,
        west: 77.7039
    },

    init(containerId) {
        this.container = document.getElementById(containerId);
        this.setupScene();
        this.setupCamera();
        this.setupRenderer();
        this.setupLighting();
        this.setupControls();
        this.createCityModel();
        this.animate();
        
        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    },

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a1a);
        this.scene.fog = new THREE.Fog(0x0a0a1a, 100, 1000);
    },

    setupCamera() {
        const aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 2000);
        this.camera.position.set(0, 150, 200);
        this.camera.lookAt(0, 0, 0);
    },

    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true,
            alpha: true 
        });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.setClearColor(0x0a0a1a, 1);
        this.container.appendChild(this.renderer.domElement);
    },

    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
        this.scene.add(ambientLight);
        
        // Directional light (sun)
        this.sunLight = new THREE.DirectionalLight(0xffffff, 0.8);
        this.sunLight.position.set(100, 200, 100);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.width = 2048;
        this.sunLight.shadow.mapSize.height = 2048;
        this.sunLight.shadow.camera.near = 0.5;
        this.sunLight.shadow.camera.far = 500;
        this.sunLight.shadow.camera.left = -200;
        this.sunLight.shadow.camera.right = 200;
        this.sunLight.shadow.camera.top = 200;
        this.sunLight.shadow.camera.bottom = -200;
        this.scene.add(this.sunLight);
        
        // Point lights for night mode
        this.streetLights = [];
        for (let i = 0; i < 20; i++) {
            const light = new THREE.PointLight(0xffaa00, 0.5, 50);
            light.position.set(
                (Math.random() - 0.5) * 400,
                10,
                (Math.random() - 0.5) * 400
            );
            light.visible = false;
            this.streetLights.push(light);
            this.scene.add(light);
        }
    },
    
    setupControls() {
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.screenSpacePanning = false;
        this.controls.minDistance = 50;
        this.controls.maxDistance = 500;
        this.controls.maxPolarAngle = Math.PI / 2;
    },

    createCityModel() {
        // Create ground plane
        this.createGround();
        
        // Create city zones
        this.createAirportZone();
        this.createResidentialZones();
        this.createIndustrialZones();
        this.createGreenParks();
        this.createMainRoads();
        
        // Add zone labels
        this.addZoneLabels();
    },

    createGround() {
        const groundGeometry = new THREE.PlaneGeometry(500, 500);
        const groundMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x2a2a3a,
            transparent: true,
            opacity: 0.8
        });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);
    },

    createAirportZone() {
        // Airport terminal building
        const terminalGeometry = new THREE.BoxGeometry(60, 15, 30);
        const terminalMaterial = new THREE.MeshLambertMaterial({ color: 0x4a90e2 });
        const terminal = new THREE.Mesh(terminalGeometry, terminalMaterial);
        terminal.position.set(80, 7.5, -50);
        terminal.castShadow = true;
        terminal.userData = { 
            type: 'airport', 
            name: 'Kempegowda International Airport',
            zone: 'airport'
        };
        this.scene.add(terminal);
        this.buildings.push(terminal);
        
        // Airport runway
        const runwayGeometry = new THREE.PlaneGeometry(200, 20);
        const runwayMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
        const runway = new THREE.Mesh(runwayGeometry, runwayMaterial);
        runway.rotation.x = -Math.PI / 2;
        runway.position.set(80, 0.1, -80);
        this.scene.add(runway);
        
        // Store zone data
        this.zones.airport = {
            name: 'Airport Zone',
            buildings: [terminal],
            center: { x: 80, z: -50 },
            aqi: 132,
            pm25: 58,
            temperature: 29,
            humidity: 65,
            forecast: 145
        };
    },

    createResidentialZones() {
        const residentialBuildings = [];
        
        // Create residential blocks
        for (let i = 0; i < 15; i++) {
            const height = Math.random() * 20 + 10;
            const width = Math.random() * 15 + 10;
            const depth = Math.random() * 15 + 10;
            
            const geometry = new THREE.BoxGeometry(width, height, depth);
            const material = new THREE.MeshLambertMaterial({ 
                color: new THREE.Color().setHSL(0.1, 0.3, 0.4 + Math.random() * 0.2)
            });
            const building = new THREE.Mesh(geometry, material);
            
            building.position.set(
                (Math.random() - 0.5) * 150 - 80,
                height / 2,
                (Math.random() - 0.5) * 100 + 50
            );
            building.castShadow = true;
            building.userData = { 
                type: 'residential', 
                name: `Residential Block ${i + 1}`,
                zone: 'residential'
            };
            
            this.scene.add(building);
            this.buildings.push(building);
            residentialBuildings.push(building);
        }
        
        this.zones.residential = {
            name: 'Residential Area',
            buildings: residentialBuildings,
            center: { x: -80, z: 50 },
            aqi: 95,
            pm25: 42,
            temperature: 27,
            humidity: 70,
            forecast: 98
        };
    },

    createIndustrialZones() {
        const industrialBuildings = [];
        
        // Create industrial buildings
        for (let i = 0; i < 8; i++) {
            const height = Math.random() * 30 + 20;
            const width = Math.random() * 25 + 20;
            const depth = Math.random() * 25 + 20;
            
            const geometry = new THREE.BoxGeometry(width, height, depth);
            const material = new THREE.MeshLambertMaterial({ 
                color: new THREE.Color().setHSL(0.05, 0.6, 0.3)
            });
            const building = new THREE.Mesh(geometry, material);
            
            building.position.set(
                (Math.random() - 0.5) * 100 + 120,
                height / 2,
                (Math.random() - 0.5) * 80 + 80
            );
            building.castShadow = true;
            building.userData = { 
                type: 'industrial', 
                name: `Industrial Building ${i + 1}`,
                zone: 'industrial'
            };
            
            this.scene.add(building);
            this.buildings.push(building);
            industrialBuildings.push(building);
        }
        
        this.zones.industrial = {
            name: 'Industrial Zone',
            buildings: industrialBuildings,
            center: { x: 120, z: 80 },
            aqi: 168,
            pm25: 78,
            temperature: 31,
            humidity: 55,
            forecast: 172
        };
    },
    
    createGreenParks() {
        // Create park areas
        for (let i = 0; i < 5; i++) {
            const parkGeometry = new THREE.CylinderGeometry(15, 15, 2);
            const parkMaterial = new THREE.MeshLambertMaterial({ color: 0x2d5a2d });
            const park = new THREE.Mesh(parkGeometry, parkMaterial);
            
            park.position.set(
                (Math.random() - 0.5) * 200,
                1,
                (Math.random() - 0.5) * 200
            );
            park.userData = { type: 'park', name: `Green Park ${i + 1}` };
            
            this.scene.add(park);
            
            // Add trees
            for (let j = 0; j < 8; j++) {
                const treeGeometry = new THREE.ConeGeometry(2, 8);
                const treeMaterial = new THREE.MeshLambertMaterial({ color: 0x228b22 });
                const tree = new THREE.Mesh(treeGeometry, treeMaterial);
                
                const angle = (j / 8) * Math.PI * 2;
                const radius = 8 + Math.random() * 5;
                tree.position.set(
                    park.position.x + Math.cos(angle) * radius,
                    5,
                    park.position.z + Math.sin(angle) * radius
                );
                
                this.scene.add(tree);
            }
        }
    },

    createMainRoads() {
        // Main highway
        const roadGeometry = new THREE.PlaneGeometry(400, 8);
        const roadMaterial = new THREE.MeshLambertMaterial({ color: 0x444444 });
        const mainRoad = new THREE.Mesh(roadGeometry, roadMaterial);
        mainRoad.rotation.x = -Math.PI / 2;
        mainRoad.position.set(0, 0.05, 0);
        this.scene.add(mainRoad);
        
        // Cross road
        const crossRoadGeometry = new THREE.PlaneGeometry(8, 300);
        const crossRoad = new THREE.Mesh(crossRoadGeometry, roadMaterial);
        crossRoad.rotation.x = -Math.PI / 2;
        crossRoad.position.set(50, 0.05, 0);
        this.scene.add(crossRoad);
    },

    addZoneLabels() {
        // This would typically use TextGeometry or sprites for 3D text labels
        // For now, we'll handle labels in the UI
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

    toggleDayNight(isNight) {
        this.isNightMode = isNight;
        
        if (isNight) {
            // Night mode
            this.scene.background = new THREE.Color(0x000011);
            this.scene.fog.color = new THREE.Color(0x000011);
            this.sunLight.intensity = 0.1;
            this.sunLight.color = new THREE.Color(0x4444ff);
            
            // Enable street lights
            this.streetLights.forEach(light => {
                light.visible = true;
            });
        } else {
            // Day mode
            this.scene.background = new THREE.Color(0x0a0a1a);
            this.scene.fog.color = new THREE.Color(0x0a0a1a);
            this.sunLight.intensity = 0.8;
            this.sunLight.color = new THREE.Color(0xffffff);
            
            // Disable street lights
            this.streetLights.forEach(light => {
                light.visible = false;
            });
        }
    },

    toggleSatelliteView() {
        this.isSatelliteView = !this.isSatelliteView;
        
        if (this.isSatelliteView) {
            // Top-down satellite view
            this.camera.position.set(0, 300, 0);
            this.camera.lookAt(0, 0, 0);
            this.controls.enableRotate = false;
        } else {
            // Normal 3D view
            this.camera.position.set(0, 150, 200);
            this.camera.lookAt(0, 0, 0);
            this.controls.enableRotate = true;
        }
    },

    focusOnZone(zoneType) {
        const zone = this.zones[zoneType];
        if (zone) {
            const target = new THREE.Vector3(zone.center.x, 50, zone.center.z);
            
            // Animate camera to zone
            const startPos = this.camera.position.clone();
            const endPos = new THREE.Vector3(
                zone.center.x + 50,
                80,
                zone.center.z + 50
            );
            
            let progress = 0;
            const animateCamera = () => {
                progress += 0.02;
                if (progress <= 1) {
                    this.camera.position.lerpVectors(startPos, endPos, progress);
                    this.camera.lookAt(target);
                    requestAnimationFrame(animateCamera);
                }
            };
            animateCamera();
        }
    },

    // Handle mouse clicks for zone inspection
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
                const zoneData = this.zones[building.userData.zone];
                
                if (zoneData && window.showZoneInfo) {
                    window.showZoneInfo(zoneData);
                }
            }
        });
    }
};

// Initialize mouse events when scene is ready
if (typeof window !== 'undefined') {
    window.addEventListener('load', () => {
        setTimeout(() => {
            if (ThreeScene.renderer) {
                ThreeScene.setupMouseEvents();
            }
        }, 3000);
    });
}