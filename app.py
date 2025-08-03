from flask import Flask, render_template, jsonify
from flask_socketio import SocketIO, emit
import psutil
import time
import threading

app = Flask(__name__)
app.config['SECRET_KEY'] = 'network_monitor_secret'
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='threading')

# Global variables to track network stats
previous_net_io = None
initial_net_io = None
last_call_time = None


def get_system_stats():
    """Get system resource statistics"""
    # CPU usage
    cpu_percent = psutil.cpu_percent(interval=1)
    
    # Memory usage
    memory = psutil.virtual_memory()
    memory_percent = memory.percent
    
    # Disk I/O
    disk_io = psutil.disk_io_counters()
    disk_io_read = 0
    disk_io_write = 0
    if disk_io:
        disk_io_read = disk_io.read_bytes
        disk_io_write = disk_io.write_bytes
    
    return {
        'cpu_percent': cpu_percent,
        'memory_percent': memory_percent,
        'disk_io_read': disk_io_read,
        'disk_io_write': disk_io_write
    }

def get_network_stats():
    """Get current network statistics"""
    global previous_net_io, initial_net_io, last_call_time
    
    current_time = time.time()
    
    # Get current network I/O counters
    current_net_io = psutil.net_io_counters()
    
    # Initialize on first run
    if initial_net_io is None:
        initial_net_io = current_net_io
    
    # Calculate speed (bytes per second)
    download_speed = 0
    upload_speed = 0
    
    if previous_net_io is not None and last_call_time is not None:
        time_diff = current_time - last_call_time
        if time_diff > 0:
            # Calculate speed based on difference from previous measurement
            download_speed = (current_net_io.bytes_recv - previous_net_io.bytes_recv) / time_diff
            upload_speed = (current_net_io.bytes_sent - previous_net_io.bytes_sent) / time_diff
    
    # Store current stats for next calculation
    previous_net_io = current_net_io
    last_call_time = current_time
    
    # Get active network connections
    connections = []
    try:
        for conn in psutil.net_connections(kind='inet'):
            if conn.status == 'ESTABLISHED':
                # Get process name if available
                process_name = "Unknown"
                try:
                    if conn.pid:
                        process = psutil.Process(conn.pid)
                        process_name = process.name()
                except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
                    pass
                
                # Format addresses
                local_addr = f"{conn.laddr.ip}:{conn.laddr.port}" if conn.laddr else "N/A"
                remote_addr = f"{conn.raddr.ip}:{conn.raddr.port}" if conn.raddr else "N/A"
                
                connections.append({
                    'local_address': local_addr,
                    'remote_address': remote_addr,
                    'process': process_name,
                    'status': conn.status
                })
    except Exception as e:
        print(f"Error getting connections: {e}")
    
    # Calculate total data since start
    total_sent = current_net_io.bytes_sent - initial_net_io.bytes_sent
    total_received = current_net_io.bytes_recv - initial_net_io.bytes_recv
    
    return {
        'download_speed': download_speed,  # bytes per second
        'upload_speed': upload_speed,      # bytes per second
        'total_sent': total_sent,
        'total_received': total_received,
        'connections': connections,
        'timestamp': time.time()
    }

def background_thread():
    """Background thread that sends network stats to clients"""
    while True:
        try:
            network_stats = get_network_stats()
            system_stats = get_system_stats()
            
            # Combine stats
            combined_stats = {**network_stats, **system_stats}
            
            socketio.emit('network_stats', combined_stats)
        except Exception as e:
            print(f"Error in background thread: {e}")
            time.sleep(1)

@app.route('/')
def index():
    """Serve the main dashboard page"""
    return render_template('index.html')

@socketio.on('connect')
def handle_connect():
    """Handle client connection"""
    print('Client connected')
    # Send initial data
    network_stats = get_network_stats()
    system_stats = get_system_stats()
    
    # Combine stats for initial payload
    combined_stats = {**network_stats, **system_stats}
    emit('network_stats', combined_stats)

@socketio.on('disconnect')
def handle_disconnect():
    """Handle client disconnection"""
    print('Client disconnected')

if __name__ == '__main__':
    # Start background thread
    thread = threading.Thread(target=background_thread)
    thread.daemon = True
    thread.start()
    
    print("Starting Network Monitor Dashboard...")
    print("Open your browser and go to: http://127.0.0.1:5000")
    
    # Run the Flask-SocketIO server
    socketio.run(app, host='127.0.0.1', port=5000, debug=True)
