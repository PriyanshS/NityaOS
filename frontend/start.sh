#!/bin/bash
# NityaOS Frontend Setup Script

set -e

echo "🎨 NityaOS — Frontend Setup"
echo "================================"

if ! command -v node &> /dev/null; then
    echo "❌ Node.js is required. Please install Node.js 18+"
    exit 1
fi

echo "✅ Node found: $(node --version)"

if ! command -v npm &> /dev/null; then
    echo "❌ npm is required."
    exit 1
fi

echo "📥 Installing dependencies..."
npm install --legacy-peer-deps

echo ""
echo "✅ Setup complete!"
echo ""
echo "🚀 Starting NityaOS frontend..."
echo "   → App: http://localhost:3000"
echo ""

npm start
