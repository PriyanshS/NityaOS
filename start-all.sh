#!/bin/bash
# NityaOS — Launch both backend and frontend simultaneously

echo ""
echo "╔══════════════════════════════════════╗"
echo "║  🏥  NityaOS Hospital OS             ║"
echo "║  Starting all services...            ║"
echo "╚══════════════════════════════════════╝"
echo ""

# Start backend in background
echo "▶ Starting Backend API..."
cd backend
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi
source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null || true
pip install --quiet -r requirements.txt
python main.py &
BACKEND_PID=$!
cd ..

echo "  → Backend PID: $BACKEND_PID"
echo "  → API: http://localhost:8000"
echo "  → Docs: http://localhost:8000/docs"
echo ""

# Wait for backend to start
sleep 3

# Start frontend
echo "▶ Starting Frontend..."
cd frontend
if [ ! -d "node_modules" ]; then
    npm install --legacy-peer-deps --silent
fi
export PORT=3002
npm start &
FRONTEND_PID=$!
cd ..

echo "  → Frontend PID: $FRONTEND_PID"
echo "  → App: http://localhost:3002"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Press Ctrl+C to stop all services"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Trap Ctrl+C to kill both
trap "echo ''; echo 'Shutting down...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT

wait
