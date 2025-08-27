#!/bin/bash
# Dreamweaver - AI Website Builder
# Quick start script

echo "🚀 Starting Dreamweaver - AI Website Builder..."
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    npm install
    echo ""
fi

# Check if backend node_modules exists
if [ ! -d "backend/node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    cd backend && npm install && cd ..
    echo ""
fi

# Start both servers
echo "🌟 Starting development environment..."
echo "🔧 Backend proxy server: http://localhost:3001"
echo "📱 Frontend application: http://localhost:3000"
echo ""
echo "✨ Ready to build amazing websites with AI!"
echo ""

npm run dev:full
