// Chart.js configurations and utilities for AirIQ

let aqiTrendChart = null;
let pollutantChart = null;

// Chart color schemes
const chartColors = {
    primary: '#3b82f6',
    secondary: '#8b5cf6',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#06b6d4'
};

// Initialize AQI Trend Chart
function updateAQITrendChart(labels, data) {
    const ctx = document.getElementById('aqi-trend-chart');
    if (!ctx) return;

    if (aqiTrendChart) {
        aqiTrendChart.destroy();
    }

    aqiTrendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'AQI',
                data: data,
                borderColor: chartColors.primary,
                backgroundColor: chartColors.primary + '20',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: chartColors.primary,
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#ffffff'
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: '#9ca3af'
                    },
                    grid: {
                        color: '#374151'
                    }
                },
                y: {
                    ticks: {
                        color: '#9ca3af'
                    },
                    grid: {
                        color: '#374151'
                    }
                }
            },
            elements: {
                point: {
                    hoverRadius: 8
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart'
            }
        }
    });
}

// Initialize Pollutant Chart
function updatePollutantChart(data) {
    const ctx = document.getElementById('pollutant-chart');
    if (!ctx) return;

    if (pollutantChart) {
        pollutantChart.destroy();
    }

    const avgData = {
        pm25: data.pm25.reduce((a, b) => a + b, 0) / data.pm25.length,
        pm10: data.pm10.reduce((a, b) => a + b, 0) / data.pm10.length,
        no2: data.no2.reduce((a, b) => a + b, 0) / data.no2.length,
        o3: data.o3.reduce((a, b) => a + b, 0) / data.o3.length
    };

    pollutantChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['PM2.5', 'PM10', 'NO2', 'O3'],
            datasets: [{
                data: [avgData.pm25, avgData.pm10, avgData.no2, avgData.o3],
                backgroundColor: [
                    chartColors.danger,
                    chartColors.warning,
                    chartColors.info,
                    chartColors.success
                ],
                borderColor: '#1f2937',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#ffffff',
                        padding: 20
                    }
                }
            },
            animation: {
                animateRotate: true,
                duration: 1500
            }
        }
    });
}

// Create prediction chart
function createPredictionChart(canvasId, labels, datasets) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return null;

    return new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: datasets.map((dataset, index) => ({
                ...dataset,
                borderColor: Object.values(chartColors)[index % Object.keys(chartColors).length],
                backgroundColor: Object.values(chartColors)[index % Object.keys(chartColors).length] + '20',
                borderWidth: 3,
                fill: false,
                tension: 0.4
            }))
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#ffffff'
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: '#9ca3af'
                    },
                    grid: {
                        color: '#374151'
                    }
                },
                y: {
                    ticks: {
                        color: '#9ca3af'
                    },
                    grid: {
                        color: '#374151'
                    }
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart'
            }
        }
    });
}

// Create gauge chart
function createGaugeChart(canvasId, value, max = 500) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return null;

    const percentage = (value / max) * 100;
    
    return new Chart(ctx, {
        type: 'doughnut',
        data: {
            datasets: [{
                data: [percentage, 100 - percentage],
                backgroundColor: [
                    getAQIColor(value),
                    '#374151'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: {
                    display: false
                }
            },
            animation: {
                animateRotate: true,
                duration: 1500
            }
        }
    });
}

// Animate number counter
function animateNumber(element, start, end, duration = 1000) {
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = Math.round(current);
    }, 16);
}

// Export functions
window.updateAQITrendChart = updateAQITrendChart;
window.updatePollutantChart = updatePollutantChart;
window.createPredictionChart = createPredictionChart;
window.createGaugeChart = createGaugeChart;
window.animateNumber = animateNumber;