#!/usr/bin/env bash
# Uruchom na EC2 w katalogu projektu (po sklonowaniu i ustawieniu backend/.env).
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
PUBLIC_IP="$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4)"

echo "[deploy] EC2 public IP: ${PUBLIC_IP}"
echo "[deploy] katalog: ${APP_DIR}"

if [ ! -f "${APP_DIR}/backend/.env" ]; then
  echo "[deploy] BŁĄD: brak backend/.env — skopiuj .env.aws.example i uzupełnij DATABASE_URL"
  exit 1
fi

echo "[deploy] backend..."
cd "${APP_DIR}/backend"
npm ci
npm run db:migrate
npm run db:seed

echo "[deploy] frontend (VITE_API_BASE=http://${PUBLIC_IP}:8080)..."
cd "${APP_DIR}/frontend"
npm ci
export VITE_API_BASE="http://${PUBLIC_IP}:8080"
npm run build

echo "[deploy] restart procesów..."
cd "${APP_DIR}"
bash infra/restart.sh

echo "[deploy] gotowe!"
echo "  Frontend: http://${PUBLIC_IP}:5173"
echo "  Backend:  http://${PUBLIC_IP}:8080/api/health"
