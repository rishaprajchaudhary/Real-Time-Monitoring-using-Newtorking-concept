// Global variables
let socket;
let bandwidthChart;
let chartData = {
    labels: [],
    download: [],
    upload: []
};
let sessionStartTime;
let maxDataPoints = 60; // Show last 60 seconds
let lastDiskIO = { read: 0, write: 0, time: 0 };

// Utility functions
function formatBytes(bytes, decimals = 2) {
    if (bytes <= 0) return '0 B';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    if (i <= 0) {
        return `${Math.round(bytes)} B`;
    }

    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

function formatSpeed(bytesPerSecond) {
    if (bytesPerSecond <= 0) return '0 B/s';
    const k = 1024;
    const sizes = ['B/s', 'KB/s', 'MB/s', 'GB/s', 'TB/s'];
    const i = Math.floor(Math.log(bytesPerSecond) / Math.log(k));

    if (i <= 0) {
        return `${Math.round(bytesPerSecond)} B/s`;
    }
    
    const decimals = (i === 1) ? 1 : 2; // 1 decimal for KB, 2 for MB and up

    return `${parseFloat((bytesPerSecond / Math.pow(k, i)).toFixed(decimals))} ${sizes[i]}`;
}

function formatDuration(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
        return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
        return `${minutes}m ${secs}s`;
    } else {
        return `${secs}s`;
    }
}

// Chart initialization
function initChart() {
    const ctx = document.getElementById('bandwidthChart').getContext('2d');
    
    bandwidthChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: chartData.labels,
            datasets: [
                {
                    label: 'Download',
                    data: chartData.download,
                    borderColor: '#4facfe',
                    backgroundColor: 'rgba(79, 172, 254, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHoverRadius: 4
                },
                {
                    label: 'Upload',
                    data: chartData.upload,
                    borderColor: '#00f2fe',
                    backgroundColor: 'rgba(0, 242, 254, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHoverRadius: 4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(22, 33, 62, 0.9)',
                    titleColor: '#e9f4f5',
                    bodyColor: '#e9f4f5',
                    borderColor: '#50c878',
                    borderWidth: 1,
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ' + formatSpeed(context.raw);
                        }
                    }
                }
            },
            scales: {
                x: {
                    display: true,
                    grid: {
                        color: 'rgba(80, 200, 120, 0.1)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#a0a9b8',
                        maxTicksLimit: 10
                    }
                },
                y: {
                    display: true,
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(80, 200, 120, 0.1)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#a0a9b8',
                        callback: function(value) {
                            return formatSpeed(value);
                        }
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            },
            animation: {
                duration: 200
            }
        }
    });
}

// Update chart with new data
function updateChart(downloadSpeed, uploadSpeed) {
    const now = new Date();
    const timeLabel = now.toLocaleTimeString([], {
        hour12: false,
        minute: '2-digit',
        second: '2-digit'
    });
    
    // Add new data point
    chartData.labels.push(timeLabel);
    chartData.download.push(downloadSpeed);
    chartData.upload.push(uploadSpeed);
    
    // Remove old data points if we have too many
    if (chartData.labels.length > maxDataPoints) {
        chartData.labels.shift();
        chartData.download.shift();
        chartData.upload.shift();
    }
    
    // Update the chart
    bandwidthChart.update('none');
    
    // Update current speed displays
    document.getElementById('currentDownload').textContent = formatSpeed(downloadSpeed);
    document.getElementById('currentUpload').textContent = formatSpeed(uploadSpeed);
}

