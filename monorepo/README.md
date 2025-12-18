# Frontend Monorepo

Next.js frontend with shared packages using Turborepo.

## Setup

```bash
# Install dependencies
npm install

# Create environment file
echo "NEXT_PUBLIC_BACKEND_URL=http://localhost:8000" > apps/frontend/.env.local

# Generate API client (backend must be running)
npm run codegen

# Start development server
npm run dev
```

## Structure

```
monorepo/
├── apps/
│   └── frontend/         # Next.js application
│
└── packages/
    ├── api/             # OpenAPI generated client
    ├── ui/              # Shared UI components
    └── eslint-config/   # Shared ESLint configuration
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run codegen` - Generate API client from OpenAPI spec
- `npm run lint` - Run linting
- `npm run format` - Format code with Prettier

## Code Generation

The API client is auto-generated from the FastAPI OpenAPI spec:

```bash
# Make sure backend is running at http://localhost:8000
npm run codegen
```

This generates type-safe React Query hooks and TypeScript types in `packages/api/generated/`.
