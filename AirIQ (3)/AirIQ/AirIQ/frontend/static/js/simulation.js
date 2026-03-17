// Digital Twin Simulation Engine for AirIQ Smart City Platform
// Handles real-time simulation of city parameters and pollution modeling

class DigitalTwinSimulation {
    constructor(containerId, options = {}) {
        this.containerId = containerId;
        this.isRunning = false;
        this.simulationSpeed = 1; // 1x speed
        this.currentState = {
            traffic: 50,
            industrial: 50,
            windSpeed: 5,
            greenCover: 30,
            temperature: 28,
            humidity: 65,
            aqi: 100
        };
        this.history = [];
        this.maxHistoryLength = 100;
        this.updateInterval = null;
        this.charts = {};
        this.options = {
            updateFrequency: 1000, // 1 second
            ...options
        };
        
        this.init();
    }

    init() {
        this.setupControls();
        this.setupCharts();
        this.setupEventListeners();
        this.updateDisplay();
    }

    setupControls() {
        const container = document.getElementById(this.containerId);
        if (!container) return;

        container.innerHTML = `
            <div class="simulation-controls">
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <!-- Control Panel -->
                    <div class="bg-black/30 backdrop-blur-lg rounded-2xl border border-purple-500/20 p-6">
                        <h3 class="text-xl font-bold mb-6">
                            <i class="fas fa-sliders-h text-purple-400 mr-2"></i>
                            Simulation Controls
                        </h3>
                        
                        <div class="space-y-6">
                            <!-- Traffic Level -->
                            <div>
                                <label class="block text-sm font-medium text-gray-300 mb-2">
                                    Traffic Level: <span id="traffic-value">${this.currentState.traffic}%</span>
                                </label>
                                <input type="range" id="traffic-slider" min="0" max="100" 
                                       value="${this.currentState.traffic}" 
                                       class="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider">
                            </div>

                            <!-- Industrial Activity -->
                            <div>
                                <label class="block text-sm font-medium text-gray-300 mb-2">
                                    Industrial Activity: <span id="industrial-value">${this.currentState.industrial}%</span>
                                </label>
                                <input type="range" id="industrial-slider" min="0" max="100" 
                                       value="${this.currentState.industrial}" 
                                       class="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider">
                            </div>

                            <!-- Wind Speed -->
                            <div>
                                <label class="block text-sm font-medium text-gray-300 mb-2">
                                    Wind Speed: <span id="wind-value">${this.currentState.windSpeed} km/h</span>
                                </label>
                                <input type="range" id="wind-slider" min="0" max="20" 
                                       value="${this.currentState.windSpeed}" 
                                       class="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider">
                            </div>

                            <!-- Green Cover -->
                            <div>
                                <label class="block text-sm font-medium text-gray-300 mb-2">
                                    Green Cover: <span id="green-value">${this.currentState.greenCover}%</span>
                                </label>
                                <input type="range" id="green-slider" min="0" max="80" 
                                       value="${this.currentState.greenCover}" 
                                       class="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider">
                            </div>

                            <!-- Temperature -->
                            <div>
                                <label class="block text-sm font-medium text-gray-300 mb-2">
                                    Temperature: <span id="temp-value">${this.currentState.temperature}°C</span>
                                </label>
                                <input type="range" id="temp-slider" min="15" max="45" 
                                       value="${this.currentState.temperature}" 
                                       class="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider">
                            </div>
                        </div>

                        <!-- Control Buttons -->
                        <div class="flex space-x-4 mt-6">
                            <button id="start-simulation" class="flex-1 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors">
                                <i class="fas fa-play mr-2"></i>Start
                            </button>
                            <button id="pause-simulation" class="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg transition-colors">
                                <i class="fas fa-pause mr-2"></i>Pause
                            </button>
                            <button id="reset-simulation" class="flex-1 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors">
                                <i class="fas fa-stop mr-2"></i>Reset
                            </button>
                        </div>

                        <!-- Speed Control -->
                        <div class="mt-4">
                            <label class="block text-sm font-medium text-gray-300 mb-2">
                                Simulation Speed: <span id="speed-value">${this.simulationSpeed}x</span>
                            </label>
                            <input type="range" id="speed-slider" min="0.5" max="5" step="0.5" 
                                   value="${this.simulationSpeed}" 
                                   class="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider">
                        </div>
                    </div>

                    <!-- Results Display -->
                    <div class="bg-black/30 backdrop-blur-lg rounded-2xl border border-purple-500/20 p-6">
                        <h3 class="text-xl font-bold mb-6">
                            <i class="fas fa-chart-line text-cyan-400 mr-2"></i>
                            Simulation Results
                        </h3>
                        
                        <!-- AQI Display -->
                        <div class="text-center mb-6">
                            <div id="aqi-display" class="w-32 h-32 mx-auto rounded-full flex items-center justify-center text-white font-bold text-3xl mb-4 transition-all duration-500">
                                <span id="aqi-value">${this.currentState.aqi}</span>
                            </div>
                            <p class="text-sm text-gray-300">Predicted AQI</p>
                            <p id="aqi-category" class="font-semibold text-lg">Moderate</p>
                        </div>

                        <!-- Impact Metrics -->
                        <div class="grid grid-cols-2 gap-4 mb-6">
                            <div class="text-center p-3 bg-gray-700/30 rounded-lg">
                                <div id="health-impact" class="text-2xl font-bold text-red-400">Medium</div>
                                <p class="text-sm text-gray-300">Health Impact</p>
                            </div>
                            <div class="text-center p-3 bg-gray-700/30 rounded-lg">
                                <div id="visibility" class="text-2xl font-bold text-blue-400">5.2 km</div>
                                <p class="text-sm text-gray-300">Visibility</p>
                            </div>
                        </div>

                        <!-- Recommendations -->
                        <div class="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg p-4">
                            <h4 class="font-semibold mb-2 text-blue-400">AI Recommendations</h4>
                            <div id="recommendations" class="space-y-1 text-sm">
                                <!-- Recommendations will be populated by JavaScript -->
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Charts Section -->
                <div class="mt-8 bg-black/30 backdrop-blur-lg rounded-2xl border border-purple-500/20 p-6">
                    <h3 class="text-xl font-bold mb-6">
                        <i class="fas fa-chart-area text-green-400 mr-2"></i>
                        Real-time Analytics
                    </h3>
                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div>
                            <canvas id="aqi-trend-chart" width="400" height="200"></canvas>
                        </div>
                        <div>
                            <canvas id="factors-chart" width="400" height="200"></canvas>
                        </div>
                    </div>
                </div>

                <!-- Scenario Presets -->
                <div class="mt-8 bg-black/30 backdrop-blur-lg rounded-2xl border border-purple-500/20 p-6">
                    <h3 class="text-xl font-bold mb-6">
                        <i class="fas fa-cogs text-orange-400 mr-2"></i>
                        Scenario Presets
                    </h3>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button class="scenario-preset bg-green-500/20 hover:bg-green-500/30 border border-green-500/40 text-green-400 p-4 rounded-lg transition-colors" data-scenario="clean">
                            <i class="fas fa-leaf text-2xl mb-2"></i>
                            <div class="font-semibold">Clean City</div>
                            <div class="text-sm opacity-75">Low traffic, high green cover</div>
                        </button>
                        <button class="scenario-preset bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-500/40 text-yellow-400 p-4 rounded-lg transition-colors" data-scenario="normal">
                            <i class="fas fa-city text-2xl mb-2"></i>
                            <div class="font-semibold">Normal Day</div>
                            <div class="text-sm opacity-75">Average conditions</div>
                        </button>
                        <button class="scenario-preset bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-400 p-4 rounded-lg transition-colors" data-scenario="polluted">
                            <i class="fas fa-smog text-2xl mb-2"></i>
                            <div class="font-semibold">High Pollution</div>
                            <div class="text-sm opacity-75">Heavy traffic, industry</div>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    setupCharts() {
        // AQI Trend Chart
        const aqiCtx = document.getElementById('aqi-trend-chart');
        if (aqiCtx) {
            this.charts.aqiTrend = new Chart(aqiCtx, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'AQI',
                        data: [],
                        borderColor: '#06b6d4',
                        backgroundColor: 'rgba(6, 182, 212, 0.1)',
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        title: { display: true, text: 'AQI Trend', color: '#fff' }
                    },
                    scales: {
                        x: { display: false },
                        y: { 
                            beginAtZero: true,
                            max: 300,
                            ticks: { color: '#9ca3af' },
                            grid: { color: 'rgba(156, 163, 175, 0.1)' }
                        }
                    }
                }
            });
        }

        // Factors Chart
        const factorsCtx = document.getElementById('factors-chart');
        if (factorsCtx) {
            this.charts.factors = new Chart(factorsCtx, {
                type: 'radar',
                data: {
                    labels: ['Traffic', 'Industry', 'Wind Speed', 'Green Cover', 'Temperature'],
                    datasets: [{
                        label: 'Current Levels',
                        data: [50, 50, 25, 30, 56],
                        borderColor: '#8b5cf6',
                        backgroundColor: 'rgba(139, 92, 246, 0.2)',
                        pointBackgroundColor: '#8b5cf6'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        title: { display: true, text: 'Environmental Factors', color: '#fff' }
                    },
                    scales: {
                        r: {
                            beginAtZero: true,
                            max: 100,
                            ticks: { color: '#9ca3af', backdropColor: 'transparent' },
                            grid: { color: 'rgba(156, 163, 175, 0.2)' },
                            pointLabels: { color: '#9ca3af' }
                        }
                    }
                }
            });
        }
    }

    setupEventListeners() {
        // Slider event listeners
        const sliders = ['traffic', 'industrial', 'wind', 'green', 'temp', 'speed'];
        sliders.forEach(slider => {
            const element = document.getElementById(`${slider}-slider`);
            if (element) {
                element.addEventListener('input', (e) => this.updateParameter(slider, e.target.value));
            }
        });

        // Button event listeners
        document.getElementById('start-simulation')?.addEventListener('click', () => this.start());
        document.getElementById('pause-simulation')?.addEventListener('click', () => this.pause());
        document.getElementById('reset-simulation')?.addEventListener('click', () => this.reset());

        // Scenario preset listeners
        document.querySelectorAll('.scenario-preset').forEach(button => {
            button.addEventListener('click', (e) => {
                const scenario = e.currentTarget.dataset.scenario;
                this.loadScenario(scenario);
            });
        });
    }

    updateParameter(parameter, value) {
        const numValue = parseFloat(value);
        
        switch (parameter) {
            case 'traffic':
                this.currentState.traffic = numValue;
                document.getElementById('traffic-value').textContent = `${numValue}%`;
                break;
            case 'industrial':
                this.currentState.industrial = numValue;
                document.getElementById('industrial-value').textContent = `${numValue}%`;
                break;
            case 'wind':
                this.currentState.windSpeed = numValue;
                document.getElementById('wind-value').textContent = `${numValue} km/h`;
                break;
            case 'green':
                this.currentState.greenCover = numValue;
                document.getElementById('green-value').textContent = `${numValue}%`;
                break;
            case 'temp':
                this.currentState.temperature = numValue;
                document.getElementById('temp-value').textContent = `${numValue}°C`;
                break;
            case 'speed':
                this.simulationSpeed = numValue;
                document.getElementById('speed-value').textContent = `${numValue}x`;
                if (this.isRunning) {
                    this.pause();
                    this.start();
                }
                break;
        }

        this.calculateAQI();
        this.updateDisplay();
    }

    calculateAQI() {
        // Simplified AQI calculation based on factors
        let baseAQI = 50;
        
        // Traffic impact (0-100% -> 0-80 AQI points)
        baseAQI += (this.currentState.traffic / 100) * 80;
        
        // Industrial impact (0-100% -> 0-60 AQI points)
        baseAQI += (this.currentState.industrial / 100) * 60;
        
        // Temperature impact (15-45°C -> 0-30 AQI points)
        const tempFactor = Math.max(0, (this.currentState.temperature - 25) / 20);
        baseAQI += tempFactor * 30;
        
        // Wind speed reduction (0-20 km/h -> 0-40 AQI reduction)
        baseAQI -= (this.currentState.windSpeed / 20) * 40;
        
        // Green cover reduction (0-80% -> 0-50 AQI reduction)
        baseAQI -= (this.currentState.greenCover / 80) * 50;
        
        // Add some randomness for realism
        baseAQI += (Math.random() - 0.5) * 10;
        
        this.currentState.aqi = Math.max(0, Math.min(500, Math.round(baseAQI)));
    }

    updateDisplay() {
        // Update AQI display
        const aqiElement = document.getElementById('aqi-value');
        const aqiDisplay = document.getElementById('aqi-display');
        const aqiCategory = document.getElementById('aqi-category');
        
        if (aqiElement) aqiElement.textContent = this.currentState.aqi;
        if (aqiDisplay) aqiDisplay.style.backgroundColor = getAQIColor(this.currentState.aqi);
        if (aqiCategory) aqiCategory.textContent = getAQICategory(this.currentState.aqi);

        // Update health impact
        const healthImpact = this.getHealthImpact(this.currentState.aqi);
        const healthElement = document.getElementById('health-impact');
        if (healthElement) {
            healthElement.textContent = healthImpact.level;
            healthElement.className = `text-2xl font-bold ${healthImpact.color}`;
        }

        // Update visibility
        const visibility = this.calculateVisibility(this.currentState.aqi);
        const visibilityElement = document.getElementById('visibility');
        if (visibilityElement) visibilityElement.textContent = `${visibility} km`;

        // Update recommendations
        this.updateRecommendations();

        // Update charts
        this.updateCharts();
    }

    getHealthImpact(aqi) {
        if (aqi <= 50) return { level: 'Low', color: 'text-green-400' };
        if (aqi <= 100) return { level: 'Medium', color: 'text-yellow-400' };
        if (aqi <= 150) return { level: 'High', color: 'text-orange-400' };
        if (aqi <= 200) return { level: 'Very High', color: 'text-red-400' };
        return { level: 'Extreme', color: 'text-purple-400' };
    }

    calculateVisibility(aqi) {
        // Simplified visibility calculation
        const maxVisibility = 10;
        const minVisibility = 0.5;
        const visibility = maxVisibility - ((aqi / 500) * (maxVisibility - minVisibility));
        return Math.max(minVisibility, visibility).toFixed(1);
    }

    updateRecommendations() {
        const recommendations = this.generateRecommendations();
        const container = document.getElementById('recommendations');
        if (container) {
            container.innerHTML = '';
            recommendations.forEach(rec => {
                const div = document.createElement('div');
                div.className = 'flex items-start space-x-2';
                div.innerHTML = `<i class="fas fa-lightbulb text-yellow-400 mt-1"></i><span>${rec}</span>`;
                container.appendChild(div);
            });
        }
    }

    generateRecommendations() {
        const recommendations = [];
        
        if (this.currentState.traffic > 70) {
            recommendations.push('Implement traffic restrictions during peak hours');
        }
        
        if (this.currentState.industrial > 60) {
            recommendations.push('Monitor industrial emissions more closely');
        }
        
        if (this.currentState.windSpeed < 3) {
            recommendations.push('Deploy air purification systems in low-wind areas');
        }
        
        if (this.currentState.greenCover < 40) {
            recommendations.push('Increase urban green spaces and tree planting');
        }
        
        if (this.currentState.aqi > 150) {
            recommendations.push('Issue public health advisory for sensitive groups');
        }
        
        if (recommendations.length === 0) {
            recommendations.push('Current conditions are within acceptable ranges');
        }
        
        return recommendations;
    }

    updateCharts() {
        // Update AQI trend chart
        if (this.charts.aqiTrend) {
            const now = new Date().toLocaleTimeString();
            this.charts.aqiTrend.data.labels.push(now);
            this.charts.aqiTrend.data.datasets[0].data.push(this.currentState.aqi);
            
            // Keep only last 20 data points
            if (this.charts.aqiTrend.data.labels.length > 20) {
                this.charts.aqiTrend.data.labels.shift();
                this.charts.aqiTrend.data.datasets[0].data.shift();
            }
            
            this.charts.aqiTrend.update('none');
        }

        // Update factors chart
        if (this.charts.factors) {
            this.charts.factors.data.datasets[0].data = [
                this.currentState.traffic,
                this.currentState.industrial,
                (this.currentState.windSpeed / 20) * 100,
                this.currentState.greenCover,
                ((this.currentState.temperature - 15) / 30) * 100
            ];
            this.charts.factors.update('none');
        }
    }

    start() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        const interval = this.options.updateFrequency / this.simulationSpeed;
        
        this.updateInterval = setInterval(() => {
            this.simulateStep();
        }, interval);
        
        showNotification('Simulation started', 'success');
    }

    pause() {
        if (!this.isRunning) return;
        
        this.isRunning = false;
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }
        
        showNotification('Simulation paused', 'info');
    }

    reset() {
        this.pause();
        
        this.currentState = {
            traffic: 50,
            industrial: 50,
            windSpeed: 5,
            greenCover: 30,
            temperature: 28,
            humidity: 65,
            aqi: 100
        };
        
        this.history = [];
        
        // Reset sliders
        document.getElementById('traffic-slider').value = 50;
        document.getElementById('industrial-slider').value = 50;
        document.getElementById('wind-slider').value = 5;
        document.getElementById('green-slider').value = 30;
        document.getElementById('temp-slider').value = 28;
        
        // Reset displays
        document.getElementById('traffic-value').textContent = '50%';
        document.getElementById('industrial-value').textContent = '50%';
        document.getElementById('wind-value').textContent = '5 km/h';
        document.getElementById('green-value').textContent = '30%';
        document.getElementById('temp-value').textContent = '28°C';
        
        // Clear charts
        if (this.charts.aqiTrend) {
            this.charts.aqiTrend.data.labels = [];
            this.charts.aqiTrend.data.datasets[0].data = [];
            this.charts.aqiTrend.update();
        }
        
        this.calculateAQI();
        this.updateDisplay();
        
        showNotification('Simulation reset', 'info');
    }

    simulateStep() {
        // Add small random variations to simulate real-world changes
        const variations = {
            traffic: (Math.random() - 0.5) * 2,
            industrial: (Math.random() - 0.5) * 1,
            windSpeed: (Math.random() - 0.5) * 0.5,
            temperature: (Math.random() - 0.5) * 0.2
        };
        
        // Apply variations within bounds
        this.currentState.traffic = Math.max(0, Math.min(100, this.currentState.traffic + variations.traffic));
        this.currentState.industrial = Math.max(0, Math.min(100, this.currentState.industrial + variations.industrial));
        this.currentState.windSpeed = Math.max(0, Math.min(20, this.currentState.windSpeed + variations.windSpeed));
        this.currentState.temperature = Math.max(15, Math.min(45, this.currentState.temperature + variations.temperature));
        
        // Recalculate AQI
        this.calculateAQI();
        
        // Store in history
        this.history.push({ ...this.currentState, timestamp: Date.now() });
        if (this.history.length > this.maxHistoryLength) {
            this.history.shift();
        }
        
        // Update display
        this.updateDisplay();
    }

    loadScenario(scenario) {
        const scenarios = {
            clean: {
                traffic: 20,
                industrial: 10,
                windSpeed: 15,
                greenCover: 70,
                temperature: 25
            },
            normal: {
                traffic: 50,
                industrial: 50,
                windSpeed: 5,
                greenCover: 30,
                temperature: 28
            },
            polluted: {
                traffic: 90,
                industrial: 85,
                windSpeed: 2,
                greenCover: 10,
                temperature: 35
            }
        };
        
        const config = scenarios[scenario];
        if (!config) return;
        
        // Update state
        Object.assign(this.currentState, config);
        
        // Update sliders
        Object.keys(config).forEach(key => {
            const sliderMap = {
                traffic: 'traffic-slider',
                industrial: 'industrial-slider',
                windSpeed: 'wind-slider',
                greenCover: 'green-slider',
                temperature: 'temp-slider'
            };
            
            const sliderId = sliderMap[key];
            if (sliderId) {
                document.getElementById(sliderId).value = config[key];
                
                // Trigger update
                const event = new Event('input');
                document.getElementById(sliderId).dispatchEvent(event);
            }
        });
        
        showNotification(`Loaded ${scenario} scenario`, 'success');
    }

    // Public API methods
    getState() {
        return { ...this.currentState };
    }

    setState(newState) {
        Object.assign(this.currentState, newState);
        this.calculateAQI();
        this.updateDisplay();
    }

    getHistory() {
        return [...this.history];
    }

    exportData() {
        const data = {
            currentState: this.currentState,
            history: this.history,
            timestamp: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `airiq-simulation-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }
}

// Export for global use
window.DigitalTwinSimulation = DigitalTwinSimulation;