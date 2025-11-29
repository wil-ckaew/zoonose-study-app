#!/bin/bash
set -euo pipefail

echo "Subindo containers Docker (build)..."
docker-compose up -d --build

echo "Aguardando o Postgres ficar pronto..."
# Espera healthcheck do compose; ou aguarda 15s como fallback
sleep 5
# aguarda até 60s verificando pg_isready
for i in {1..30}; do
  docker exec $(docker-compose ps -q postgres) pg_isready -U postgres && break || sleep 2
done

echo "Aplicando migrations (via psql dentro do container postgres)..."
# copia migrations para o container e aplica
docker cp backend/migrations/001_init.sql $(docker-compose ps -q postgres):/tmp/001_init.sql
docker exec -u postgres $(docker-compose ps -q postgres) psql -d zoonose_study -f /tmp/001_init.sql

echo "Ambiente iniciado."
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:8080"