// Update connections table
function updateConnections(connections) {
    const connectionsList = document.getElementById('connectionsList');
    const connectionCount = document.getElementById('connectionCount');
    
    // Update connection count
    connectionCount.textContent = connections.length;
    
    // Clear existing connections
    connectionsList.innerHTML = '';
    
    // Add new connections (limit to avoid performance issues)
    const maxConnections = 20;
    const displayConnections = connections.slice(0, maxConnections);
    
    displayConnections.forEach(conn => {
        const row = document.createElement('div');
        row.className = 'connection-row';
        
        row.innerHTML = `
            <div class="connection-col">
                <span class="process-name">${conn.process}</span>
            </div>
            <div class="connection-col">${conn.local_address}</div>
            <div class="connection-col">${conn.remote_address}</div>
            <div class="connection-col">
                <span class="connection-status">${conn.status}</span>
            </div>
        `;
        
        connectionsList.appendChild(row);
    });
    
    // Add message if there are more connections
    if (connections.length > maxConnections) {
        const moreRow = document.createElement('div');
        moreRow.className = 'connection-row';
        moreRow.style.fontStyle = 'italic';
        moreRow.style.opacity = '0.7';
        moreRow.innerHTML = `
            <div class="connection-col" style="grid-column: 1 / -1; text-align: center;">
                ... and ${connections.length - maxConnections} more connections
            </div>
        `;
        connectionsList.appendChild(moreRow);
    }
}

// Update overview statistics
function updateOverview(totalSent, totalReceived) {
    document.getElementById('totalSent').textContent = formatBytes(totalSent);
    document.getElementById('totalReceived').textContent = formatBytes(totalReceived);
    
    // Update session time
    if (sessionStartTime) {
        const sessionDuration = (Date.now() - sessionStartTime) / 1000;
        document.getElementById('sessionTime').textContent = formatDuration(sessionDuration);
    }
}

// Update system resource statistics
function updateSystemResources(stats) {
    // Update CPU and Memory
    document.getElementById('cpuUsage').textContent = `${stats.cpu_percent.toFixed(1)}%`;
    document.getElementById('memoryUsage').textContent = `${stats.memory_percent.toFixed(1)}%`;

    // Calculate Disk I/O speed
    const now = Date.now();
    const timeDiff = (now - lastDiskIO.time) / 1000; // in seconds

    if (lastDiskIO.time > 0 && timeDiff > 0) {
        const readSpeed = (stats.disk_io_read - lastDiskIO.read) / timeDiff;
        const writeSpeed = (stats.disk_io_write - lastDiskIO.write) / timeDiff;

        const diskIOText = `R: ${formatSpeed(readSpeed)} | W: ${formatSpeed(writeSpeed)}`;
        document.getElementById('diskIO').textContent = diskIOText;
    }

    // Update last known values for next calculation
    lastDiskIO.read = stats.disk_io_read;
    lastDiskIO.write = stats.disk_io_write;
    lastDiskIO.time = now;
}

// Socket.IO connection and event handlers
function initSocket() {
    socket = io();
    
    socket.on('connect', function() {
        console.log('Connected to server');
        sessionStartTime = Date.now();
        
        // Update connection status
        const statusDot = document.getElementById('connectionStatus');
        const statusText = document.getElementById('connectionText');
        
        statusDot.classList.add('connected');
        statusText.textContent = 'Connected';
    });
    
    socket.on('disconnect', function() {
        console.log('Disconnected from server');
        
        // Update connection status
        const statusDot = document.getElementById('connectionStatus');
        const statusText = document.getElementById('connectionText');
        
        statusDot.classList.remove('connected');
        statusText.textContent = 'Disconnected';
    });
    
    socket.on('network_stats', function(data) {
        // Update chart
        updateChart(data.download_speed, data.upload_speed);
        
        // Update connections
        updateConnections(data.connections);
        
        // Update overview
        updateOverview(data.total_sent, data.total_received);

        // Update system resources
        updateSystemResources(data);
    });
    
    socket.on('connect_error', function(error) {
        console.error('Connection error:', error);
        
        // Update connection status
        const statusDot = document.getElementById('connectionStatus');
        const statusText = document.getElementById('connectionText');
        
        statusDot.classList.remove('connected');
        statusText.textContent = 'Connection Error';
    });
}

// Initialize everything when the page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('Initializing Network Monitor Dashboard...');
    
    // Initialize chart
    initChart();
    
    // Initialize socket connection
    initSocket();
});

// Handle window resize
window.addEventListener('resize', function() {
    if (bandwidthChart) {
        bandwidthChart.resize();
    }
});
