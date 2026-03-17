# 🌬️ AirIQ - Smart City Air Quality Intelligence System

A comprehensive AI-powered platform for monitoring, predicting, and managing urban air pollution in smart cities. Built specifically for Devanahalli, Bangalore, India.

![AirIQ Dashboard](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![Python](https://img.shields.io/badge/Python-3.8+-blue)
![Flask](https://img.shields.io/badge/Flask-2.3+-red)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow)

## 🚀 Features

### 📊 Real-Time Air Quality Monitoring
- Live AQI data for multiple zones in Devanahalli
- Real-time pollutant tracking (PM2.5, PM10, NO2, O3)
- Weather integration (temperature, humidity, wind speed)
- Auto-refresh every 10 seconds

### 🤖 AI Pollution Prediction System
- Machine learning-based pollution forecasting
- Predictions for 1 hour, 24 hours, and 7 days
- Factors: traffic, industrial activity, weather conditions
- AI-generated insights and recommendations

### 🗺️ Interactive Pollution Map
- Leaflet.js-powered interactive map
- Real-time AQI markers with color coding
- Pollution heatmap visualization
- Clean route planning and visualization
- Zone-specific pollution information

### 🏙️ Digital Twin Simulation
- Real-time city parameter simulation
- Interactive sliders for traffic, industry, wind, green cover
- Live AQI calculation and prediction
- Scenario presets (Clean City, Normal Day, High Pollution)
- Export simulation data

### 🌟 **NEW: 3D Digital Twin Smart City Command Center**
- **Advanced 3D City Visualization** - Three.js powered 3D model of Devanahalli
- **Real-time Pollution Visualization** - Dynamic building colors based on AQI levels
- **Animated Particle Systems** - Pollution clouds with wind-based movement
- **Interactive Zone Inspection** - Click buildings for detailed pollution data
- **Simulation Controls** - Real-time parameter adjustment with visual feedback
- **Smart City Command Interface** - Futuristic glassmorphism UI design
- **Day/Night Mode Toggle** - Dynamic lighting and atmosphere changes
- **Wind Direction Visualization** - Animated wind arrows and pollution dispersion
- **Pollution Flow Animation** - Particle streams showing pollution movement
- **Zone Focus Controls** - Camera controls to focus on specific city areas

### 🏫 **NEW: NCET Campus Digital Twin**
- **Campus-Specific 3D Model** - Detailed 3D representation of NCET campus buildings
- **Building-Level Monitoring** - Individual air quality tracking for each campus building
- **Academic Building Focus** - Specialized monitoring for classrooms and laboratories
- **Student Hostel Monitoring** - Residential air quality with cooking and generator emissions
- **Sports Ground Analysis** - Outdoor activity safety recommendations
- **Campus Traffic Simulation** - Vehicle emission impact on different buildings
- **Construction Activity Tracking** - Dust and pollution from campus development
- **Green Cover Optimization** - Campus landscaping impact on air quality
- **Student Health Recommendations** - Building-specific health advisories
- **Campus Report Generation** - Detailed air quality reports for administration

### 🏥 AI Health Advisory System
- Personalized health recommendations
- Risk assessment based on user profile
- Symptom monitoring and emergency protocols
- Indoor air quality tips
- Activity recommendations

### 🏫 Smart School Mode
- School-specific air quality monitoring
- Outdoor activity safety recommendations
- Sports event cancellation alerts
- Ventilation guidelines
- Parent and staff notification system

### 🛣️ Clean Route Planning
- AI-powered route optimization
- Pollution exposure scoring
- Multiple route comparisons
- Real-time traffic and AQI integration

## 🏗️ Architecture

```
AirIQ/
├── backend/                 # Flask API Server
│   ├── app.py              # Main Flask application
│   ├── routes.py           # API endpoints
│   ├── prediction.py       # ML prediction engine
│   ├── digital_twin.py     # City simulation engine
│   ├── health_advisor.py   # Health recommendation system
│   └── requirements.txt    # Python dependencies
├── frontend/               # Web Interface
│   ├── index.html         # Main dashboard
│   ├── realtime.html      # Real-time monitoring
│   ├── prediction.html    # AI predictions
│   ├── map.html           # Interactive map
│   ├── digital_twin.html  # City simulation
│   ├── 3d-digital-twin.html # 🌟 NEW: 3D Smart City Command Center
│   ├── ncet-campus-twin.html # 🏫 NEW: NCET Campus Digital Twin
│   ├── health.html        # Health advisory
│   ├── school_mode.html   # School safety mode
│   └── static/
│       ├── css/
│       │   └── styles.css # Custom styling + 3D animations
│       └── js/
│           ├── api.js     # API management
│           ├── charts.js  # Chart utilities
│           ├── map.js     # Map functionality
│           ├── simulation.js # Digital twin engine
│           ├── three_scene.js # 🌟 NEW: 3D scene management
│           ├── pollution_visualization.js # 🌟 NEW: 3D pollution rendering
│           ├── particle_clouds.js # 🌟 NEW: Particle systems
│           ├── simulation_controls.js # 🌟 NEW: Real-time simulation
│           ├── zone_click_events.js # 🌟 NEW: Interactive zone inspection
│           ├── ncet_3d_scene.js # 🏫 NEW: NCET campus 3D visualization
│           ├── campus_buildings.js # 🏫 NEW: Campus building management
│           ├── dust_particles.js # 🏫 NEW: Campus particle effects
│           └── ncet_simulation_controls.js # 🏫 NEW: Campus simulation
└── start_airiq.py         # Easy startup script
```

## 🚀 Quick Start

### Option 1: Easy Startup (Recommended)
```bash
# Clone or download the project
cd AirIQ

# Run the startup script
python start_airiq.py
```

### Option 2: Manual Setup
```bash
# Install dependencies
cd AirIQ/backend
pip install -r requirements.txt

# Start the backend server
python app.py

# Open frontend in browser
# Navigate to AirIQ/frontend/index.html
```

## 📋 Requirements

### Backend Dependencies
- Python 3.8+
- Flask 2.3+
- Flask-CORS 4.0+
- NumPy 1.24+
- Scikit-learn 1.3+
- Requests 2.31+
- Python-dotenv 1.0+

### Frontend Dependencies
- Modern web browser (Chrome, Firefox, Safari, Edge)
- TailwindCSS (CDN)
- Chart.js (CDN)
- Leaflet.js (CDN)
- Font Awesome (CDN)

## 🌐 API Endpoints

### Core Endpoints
- `GET /api/health` - Health check
- `GET /api/realtime` - Real-time air quality data
- `POST /api/predict` - AI pollution predictions
- `POST /api/digital-twin/simulate` - City simulation
- `POST /api/health/advisory` - Health recommendations
- `POST /api/routes` - Clean route planning
- `GET /api/school-mode` - School safety data

### 🌟 NEW: 3D Digital Twin Endpoints
- `GET /api/twin/zones` - Enhanced 3D zone data with pollution visualization
- `POST /api/twin/simulate` - Advanced 3D simulation with real-time effects
- `GET /api/twin/wind` - Wind data for particle flow visualization
- `GET /api/twin/particles` - Particle emission sources for 3D rendering

### 🏫 NEW: NCET Campus Endpoints
- `GET /api/ncet/campus-data` - NCET campus building data with detailed air quality
- `POST /api/ncet/simulate-campus` - Campus-specific simulation with building-level effects

### Example API Usage
```javascript
// Get real-time data
const data = await fetch('http://localhost:5000/api/realtime');
const zones = await data.json();

// Get health advisory
const advisory = await fetch('http://localhost:5000/api/health/advisory', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        aqi: 120,
        userProfile: { risk_group: 'asthma', activity_level: 'moderate' }
    })
});
```

## 🎯 Target Locations

### Devanahalli Area Zones
- **Devanahalli Town** (13.2475, 77.7139) - Residential/Commercial
- **Kempegowda Airport Zone** (13.1986, 77.7066) - Transportation Hub
- **Industrial Zone** (13.2650, 77.7300) - Manufacturing Area
- **Residential Area** (13.2300, 77.7000) - Housing Communities
- **NH44 Highway Junction** (13.2200, 77.7200) - Traffic Corridor

## 🔧 Configuration

### Environment Variables (Optional)
Create a `.env` file in the backend directory:
```env
OPENWEATHER_API_KEY=your_openweather_api_key
OPENAQ_API_KEY=your_openaq_api_key
FLASK_ENV=development
```

### Fallback Data
The system includes comprehensive fallback data for all features, ensuring functionality even without external API keys.

## 🎨 UI/UX Features

### Design Elements
- **Futuristic Smart City Theme** - Dark gradient backgrounds with neon accents
- **Responsive Design** - Works on desktop, tablet, and mobile devices
- **Animated Components** - Smooth transitions and hover effects
- **Real-time Updates** - Live data refresh with visual indicators
- **Interactive Charts** - Chart.js powered visualizations
- **Color-coded AQI** - Intuitive color system for air quality levels

### Accessibility
- High contrast color schemes
- Keyboard navigation support
- Screen reader compatible
- Clear visual hierarchy
- Responsive text sizing

## 🧪 Testing

### Backend Testing
```bash
cd AirIQ/backend
python test_api.py
```

### Manual Testing
1. Start the application using `python start_airiq.py`
2. Navigate through all dashboard pages
3. Test interactive features (sliders, buttons, maps)
4. Verify real-time data updates
5. Test API endpoints using browser developer tools

## 🚀 Deployment

### Local Development
- Use the provided startup script
- Serve frontend files through a local web server for best performance

### Production Deployment
- Deploy Flask backend to cloud platform (AWS, Heroku, DigitalOcean)
- Serve frontend files through CDN or web server
- Configure environment variables for API keys
- Set up SSL certificates for HTTPS

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **OpenAQ** - Air quality data API
- **OpenWeather** - Weather data API
- **Leaflet.js** - Interactive mapping
- **Chart.js** - Data visualization
- **TailwindCSS** - Utility-first CSS framework
- **Font Awesome** - Icon library

## 📞 Support

For support, questions, or feature requests:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**Built with ❤️ for Smart Cities and Clean Air**

*AirIQ - Making cities smarter, one breath at a time.*