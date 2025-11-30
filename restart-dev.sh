#!/bin/bash

echo "🔄 Reiniciando sistema de desenvolvimento..."

# Parar processos anteriores
pkill -f "cargo run"
pkill -f "npm run dev"

# Limpar cache do Next.js
cd frontend
rm -rf .next
npm install

# Iniciar backend
echo "🚀 Iniciando backend..."
cd ../backend
cargo run &
BACKEND_PID=$!

# Aguardar backend
sleep 5

# Iniciar frontend
echo "🌐 Iniciando frontend..."
cd ../frontend
npm run dev &
FRONTEND_PID=$!

echo "✅ Sistema reiniciado!"
echo "📍 Frontend: http://localhost:3000"
echo "🔧 Backend: http://localhost:8080"
echo "💡 Pressione Ctrl+C para parar"

# Manter script rodando
wait
