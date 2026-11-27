#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

echo "========================================================"
echo "              KeepTrackAI Local Server"
echo "========================================================"

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js is not installed. Please install Node.js LTS from https://nodejs.org/"
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo "[1/2] First-time setup: installing dependencies..."
  npm install
fi

echo "[2/2] Starting KeepTrackAI at http://localhost:5173 ..."
npm run dev
