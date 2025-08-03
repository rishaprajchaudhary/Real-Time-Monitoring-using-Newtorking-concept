# Real-Time Network Monitor Dashboard

A modern, real-time web dashboard for monitoring your computer's network activity. Built with Python Flask, Socket.IO, and Chart.js.

![Network Monitor Dashboard](https://img.shields.io/badge/Status-Ready%20to%20Run-brightgreen)

## 🌟 Features

- **Live Bandwidth Monitor**: Real-time line chart showing upload and download speeds
- **Active Connections Table**: Live-updating list of all active network connections
- **Traffic Overview**: Total data sent and received since application start
- **Modern UI**: Dark theme with beautiful animations and responsive design
- **Real-time Updates**: WebSocket-based real-time communication

## 🚀 Quick Start

### Prerequisites
- Python 3.7 or higher
- Web browser (Chrome, Firefox, Edge, Safari)

### Installation

1. **Clone or download this project**
   ```bash
   cd network-monitor
   ```

2. **Install required packages**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the application**
   ```bash
   python app.py
   ```

4. **Open your browser**
   Navigate to: `http://127.0.0.1:5000`

## 📁 Project Structure

```
network-monitor/
├── app.py              # Main Flask application
├── requirements.txt    # Python dependencies
├── templates/
│   └── index.html      # Main dashboard HTML
└── static/
    ├── style.css       # Dashboard styling
    └── script.js       # Frontend JavaScript
```

## 🛠️ Technology Stack

### Backend
- **Python**: Core programming language
- **Flask**: Lightweight web framework
- **psutil**: System and process utilities
- **Flask-SocketIO**: Real-time WebSocket communication
- **eventlet**: High-performance networking library

### Frontend
- **HTML5**: Modern markup
- **CSS3**: Advanced styling with animations
- **JavaScript**: Interactive functionality
- **Chart.js**: Beautiful, animated charts
- **Socket.IO**: Real-time client-server communication

## 📊 Dashboard Components

### 1. Real-Time Bandwidth Chart
- Live line chart showing download/upload speeds
- Updates every second
- Shows last 60 seconds of data
- Hover tooltips with detailed information

### 2. Traffic Overview
- Total bytes downloaded/uploaded
- Session duration timer
- Formatted in human-readable units (KB, MB, GB)

### 3. Active Connections Table
- Real-time list of network connections
- Shows process name, local/remote addresses, and status
- Limited to 20 connections for performance
- Automatically updates as connections change

### 4. Connection Status Indicator
- Visual indicator of WebSocket connection status
- Real-time connection monitoring

## 🎨 UI Features

- **Dark Theme**: Modern dark interface optimized for long viewing sessions
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Smooth Animations**: Subtle transitions and hover effects
- **Professional Layout**: Clean grid-based layout with cards
- **Color-coded Data**: Intuitive color scheme for different data types

## 🔧 Configuration

The application runs on `localhost:5000` by default. You can modify the host and port in `app.py`:

```python
socketio.run(app, host='127.0.0.1', port=5000, debug=True)
```

## 📈 Performance Notes

- Updates every second for real-time monitoring
- Chart data is limited to 60 data points (1 minute of history)
- Connection list is limited to 20 entries for performance
- Uses WebSocket for efficient real-time communication

## 🔒 Security Considerations

- The application monitors only your local computer's network activity
- No external data collection or transmission
- Runs locally on your machine
- Uses standard system APIs through psutil

## 🆘 Troubleshooting

### Common Issues

1. **Port already in use**
   - Change the port number in `app.py`
   - Or stop other applications using port 5000

2. **Permission errors on Windows**
   - Run Command Prompt or PowerShell as Administrator
   - Some network monitoring features require elevated privileges

3. **Missing dependencies**
   - Ensure all packages are installed: `pip install -r requirements.txt`
   - Use a virtual environment if needed

4. **Browser compatibility**
   - Use a modern browser (Chrome 60+, Firefox 55+, Edge 79+, Safari 12+)
   - Enable JavaScript in your browser

## 🚀 Future Enhancements

Potential features for future versions:
- Historical data storage and analysis
- Network interface selection
- Bandwidth usage alerts
- Export functionality for data
- Additional chart types (pie charts, bar charts)
- Process-specific bandwidth monitoring
- Network topology visualization

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Feel free to fork this project and submit pull requests for improvements!

## 📞 Support

If you encounter any issues or have questions, please check the troubleshooting section above or create an issue in the project repository.

---

**Happy Monitoring!** 🌐📊
