# Estate Planning Education & Webinar Platform - Setup Guide

This guide provides instructions for setting up the project locally for development.

## Prerequisites

- **Node.js** 18+ (recommended: 20.x)
- **npm** 9+ or **pnpm** 8+
- **PostgreSQL** 14+ (or use Replit's built-in database)

## Quick Start on Replit

If you're running this project on Replit:

1. The database is automatically provisioned
2. Click the **Run** button or use the Start application workflow
3. The app will be available at your Replit URL on port 5000

## Local Development Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd estate-planning-platform
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Variables

Create a `.env` file in the project root with the following variables:

```env
# Database (required)
DATABASE_URL=postgresql://username:password@localhost:5432/estateplanning

# Session (required)
SESSION_SECRET=your-session-secret-min-32-characters

# Stripe Integration (required for paid webinars)
STRIPE_SECRET_KEY=sk_test_xxxxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx

# Optional: Google Analytics
GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX
```

### 4. Database Setup

#### Option A: Using Docker (Recommended)

```bash
# Start PostgreSQL container
docker run --name estateplanning-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=estateplanning \
  -p 5432:5432 \
  -d postgres:14

# Set DATABASE_URL
export DATABASE_URL=postgresql://postgres:password@localhost:5432/estateplanning
```

#### Option B: Local PostgreSQL

1. Install PostgreSQL locally
2. Create a database:
   ```sql
   CREATE DATABASE estateplanning;
   ```
3. Update `DATABASE_URL` in your `.env` file

### 5. Push Database Schema

```bash
npm run db:push
```

This creates all necessary tables using Drizzle ORM.

### 6. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5000`.

## Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Route pages
│   │   ├── hooks/          # Custom React hooks
│   │   └── lib/            # Utilities and configurations
├── server/                 # Backend Express application
│   ├── index.ts            # Server entry point
│   ├── routes.ts           # API routes
│   ├── storage.ts          # Database operations
│   ├── db.ts               # Database connection
│   └── replit_integrations/# Replit Auth integration
├── shared/                 # Shared code between client and server
│   ├── schema.ts           # Database schema (Drizzle ORM)
│   └── models/             # Shared type definitions
└── drizzle.config.ts       # Drizzle ORM configuration
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS + shadcn/ui |
| Backend | Express.js + TypeScript |
| Database | PostgreSQL + Drizzle ORM |
| Authentication | Replit Auth (OpenID Connect) |
| Payments | Stripe Checkout |

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (frontend + backend) |
| `npm run build` | Build for production |
| `npm run db:push` | Push schema changes to database |
| `npm run db:studio` | Open Drizzle Studio (database GUI) |

## Environment Variables Reference

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/db` |
| `SESSION_SECRET` | Session encryption key (min 32 chars) | Random string |

### Stripe Integration (for paid webinars)

| Variable | Description | Where to Get |
|----------|-------------|--------------|
| `STRIPE_SECRET_KEY` | Stripe secret API key | [Stripe Dashboard](https://dashboard.stripe.com/apikeys) |
| `STRIPE_PUBLISHABLE_KEY` | Stripe publishable key | [Stripe Dashboard](https://dashboard.stripe.com/apikeys) |
| `STRIPE_WEBHOOK_SECRET` | Webhook signing secret | [Stripe Webhooks](https://dashboard.stripe.com/webhooks) |

### Optional Variables

| Variable | Description |
|----------|-------------|
| `GOOGLE_CLIENT_ID` | Google OAuth client ID (for Google login) |
| `GOOGLE_ANALYTICS_ID` | Google Analytics 4 measurement ID |

## Authentication Setup

This project uses Replit Auth which provides:
- Google OAuth login
- Email/password authentication
- Session management

On Replit, authentication is automatically configured. For local development, you may need to:

1. Set up your own OAuth provider
2. Or modify `server/replit_integrations/auth/` to use a different auth method

## Stripe Webhook Setup

For local development with Stripe webhooks:

1. Install the Stripe CLI:
   ```bash
   brew install stripe/stripe-cli/stripe
   # or download from https://stripe.com/docs/stripe-cli
   ```

2. Login to Stripe:
   ```bash
   stripe login
   ```

3. Forward webhooks to localhost:
   ```bash
   stripe listen --forward-to localhost:5000/api/stripe/webhook
   ```

4. Copy the webhook signing secret and add to `.env`:
   ```env
   STRIPE_WEBHOOK_SECRET=whsec_xxxxxx
   ```

## Admin Access

To grant admin access to a user:

1. Register/login with the user account
2. Use the database or Drizzle Studio to update the user profile:
   ```sql
   UPDATE user_profiles SET role = 'ADMIN' WHERE user_id = 'your-user-id';
   ```

3. Or use an existing admin account to promote users via the Admin Portal.

## App Configuration

After deployment, admins can configure app settings via **Admin Portal > App Setup**:

- **General Settings**: App name, company name, support email
- **Regional Settings**: Timezone, date format, time format
- **Developer Settings**: Google Analytics ID

## Troubleshooting

### Database Connection Issues

```bash
# Check if PostgreSQL is running
pg_isready -h localhost -p 5432

# Verify DATABASE_URL format
postgresql://username:password@host:port/database
```

### Schema Push Fails

```bash
# Force push (use with caution)
npm run db:push -- --force
```

### Port Already in Use

The app runs on port 5000. If it's occupied:
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>
```

## Deployment

### On Replit

1. Click "Publish" in the Replit interface
2. Configure custom domain (optional)
3. App will be live at `your-repl-name.replit.app`

### Other Platforms

1. Build the application:
   ```bash
   npm run build
   ```

2. Set production environment variables

3. Start the server:
   ```bash
   npm start
   ```

## Support

For issues or questions:
- Create an issue in the repository
- Contact the development team

---

Last updated: January 2026
