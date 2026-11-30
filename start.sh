#!/bin/bash

# ==============================================================================
# GST DEMO PORTAL - STARTUP SCRIPT
# Starts MongoDB check, Spring Boot Backend (Port 8080), and React Frontend (Port 5173)
# ==============================================================================

echo "=================================================="
echo "  Starting Goods & Services Tax (GST) Demo Portal"
echo "=================================================="

# 1. Check MongoDB
echo "[1/3] Checking MongoDB service..."
if brew services list | grep -q "mongodb-community.*started"; then
  echo "  ✓ MongoDB service is running."
else
  echo "  ▶ Starting MongoDB service via Homebrew..."
  brew services start mongodb-community
fi

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

if ! JDK25_PREFIX="$(brew --prefix openjdk@25 2>/dev/null)"; then
  echo "  ✗ Java 25 is required. Install it with: brew install openjdk@25" >&2
  exit 1
fi
JAVA_HOME="$JDK25_PREFIX/libexec/openjdk.jdk/Contents/Home"
if [[ ! -x "$JAVA_HOME/bin/java" ]]; then
  echo "  ✗ Java 25 was not found at $JAVA_HOME" >&2
  exit 1
fi
export JAVA_HOME
export PATH="$JAVA_HOME/bin:$PATH"

# Clean up any lingering processes on port 8080 and 5173 to prevent port collision
echo "  ▶ Freeing ports 8080 and 5173..."
lsof -ti :8080 | xargs kill -9 2>/dev/null || true
lsof -ti :5173 | xargs kill -9 2>/dev/null || true
sleep 1

# 2. Start Spring Boot Backend
echo "[2/3] Starting Spring Boot Backend (port 8080)..."
cd "$ROOT_DIR/backend" || exit
mvn spring-boot:run &
BACKEND_PID=$!
echo "  ✓ Backend started with PID $BACKEND_PID"

# 3. Start React Frontend
echo "[3/3] Starting React Vite Frontend (port 5173)..."
cd "$ROOT_DIR/frontend" || exit
npm run dev &
FRONTEND_PID=$!
echo "  ✓ Frontend started with PID $FRONTEND_PID"

echo ""
echo "=================================================="
echo "  GST Portal is LIVE!"
echo "  • Frontend: http://localhost:5173"
echo "  • Backend API: http://localhost:8080"
echo "=================================================="
echo "Press Ctrl+C to stop both servers."

trap "kill $BACKEND_PID $FRONTEND_PID; exit" SIGINT SIGTERM
wait
