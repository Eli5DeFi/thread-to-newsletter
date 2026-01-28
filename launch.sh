#!/bin/bash

echo "🚀 Launching Thread-to-Newsletter Web App..."
echo ""

# Check if we're in the right directory
if [ ! -f "index.html" ]; then
    echo "❌ Error: index.html not found. Make sure you're in the web-app directory."
    exit 1
fi

# Try different methods to open the web app
if command -v python3 &> /dev/null; then
    echo "📡 Starting local web server..."
    echo "🌐 Opening: http://localhost:8000"
    echo ""
    echo "Press Ctrl+C to stop the server"
    echo ""
    
    # Open browser and start server
    open "http://localhost:8000" 2>/dev/null || echo "Manual open: http://localhost:8000"
    python3 -m http.server 8000
elif command -v python &> /dev/null; then
    echo "📡 Starting local web server with Python 2..."
    echo "🌐 Opening: http://localhost:8000"
    echo ""
    
    open "http://localhost:8000" 2>/dev/null || echo "Manual open: http://localhost:8000"
    python -m SimpleHTTPServer 8000
else
    echo "📱 Opening web app directly in browser..."
    open index.html
fi