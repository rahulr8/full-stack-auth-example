# Backend API

FastAPI backend for authentication and user management.

## Quick Start (Mac)

```bash
# Install dependencies
brew install uv postgresql@14 redis

# Start services
brew services start postgresql@14 redis

# Setup project
make setup

# Create .env file (see Configuration below)

# Initialize database
make db-init

# Run migrations
make db-upgrade

# Start the server
make run
```

## Quick Start (Windows)

1. Install Python, PostgreSQL, and Docker Desktop
2. Run Redis in Docker: `docker run -d --name redis -p 6379:6379 redis`
3. Install Make: `choco install make`
4. Run `make setup`
5. Create `.env` file
6. Run `make db-init && make db-upgrade`
7. Run `make run`

## Configuration

Create a `.env` file:

```bash
PYTHONPATH="."
POSTGRES__HOST=localhost
POSTGRES__PORT=5432
POSTGRES__USER=postgres
POSTGRES__PASSWORD=your_password
POSTGRES__DB_NAME=auth_example
REDIS__HOST=localhost
REDIS__PORT=6379
SENDGRID__API_KEY=your_api_key
SENDGRID__FROM_EMAIL=hello@example.com
SECRET_KEY=your-secret-key-generate-with-openssl-rand-hex-32
FRONTEND_DOMAIN=http://localhost:3000
SHOW_DOCS=true
```

Generate a secure secret key:
```bash
openssl rand -hex 32
```

## Database Migrations

```bash
# Generate migration from model changes
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Or use make commands
make db-upgrade
```

## API Documentation

Swagger UI: http://localhost:8000/docs

## Available Make Commands

- `make setup` - Install dependencies and setup environment
- `make run` - Start the server
- `make db-init` - Initialize database
- `make db-upgrade` - Run migrations
