#!/usr/bin/env bash
set -euo pipefail

APP_DIR="${HOME}/apps/local-services-reviews"
if [ -d "$(cd "$(dirname "$0")/.." && pwd)/backend" ]; then
  APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
fi

BACKEND_DIR="${APP_DIR}/backend"
FRONTEND_DIR="${APP_DIR}/frontend"

echo "[restart] backend..."
pkill -f "tsx src/index.ts" || true
pkill -f "node src/index.ts" || true

cd "${BACKEND_DIR}"
nohup npm run start > "${APP_DIR}/backend.log" 2>&1 &

echo "[restart] frontend..."
pkill -f "serve -s dist" || true

cd "${FRONTEND_DIR}"
npx --yes serve@14.2.4 -s dist -l 5173 > "${APP_DIR}/frontend.log" 2>&1 &

echo "[restart] done (logi: ${APP_DIR}/backend.log, ${APP_DIR}/frontend.log)"
