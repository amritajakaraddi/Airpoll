#!/usr/bin/env python3
"""
AirIQ Smart City Platform Startup Script
Starts the Flask backend and provides instructions for accessing the frontend
"""

import os
import sys
import subprocess
import time
import webbrowser
from pathlib import Path

def check_dependencies():
    """Check if required Python packages are installed"""
    required_packages = [
        'flask', 'flask_cors', 'numpy', 'sklearn', 'requests', 'python-dotenv'
    ]
    
    missing_packages = []
    for package in required_packages:
        try:
            __import__(package)
        except ImportError:
            missing_packages.append(package)
    
    if missing_packages:
        print("Missing required packages:")
        for package in missing_packages:
            print(f"  - {package}")
        print("\nInstalling missing packages...")
        
        # Install missing packages
        subprocess.run([
            sys.executable, '-m', 'pip', 'install', 
            'Flask==2.3.3', 'Flask-CORS==4.0.0', 'numpy==1.24.3', 
            'scikit-learn==1.3.0', 'requests==2.31.0', 'python-dotenv==1.0.0'
        ])
        print("Dependencies installed successfully!")

def start_backend():
    """Start the Flask backend server"""
    backend_dir = Path(__file__).parent / 'backend'
    app_file = backend_dir / 'app.py'
    
    if not app_file.exists():
        print(f"Error: Backend app.py not found at {app_file}")
        return None
    
    print("Starting AirIQ Backend Server...")
    print("=" * 50)
    
    # Start Flask server
    process = subprocess.Popen([
        sys.executable, str(app_file)
    ], cwd=str(backend_dir))
    
    # Wait for server to start
    time.sleep(3)
    
    return process

def open_frontend():
    """Open the frontend in the default web browser"""
    frontend_dir = Path(__file__).parent / 'frontend'
    index_file = frontend_dir / 'index.html'
    
    if index_file.exists():
        print(f"\nOpening AirIQ Dashboard...")
        webbrowser.open(f'file://{index_file.absolute()}')
    else:
        print(f"Error: Frontend index.html not found at {index_file}")

def main():
    print("🌬️  AirIQ Smart City Platform")
    print("=" * 50)
    print("Initializing Smart City Air Quality Intelligence System...")
    print()
    
    # Check and install dependencies
    check_dependencies()
    
    # Start backend server
    backend_process = start_backend()
    
    if backend_process:
        print("✓ Backend server started successfully!")
        print("✓ API endpoints available at: http://127.0.0.1:5000/api")
        print()
        
        # Wait a moment for server to be fully ready
        time.sleep(2)
        
        # Open frontend
        open_frontend()
        
        print("\n🎉 AirIQ Smart City Platform is now running!")
        print("=" * 50)
        print("📊 Dashboard Features:")
        print("  • Real-time Air Quality Monitoring")
        print("  • AI Pollution Predictions")
        print("  • Interactive Pollution Map")
        print("  • Digital Twin Simulation")
        print("  • Health Advisory System")
        print("  • Smart School Mode")
        print("  • Clean Route Planning")
        print()
        print("🌐 Access Points:")
        print("  • Main Dashboard: Open index.html in your browser")
        print("  • API Endpoints: http://127.0.0.1:5000/api")
        print("  • Real-time Data: http://127.0.0.1:5000/api/realtime")
        print()
        print("⚠️  Note: For full functionality, serve the frontend files")
        print("   through a web server (e.g., Live Server in VS Code)")
        print()
        print("Press Ctrl+C to stop the server...")
        
        try:
            # Keep the script running
            backend_process.wait()
        except KeyboardInterrupt:
            print("\n\n🛑 Shutting down AirIQ Platform...")
            backend_process.terminate()
            print("✓ Server stopped successfully!")
    else:
        print("✗ Failed to start backend server")
        return 1
    
    return 0

if __name__ == "__main__":
    sys.exit(main())