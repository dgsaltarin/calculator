#!/usr/bin/env bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"

cleanup() {
  echo ""
  echo "Stopping backend..."
  docker compose -f "$ROOT_DIR/docker-compose.yml" down
  exit 0
}

trap cleanup SIGINT SIGTERM

echo "Starting backend in Docker..."
docker compose -f "$ROOT_DIR/docker-compose.yml" up -d --build

echo "Waiting for backend to be ready..."
for i in $(seq 1 20); do
  if curl -sf http://localhost:8080/api/health > /dev/null 2>&1; then
    echo "Backend is ready."
    break
  fi
  if [ "$i" -eq 20 ]; then
    echo "Backend did not become ready in time."
    docker compose -f "$ROOT_DIR/docker-compose.yml" down
    exit 1
  fi
  sleep 1
done

echo "Starting frontend dev server..."
cd "$ROOT_DIR/frontend"
npm run dev
