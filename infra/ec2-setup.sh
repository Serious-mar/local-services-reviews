#!/usr/bin/env bash
# Pierwsza konfiguracja świeżej instancji EC2 (Ubuntu).
# Uruchom na EC2 po połączeniu SSH:
#   curl -fsSL https://raw.githubusercontent.com/TWOJ_USER/local-services-reviews/main/infra/ec2-setup.sh | bash
# albo po sklonowaniu repo:
#   bash infra/ec2-setup.sh

set -euo pipefail

echo "[setup] aktualizacja systemu..."
sudo apt-get update -y
sudo apt-get upgrade -y

echo "[setup] instalacja git i curl..."
sudo apt-get install -y git curl

echo "[setup] instalacja Node.js 20..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

echo "[setup] wersje:"
node -v
npm -v

echo "[setup] gotowe. Następny krok: sklonuj repo i uruchom infra/deploy-on-ec2.sh"
