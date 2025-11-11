# Docker Setup Guide

This guide explains how to run the Task Manager application using Docker.

## Prerequisites

- Docker Desktop installed ([Download here](https://www.docker.com/products/docker-desktop))
- Docker Compose (included with Docker Desktop)

## Quick Start

### 1. Production Build

```bash
# Build and run the production container
docker-compose up -d app

# The application will be available at http://localhost:3000
```

### 2. Development Mode with Hot Reload

```bash
# Run the development container
docker-compose --profile dev up app-dev

# The application will be available at http://localhost:3001
```

## Environment Variables

Create a `.env` file in the project root (copy from `.env.example`):

```bash
cp .env.example .env
```

Edit `.env` and set:

- `JWT_SECRET` - A secure random string for JWT tokens
- `SEED_DB` - Set to `true` to populate the database with sample data
- `DATABASE_URL` - Database connection string (default: SQLite)

## Docker Commands

### Build the Docker image

```bash
docker-compose build
```

### Start containers

```bash
# Production
docker-compose up -d app

# Development
docker-compose --profile dev up -d app-dev
```

### Stop containers

```bash
docker-compose down
```

### View logs

```bash
# Production
docker-compose logs -f app

# Development
docker-compose logs -f app-dev
```

### Restart containers

```bash
docker-compose restart app
```

### Remove containers and volumes

```bash
docker-compose down -v
```

## Database Management

### Access the database container

```bash
docker-compose exec app sh
```

### Run Prisma commands

```bash
# Generate Prisma Client
docker-compose exec app npx prisma generate

# Push schema changes
docker-compose exec app npx prisma db push

# Seed the database
docker-compose exec app npx prisma db seed

# Open Prisma Studio
docker-compose exec app npx prisma studio
```

## Default Credentials

After seeding the database, you can login with:

**Admin User:**

- Email: `admin@example.com`
- Password: `admin123`

**Regular User:**

- Email: `user@example.com`
- Password: `password123`

## Volumes

The application uses Docker volumes for data persistence:

- `sqlite-data` - Production database
- `sqlite-data-dev` - Development database

## Ports

- **3000** - Production application
- **3001** - Development application (when using dev profile)

## Building for Production

```bash
# Build the production image
docker build -t task-manager:latest .

# Run the production container
docker run -p 3000:3000 \
  -e DATABASE_URL="file:/app/data/dev.db" \
  -e JWT_SECRET="your-secret-key" \
  -v task-data:/app/data \
  task-manager:latest
```

## Troubleshooting

### Container won't start

```bash
# Check logs
docker-compose logs app

# Rebuild the image
docker-compose build --no-cache app
```

### Database issues

```bash
# Remove volume and recreate
docker-compose down -v
docker-compose up -d app
```

### Permission errors

```bash
# Fix permissions on entrypoint script
chmod +x docker-entrypoint.sh
```

## Development Workflow

1. Start development container:

   ```bash
   docker-compose --profile dev up app-dev
   ```

2. Make code changes - the app will hot reload automatically

3. Access the application at http://localhost:3001

4. Stop when done:
   ```bash
   docker-compose --profile dev down
   ```

## Production Deployment

1. Set secure environment variables
2. Build the production image
3. Run with proper volume mounts for data persistence
4. Use a reverse proxy (nginx/traefik) for HTTPS
5. Consider using a production database (PostgreSQL/MySQL)

## Health Checks

The container exposes the application on port 3000. You can check health with:

```bash
curl http://localhost:3000
```

## Multi-Architecture Support

Build for multiple platforms:

```bash
docker buildx build --platform linux/amd64,linux/arm64 -t task-manager:latest .
```
