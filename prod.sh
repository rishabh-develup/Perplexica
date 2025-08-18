#!/bin/bash

echo "🚀 Starting Perplexica in production mode..."

# Stop any existing containers
echo "🛑 Stopping existing containers..."
docker compose -f docker-compose.dev.yaml down

# Start production environment
echo "🔨 Starting production environment..."
docker compose up --build

echo "✅ Production environment started!"
echo "📱 Your app will be available at: http://localhost:3000"
echo "⚠️  Note: Changes require rebuilding the container"
echo ""
echo "To stop the production environment, press Ctrl+C"
echo "To stop and clean up, run: docker compose -f docker-compose.dev.yaml down"
