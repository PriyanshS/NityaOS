#!/bin/bash
# ─────────────────────────────────────────────────────────────
# NityaOS — Automated Run Script
# This script starts the MySQL database, backend API, and frontend.
# ─────────────────────────────────────────────────────────────

echo "╔══════════════════════════════════════╗"
echo "║  🏥  NityaOS Hospital OS             ║"
echo "║  Starting complete system...         ║"
echo "╚══════════════════════════════════════╝"
echo ""

# 1. Start Docker Services (MySQL and Adminer)
echo "▶ Starting Docker services (Database & Adminer)..."
docker compose up -d
echo "  → Adminer UI: http://localhost:8080"
echo ""

# 2. Wait a moment for DB to be accessible
sleep 2

# 3. Start Backend
echo "▶ Starting Backend API..."
cd backend
if [ ! -d "venv" ]; then
    echo "  → Creating python virtual environment..."
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
else
    source venv/bin/activate
fi

python main.py &
BACKEND_PID=$!
cd ..

echo "  → Backend PID: $BACKEND_PID"
echo "  → API Docs: http://localhost:8000/docs"
echo ""

# 4. Start Frontend
echo "▶ Starting Frontend..."
cd frontend
if [ ! -d "node_modules" ]; then
    echo "  → Installing frontend dependencies..."
    npm install --legacy-peer-deps
fi

export PORT=3002
npm start &
FRONTEND_PID=$!
cd ..

echo "  → Frontend PID: $FRONTEND_PID"
echo "  → App: http://localhost:3002"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Services are running."
echo "  Press Ctrl+C to stop the application."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Stop gracefully when Ctrl+C is pressed
trap "echo ''; echo 'Shutting down services...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT

wait
