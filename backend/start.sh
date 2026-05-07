#!/bin/bash
# NityaOS Backend — Start Script (Linux / macOS)

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo ""
echo "╔══════════════════════════════════════════╗"
echo "║  🏥  NityaOS Backend                     ║"
echo "╚══════════════════════════════════════════╝"
echo ""

# ── Pre-flight: MySQL ────────────────────────────────────────────
if ! command -v mysql &>/dev/null; then
    echo "[WARN]  mysql not found in PATH."
    echo "        Running install_mysql.sh to install and configure MySQL..."
    echo ""
    chmod +x "$SCRIPT_DIR/install_mysql.sh"
    bash "$SCRIPT_DIR/install_mysql.sh"
fi

# ── Pre-flight: .env ─────────────────────────────────────────────
if [ ! -f ".env" ]; then
    echo "[WARN]  No .env found. Running install_mysql.sh to create one..."
    echo ""
    chmod +x "$SCRIPT_DIR/install_mysql.sh"
    bash "$SCRIPT_DIR/install_mysql.sh"
fi

if grep -q "your_password_here" .env 2>/dev/null; then
    echo "[ERROR] DB_PASSWORD is still set to the placeholder in .env"
    echo "        Run: bash install_mysql.sh   to set up MySQL properly."
    exit 1
fi

# ── Pre-flight: Python ───────────────────────────────────────────
if ! command -v python3 &>/dev/null; then
    echo "[ERROR] Python 3.9+ is required. Please install it from https://python.org"
    exit 1
fi

# ── Virtual env ──────────────────────────────────────────────────
if [ ! -d "venv" ]; then
    echo "[INFO]  Creating virtual environment..."
    python3 -m venv venv
fi

source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null || true

echo "[INFO]  Installing Python dependencies..."
pip install --quiet -r requirements.txt

echo ""
echo "[INFO]  Starting NityaOS API server..."
echo "         API  → http://localhost:8000"
echo "        Docs  → http://localhost:8000/docs"
echo ""

python main.py
