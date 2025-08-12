# WhatsApp OTP Bot - Production Setup

This guide explains how to run the WhatsApp OTP Bot in production mode, where the frontend is built into static files and served directly from the backend server on a single port.

## Production Mode Benefits

- **Single Port**: Everything runs on `localhost:3004` (no separate frontend port)
- **Optimized**: Frontend is pre-built into static files for better performance
- **Simplified Deployment**: Only one service to manage instead of separate frontend/backend
- **Better Resource Usage**: No need for a separate frontend container

## Quick Start

### Option 1: Using the Start Script (Recommended)

```bash
./start-production.sh
```

This script will:
1. Stop any existing containers
2. Build the production image (including frontend)
3. Start all services
4. Show you the access URLs

### Option 2: Manual Commands

```bash
# Stop existing containers
docker compose -f docker-compose.production.yml down

# Build and start production containers
docker compose -f docker-compose.production.yml up --build -d
```

## Access URLs

- **Application**: http://localhost:3004
- **API Endpoints**: http://localhost:3004/api
- **Database**: localhost:5434
- **Redis**: localhost:6380

## Production vs Development

| Feature | Development | Production |
|---------|-------------|------------|
| Frontend Port | 3005 | 3004 (same as backend) |
| Backend Port | 3004 | 3004 |
| Frontend Serving | Separate container | Static files from backend |
| Build Process | Live reload | Pre-built static files |
| Configuration | `docker-compose.yml` | `docker-compose.production.yml` |

## Monitoring

```bash
# View logs
docker compose -f docker-compose.production.yml logs -f

# View specific service logs
docker compose -f docker-compose.production.yml logs -f backend

# Check container status
docker compose -f docker-compose.production.yml ps
```

## Stopping Production

```bash
docker compose -f docker-compose.production.yml down
```

## Files Created for Production

- `Dockerfile.production` - Multi-stage build that includes frontend
- `docker-compose.production.yml` - Production docker compose configuration
- `frontend/nuxt.config.production.js` - Production-specific Nuxt configuration
- `start-production.sh` - Convenience script to start production setup

## Troubleshooting

### Frontend not loading
- Check if the backend container built successfully
- Verify that `frontend/dist` folder exists in the container
- Check backend logs for any static file serving errors

### API calls failing
- Ensure the frontend is using relative URLs (`/api` instead of `http://localhost:3004/api`)
- Check CORS configuration in the backend

### Database connection issues
- Verify PostgreSQL container is running
- Check database environment variables in `docker-compose.production.yml`