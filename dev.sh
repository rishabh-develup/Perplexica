#!/bin/bash

echo "🚀 Starting Perplexica in development mode with hot reloading..."

# Stop any existing containers
echo "🛑 Stopping existing containers..."
docker compose down

# Build and start development environment
echo "🔨 Building development environment..."
docker compose -f docker-compose.dev.yaml up --build

echo "✅ Development environment started!"
echo "📱 Your app will be available at: http://localhost:3000"
echo "🔄 Changes to your source code will automatically reload!"
echo ""
echo "To stop the development environment, press Ctrl+C"
echo "To stop and clean up, run: docker compose -f docker-compose.dev.yaml down"
