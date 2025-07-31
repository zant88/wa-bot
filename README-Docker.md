# WhatsApp Bot - Docker Setup

This guide will help you set up and run the WhatsApp Bot using Docker and PostgreSQL.

## Prerequisites

- Docker
- Docker Compose
- Git

## Quick Start

1. **Clone the repository** (if not already done):
   ```bash
   git clone <your-repo-url>
   cd wa-bot2
   ```

2. **Create environment file**:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file and update the values as needed, especially:
   - `JWT_SECRET`: Use a strong, unique secret key
   - Database credentials (if you want to change them)

3. **Migrate existing SQLite data** (if you have existing data):
   ```bash
   # First, start only PostgreSQL
   docker-compose up -d postgres
   
   # Wait for PostgreSQL to be ready, then run migration
   npm install
   node migrate-to-postgres.js
   ```

4. **Start all services**:
   ```bash
   docker-compose up -d
   ```

5. **Access the application**:
   - Frontend: http://localhost:3001
   - Backend API: http://localhost:3000
   - PostgreSQL: localhost:5432
   - Redis: localhost:6379

## Services

### Backend (Node.js + Express)
- **Port**: 3000
- **Database**: PostgreSQL
- **Cache**: Redis
- **Features**: WhatsApp Web integration, API endpoints, Socket.IO

### Frontend (Nuxt.js)
- **Port**: 3001
- **Framework**: Vue.js with Nuxt.js
- **Features**: Admin dashboard, real-time updates

### PostgreSQL Database
- **Port**: 5432
- **Database**: wa_bot_db
- **User**: wa_bot_user
- **Password**: wa_bot_password (change in production)

### Redis Cache
- **Port**: 6379
- **Usage**: Session storage, queue management

## Development

### View logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

### Restart services
```bash
# Restart all
docker-compose restart

# Restart specific service
docker-compose restart backend
```

### Stop services
```bash
docker-compose down
```

### Rebuild services
```bash
# Rebuild and start
docker-compose up --build -d

# Rebuild specific service
docker-compose build backend
docker-compose up -d backend
```

## Database Management

### Connect to PostgreSQL
```bash
docker-compose exec postgres psql -U wa_bot_user -d wa_bot_db
```

### Backup database
```bash
docker-compose exec postgres pg_dump -U wa_bot_user wa_bot_db > backup.sql
```

### Restore database
```bash
docker-compose exec -T postgres psql -U wa_bot_user -d wa_bot_db < backup.sql
```

## Production Deployment

1. **Update environment variables**:
   - Set strong passwords
   - Update `JWT_SECRET`
   - Set `NODE_ENV=production`

2. **Use production docker-compose**:
   ```bash
   docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
   ```

3. **Set up reverse proxy** (nginx, traefik, etc.) for SSL termination

4. **Set up monitoring and logging**

## Troubleshooting

### Backend won't start
- Check if PostgreSQL is running: `docker-compose ps postgres`
- Check backend logs: `docker-compose logs backend`
- Verify environment variables in `.env`

### Database connection issues
- Ensure PostgreSQL container is healthy
- Check database credentials
- Verify network connectivity between containers

### WhatsApp session issues
- Sessions are stored in `./sessions` directory
- Clear sessions if having issues: `rm -rf sessions/*`
- Restart backend service

### Frontend build issues
- Check frontend logs: `docker-compose logs frontend`
- Rebuild frontend: `docker-compose build frontend`

## File Structure

```
.
├── docker-compose.yml          # Main Docker Compose configuration
├── Dockerfile.backend          # Backend Docker image
├── docker-entrypoint.sh        # Backend startup script
├── migrate-to-postgres.js      # SQLite to PostgreSQL migration
├── init-db.sql                 # PostgreSQL initialization
├── .env.example                # Environment variables template
├── frontend/
│   └── Dockerfile              # Frontend Docker image
└── ...
```

## Security Notes

- Change default passwords in production
- Use strong JWT secrets
- Keep Docker images updated
- Use HTTPS in production
- Restrict database access
- Regular backups