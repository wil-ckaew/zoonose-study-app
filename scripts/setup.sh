#!/bin/bash
set -e
echo "Instalando dependências frontend..."
cd frontend
npm install
cd ..
echo "Setup concluído."
