#!/bin/bash
# ─────────────────────────────────────────────────────────────
# NityaOS Desktop Launcher
# ─────────────────────────────────────────────────────────────

PROJECT_DIR="/home/piyansh46/Code/nityaos"
FRONTEND_PORT=3002
BACKEND_PORT=8000

cd "$PROJECT_DIR"

# 1. Check if backend is running
if ! lsof -i :$BACKEND_PORT > /dev/null; then
    echo "Starting Backend..."
    ./run.sh &
    # Wait for the backend to be ready
    while ! lsof -i :$BACKEND_PORT > /dev/null; do
        sleep 1
    done
fi

# 2. Check if frontend is running
if ! lsof -i :$FRONTEND_PORT > /dev/null; then
    echo "Waiting for Frontend..."
    while ! lsof -i :$FRONTEND_PORT > /dev/null; do
        sleep 1
    done
fi

# 3. Open Browser
xdg-open "http://localhost:$FRONTEND_PORT"
