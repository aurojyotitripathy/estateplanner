# Estate Planning Education & Webinar Platform

## Overview
A web application designed to educate users about estate planning and enable registration for free and paid webinars. Features customer and admin portals with role-based access control.

**Primary Value Proposition:** Learn Estate Planning Before You Buy

## Tech Stack
- **Frontend:** React + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **Backend:** Express.js + TypeScript
- **Database:** PostgreSQL with Drizzle ORM
- **Authentication:** Replit Auth (OpenID Connect)
- **Payments:** Stripe

## Project Structure
```
client/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── ui/              # shadcn/ui components
│   │   ├── theme-provider.tsx
│   │   ├── theme-toggle.tsx
│   │   ├── public-header.tsx
│   │   ├── public-footer.tsx
│   │   ├── public-layout.tsx
│   │   ├── console-sidebar.tsx
│   │   ├── console-layout.tsx
│   │   └── protected-route.tsx
│   ├── pages/
│   │   ├── home.tsx         # Landing page
│   │   ├── education.tsx    # Estate planning education
│   │   ├── webinars.tsx     # Webinar listing
│   │   ├── webinar-detail.tsx
│   │   ├── registration-success.tsx
│   │   ├── dashboard.tsx    # Role-based redirect
│   │   ├── account/         # Customer portal (/account routes)
│   │   │   ├── index.tsx
│   │   │   └── settings.tsx
│   │   └── console/         # Admin management (/console routes, lazy-loaded)
│   │       ├── index.tsx
│   │       ├── users.tsx
│   │       ├── webinars.tsx
│   │       ├── settings.tsx
│   │       └── app-setup.tsx
│   ├── hooks/
│   │   ├── use-auth.ts      # Authentication hook
│   │   └── use-toast.ts
│   └── lib/
│       ├── queryClient.ts
│       └── auth-utils.ts
server/
├── index.ts                  # Server entry point
├── routes.ts                 # API routes
├── storage.ts                # Database operations
├── db.ts                     # Database connection
├── stripeClient.ts           # Stripe integration
├── webhookHandlers.ts        # Stripe webhooks
└── replit_integrations/
    └── auth/                 # Replit Auth integration
shared/
├── schema.ts                 # Database schema & types
└── models/
    └── auth.ts               # Auth-related models
```

## Key Features

### Public Pages
- **Home:** Landing page with CTA to webinars
- **Education:** Estate planning concepts, will vs trust comparison
- **Webinars:** Dynamic listing with free/paid badges
- **Webinar Detail:** Registration form with Stripe checkout for paid

### Customer Portal
- Webinar history (upcoming & past)
- Profile settings (phone, notifications)
- Calendar integration

### Management Console (/console, lazy-loaded for security)
- Dashboard with stats
- User management with role assignment
- Webinar CRUD with rich text, pricing, visibility
- Admin Settings (profile, notifications)
- App Setup (developer settings, integrations, regional config)

## User Roles
- **CUSTOMER:** Default role for all users
- **ADMIN:** Full admin portal access

## User Management Security
- **Account Deactivation:** Admins can deactivate users via toggle in user management
- **Deactivation Enforcement:**
  - Authenticated routes protected by `checkUserActive` middleware
  - Admin routes check `isActive` before granting access
  - Registration endpoint requires authentication and blocks deactivated users
- **Registration History:** Lookups use both userId and email to capture all registrations
- **Webinar Registration:** Requires authentication (Google or email) before users can register

## Authentication
Uses Replit Auth with OpenID Connect:
- `/api/login` - Start login flow
- `/api/logout` - Logout
- `/api/auth/user` - Get current user

## API Endpoints

### Public
- `GET /api/webinars` - List visible webinars
- `GET /api/webinars/:id` - Get webinar details
- `POST /api/registrations` - Register for webinar
- `GET /api/registrations/:id` - Get registration details

### Authenticated
- `GET /api/profile` - Get user profile
- `PATCH /api/profile` - Update profile
- `GET /api/customer/registrations` - Get user's registrations

### Admin Only
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/users` - List users with pagination
- `PATCH /api/admin/users/:id/role` - Update user role
- `PATCH /api/admin/users/:id/status` - Toggle user active status
- `PATCH /api/admin/users/:id` - Update user details (phone, notes)
- `GET /api/admin/users/:id/registrations` - Get user's registration history
- `GET /api/admin/webinars` - List all webinars
- `POST /api/admin/webinars` - Create webinar
- `PATCH /api/admin/webinars/:id` - Update webinar
- `DELETE /api/admin/webinars/:id` - Delete webinar
- `GET /api/admin/settings` - Get app settings
- `PATCH /api/admin/settings` - Update app settings
- `GET /api/admin/integrations-status` - Check integration status

## Database Schema
- **users:** Auth users (from Replit Auth)
- **user_profiles:** Extended user info with roles, isActive status, notes, notification preferences
- **webinars:** Webinar data including pricing
- **registrations:** User registrations with payment status
- **app_settings:** Key-value store for application configuration
- **sessions:** Auth sessions

## Payment Flow (Stripe)
1. User submits registration form
2. For paid webinars: Stripe Checkout session created
3. User completes payment on Stripe
4. Webhook confirms payment, updates registration status
5. Success page displayed with calendar integration

## Development
```bash
npm run dev        # Start development server
npm run db:push    # Push schema changes to database
```

## Design System
- **Primary color:** Blue (trust, professionalism)
- **Accent color:** Teal (growth, stability)
- **Typography:** Inter (sans), Playfair Display (serif headings)
- **Dark mode:** Fully supported
