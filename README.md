# Full-Stack Authentication Example

A production-ready full-stack authentication system using FastAPI (Python) and Next.js (React/TypeScript).

## Features

- **JWT Authentication**: Secure access tokens with refresh token rotation
- **Email Verification**: User email verification flow with SendGrid
- **Password Reset**: Secure password reset via email
- **OpenAPI Code Generation**: Type-safe API client auto-generated from FastAPI's OpenAPI spec
- **Role-Based Access Control**: User roles (USER, ADMIN, SUPERUSER)
- **React Query Integration**: Optimized data fetching with automatic caching

## Tech Stack

### Backend (`/kpi-backend`)
- **FastAPI** - Modern Python web framework
- **SQLAlchemy** - Async ORM with PostgreSQL
- **Pydantic** - Data validation and settings management
- **Redis** - Token blacklisting for secure logout
- **Alembic** - Database migrations
- **SendGrid** - Email delivery

### Frontend (`/monorepo`)
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Turborepo** - Monorepo build system
- **@tanstack/react-query** - Server state management
- **@hey-api/openapi-ts** - OpenAPI client code generation
- **Tailwind CSS** - Utility-first CSS framework

## Project Structure

```
full-stack-auth-example/
├── kpi-backend/                # FastAPI backend
│   ├── src/
│   │   ├── auth/              # Authentication (login, logout, tokens)
│   │   ├── user/              # User management
│   │   ├── permission/        # Role-based permissions
│   │   ├── email_/            # Email client
│   │   ├── base/              # Base classes
│   │   └── main.py            # FastAPI app
│   ├── alembic/               # Database migrations
│   └── pyproject.toml
│
└── monorepo/                   # Next.js frontend monorepo
    ├── apps/
    │   └── frontend/          # Main Next.js app
    │       └── src/
    │           ├── app/       # Next.js App Router pages
    │           ├── components/# React components
    │           ├── contexts/  # Auth & User contexts
    │           └── lib/       # Utilities
    │
    └── packages/
        ├── api/               # OpenAPI generated client
        └── ui/                # Shared UI components
```

## Getting Started

### Prerequisites

- Python 3.12+
- Node.js 18+
- PostgreSQL
- Redis
- SendGrid account (for email)

### Backend Setup

```bash
cd kpi-backend

# Create and activate virtual environment
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -e .

# Create .env file with your configuration
cat > .env << EOF
POSTGRES__HOST=localhost
POSTGRES__PORT=5432
POSTGRES__USER=postgres
POSTGRES__PASSWORD=your_password
POSTGRES__DB_NAME=auth_example
REDIS__HOST=localhost
REDIS__PORT=6379
SENDGRID__API_KEY=your_sendgrid_api_key
SENDGRID__FROM_EMAIL=hello@example.com
SECRET_KEY=your-secret-key-generate-with-openssl-rand-hex-32
EOF

# Create database
createdb auth_example

# Run migrations
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head

# Start the server
python -m src.main
```

Backend will be running at http://localhost:8000 with Swagger docs at http://localhost:8000/docs

### Frontend Setup

```bash
cd monorepo

# Install dependencies
npm install

# Create environment file
echo "NEXT_PUBLIC_BACKEND_URL=http://localhost:8000" > apps/frontend/.env.local

# Generate API client from OpenAPI spec
# (backend must be running first)
npm run codegen

# Start development server
npm run dev
```

Frontend will be running at http://localhost:3000

## API Endpoints

### Authentication (`/auth`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Login with email/password |
| POST | `/auth/logout` | Logout (blacklists tokens) |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/verify-email` | Verify email address |
| POST | `/auth/resend-email-verification` | Resend verification email |
| POST | `/auth/forgot-password` | Request password reset |
| POST | `/auth/reset-password` | Reset password with token |

### User Management (`/user`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/user/me` | Get current user |
| GET | `/user/settings/me` | Get user settings |
| PUT | `/user/settings/{id}` | Update user settings |
| GET | `/user/list` | List all users (superuser only) |
| POST | `/user/` | Create new user (superuser only) |
| GET | `/user/{id}` | Get user by ID (superuser only) |
| DELETE | `/user/{id}` | Delete user (superuser only) |

## Authentication Flow

1. **Login**: User submits email/password → Backend validates and returns JWT access token + sets httpOnly refresh token cookie
2. **Token Storage**: Access token stored in browser cookie, refresh token in httpOnly secure cookie
3. **API Requests**: Frontend includes access token in Authorization header
4. **Token Refresh**: When access token expires (401), frontend automatically refreshes using refresh token
5. **Logout**: Both tokens are blacklisted in Redis, cookies cleared

## Security Features

- **JWT with short expiry**: Access tokens expire in 60 minutes
- **Refresh token rotation**: Refresh tokens expire in 30 days
- **Token blacklisting**: Logout invalidates all tokens in Redis
- **Password hashing**: Bcrypt with salt
- **httpOnly cookies**: Refresh tokens protected from XSS
- **CORS configuration**: Restricted to frontend origin
- **Email verification**: Users must verify email before accessing protected routes

## Environment Variables

### Backend

| Variable | Description | Default |
|----------|-------------|---------|
| `POSTGRES__HOST` | PostgreSQL host | localhost |
| `POSTGRES__PORT` | PostgreSQL port | 5432 |
| `POSTGRES__USER` | PostgreSQL user | postgres |
| `POSTGRES__PASSWORD` | PostgreSQL password | - |
| `POSTGRES__DB_NAME` | Database name | auth_example |
| `REDIS__HOST` | Redis host | localhost |
| `REDIS__PORT` | Redis port | 6379 |
| `SENDGRID__API_KEY` | SendGrid API key | - |
| `SENDGRID__FROM_EMAIL` | From email address | hello@example.com |
| `SECRET_KEY` | JWT signing key | - |
| `FRONTEND_DOMAIN` | Frontend URL | http://localhost:3000 |

### Frontend

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_BACKEND_URL` | Backend API URL |

## Code Generation

The frontend API client is auto-generated from the FastAPI OpenAPI spec:

```bash
# Ensure backend is running, then:
cd monorepo
npm run codegen
```

This generates:
- Type definitions for all API models
- React Query hooks for all endpoints
- Type-safe API client functions

## License

MIT
