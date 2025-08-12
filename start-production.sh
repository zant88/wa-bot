#!/bin/bash

# Production startup script for WhatsApp OTP Bot

echo "Starting WhatsApp OTP Bot in Production Mode..."
echo "This will build the frontend into the backend and serve everything on port 3004"

# Stop any existing containers
echo "Stopping existing containers..."
docker compose -f docker-compose.production.yml down

# Build and start production containers
echo "Building and starting production containers..."
docker compose -f docker-compose.production.yml up --build -d

echo "Production setup complete!"
echo "Application is available at: http://localhost:3004"
echo "API endpoints are available at: http://localhost:3004/api"
echo ""
echo "To view logs: docker compose -f docker-compose.production.yml logs -f"
echo "To stop: docker compose -f docker-compose.production.yml down"