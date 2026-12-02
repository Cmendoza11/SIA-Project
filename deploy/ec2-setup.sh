#!/usr/bin/env bash
# One-time setup + deploy of Vertex Commerce (EverShop) on an Ubuntu EC2 instance.
# Run from the evershop-dev folder on the EC2 machine:
#   bash deploy/ec2-setup.sh
set -euo pipefail

cd "$(dirname "$0")/.."

# 1. Swap file: npm install + webpack build need more than 1 GB of RAM.
if ! swapon --show | grep -q /swapfile; then
  echo ">> Creating 4G swap file"
  sudo fallocate -l 4G /swapfile || sudo dd if=/dev/zero of=/swapfile bs=1M count=4096
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
fi

# 2. Docker + compose plugin.
if ! command -v docker >/dev/null 2>&1; then
  echo ">> Installing Docker"
  curl -fsSL https://get.docker.com | sudo sh
  sudo usermod -aG docker "$USER"
fi

# 3. Build and start (app + postgres). First build takes 10-20 minutes.
echo ">> Building and starting containers"
sudo docker compose up -d --build

echo ">> Waiting for the app to answer on port 80"
for i in $(seq 1 60); do
  if curl -s -o /dev/null http://localhost/admin/login; then
    TOKEN=$(curl -sf -X PUT http://169.254.169.254/latest/api/token -H "X-aws-ec2-metadata-token-ttl-seconds: 60" || true)
    PUBLIC_DNS=$(curl -sf -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/public-hostname || true)
    echo ""
    echo "App is up:  http://${PUBLIC_DNS:-<your-ec2-public-dns>}/admin/login"
    echo ""
    echo "Create the admin login (only needed once):"
    echo "  sudo docker compose exec app npm run user:create -- --name \"Admin\" --email admin@vertex.com --password 'Admin12345'"
    exit 0
  fi
  sleep 5
done

echo "App did not come up in 5 minutes. Check logs with: sudo docker compose logs app --tail 100"
exit 1
