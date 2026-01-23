# Architecture Documentation

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                          │
├─────────────────────────────────────────────────────────────────┤
│  React + TypeScript + Vite                                       │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐                │
│  │   Public    │ │   Account   │ │   Console   │                │
│  │   Pages     │ │   Portal    │ │  (Admin)    │                │
│  │             │ │             │ │ Lazy-loaded │                │
│  └─────────────┘ └─────────────┘ └─────────────┘                │
│                                                                   │
│  Components: shadcn/ui + Tailwind CSS                            │
│  State: TanStack Query + React Context                           │
│  Routing: Wouter                                                 │
└───────────────────────────┬─────────────────────────────────────┘
                            │ HTTP/REST
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                        SERVER (Express.js)                       │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐                │
│  │   Public    │ │  Customer   │ │    Admin    │                │
│  │    API      │ │    API      │ │    API      │                │
│  │             │ │ (Auth Req)  │ │ (Admin Req) │                │
│  └─────────────┘ └─────────────┘ └─────────────┘                │
│                                                                   │
│  Middleware: Auth, Role Guards, Active Check                     │
│  Validation: Zod schemas                                         │
└───────────────────────────┬─────────────────────────────────────┘
                            │
              ┌─────────────┴─────────────┐
              ▼                           ▼
┌─────────────────────────┐   ┌─────────────────────────┐
│       PostgreSQL        │   │        Stripe           │
│    (Neon Database)      │   │     (Payments)          │
│                         │   │                         │
│  - users (Replit Auth)  │   │  - Checkout Sessions    │
│  - user_profiles        │   │  - Products/Prices      │
│  - webinars             │   │  - Webhooks             │
│  - registrations        │   │                         │
│  - app_settings         │   │                         │
│  - sessions             │   │                         │
└─────────────────────────┘   └─────────────────────────┘
```

---

## Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 | UI framework |
| TypeScript | Type safety |
| Vite | Build tool & dev server |
| Tailwind CSS | Utility-first styling |
| shadcn/ui | Component library |
| TanStack Query | Server state management |
| Wouter | Client-side routing |
| React Hook Form | Form management |
| Zod | Validation |

### Backend
| Technology | Purpose |
|------------|---------|
| Express.js | HTTP server |
| TypeScript | Type safety |
| Drizzle ORM | Database operations |
| Zod | Request validation |

### Database
| Technology | Purpose |
|------------|---------|
| PostgreSQL | Primary database |
| Neon | Serverless Postgres |
| Drizzle Kit | Migrations |

### Authentication
| Technology | Purpose |
|------------|---------|
| Replit Auth | OIDC authentication |
| Express Session | Session management |
| Connect-pg-simple | Session store |

### Payments
| Technology | Purpose |
|------------|---------|
| Stripe | Payment processing |
| Stripe Webhooks | Payment events |

---

## Directory Structure

```
project/
├── client/
│   └── src/
│       ├── components/
│       │   ├── ui/              # shadcn components
│       │   ├── theme-provider.tsx
│       │   ├── theme-toggle.tsx
│       │   ├── public-header.tsx
│       │   ├── public-footer.tsx
│       │   ├── public-layout.tsx
│       │   ├── console-sidebar.tsx
│       │   ├── console-layout.tsx
│       │   └── protected-route.tsx
│       ├── pages/
│       │   ├── home.tsx
│       │   ├── education.tsx
│       │   ├── webinars.tsx
│       │   ├── webinar-detail.tsx
│       │   ├── registration-success.tsx
│       │   ├── dashboard.tsx
│       │   ├── account/         # Customer portal
│       │   │   ├── index.tsx
│       │   │   └── settings.tsx
│       │   └── console/         # Admin console (lazy-loaded)
│       │       ├── index.tsx
│       │       ├── users.tsx
│       │       ├── webinars.tsx
│       │       ├── settings.tsx
│       │       └── app-setup.tsx
│       ├── hooks/
│       │   ├── use-auth.ts
│       │   └── use-toast.ts
│       └── lib/
│           ├── queryClient.ts
│           └── auth-utils.ts
├── server/
│   ├── index.ts
│   ├── routes.ts
│   ├── storage.ts
│   ├── db.ts
│   ├── stripeClient.ts
│   ├── webhookHandlers.ts
│   └── replit_integrations/
│       └── auth/
├── shared/
│   ├── schema.ts
│   └── models/
│       └── auth.ts
└── project_doc/                 # This documentation
```

---

## Security Architecture

### Frontend Security

```
┌────────────────────────────────────────────────────────┐
│                    App.tsx (Router)                     │
├────────────────────────────────────────────────────────┤
│                                                         │
│  Public Routes (No Guard)                               │
│  ├── /                                                  │
│  ├── /education                                         │
│  ├── /webinars                                          │
│  └── /webinars/:id                                      │
│                                                         │
│  Authenticated Routes (ProtectedRoute)                  │
│  ├── /account/*                                         │
│  └── /dashboard                                         │
│                                                         │
│  Admin Routes (ProtectedRoute + Lazy Loading)           │
│  └── /console/*  ──────► React.lazy()                   │
│       │                  Only loads if admin            │
│       ├── /console                                      │
│       ├── /console/users                                │
│       ├── /console/webinars                             │
│       ├── /console/settings                             │
│       └── /console/app-setup                            │
│                                                         │
└────────────────────────────────────────────────────────┘
```

### Backend Security

```
Request ──► Middleware Stack ──► Route Handler

Middleware Chain:
┌─────────────────────────────────────────────────────┐
│ 1. Session Middleware (express-session)             │
│    └── Validates session cookie                     │
├─────────────────────────────────────────────────────┤
│ 2. isAuthenticated (for protected routes)           │
│    └── Checks req.session.userId exists             │
├─────────────────────────────────────────────────────┤
│ 3. checkUserActive (for authenticated routes)       │
│    └── Verifies user.isActive === true              │
├─────────────────────────────────────────────────────┤
│ 4. isAdmin (for admin routes)                       │
│    └── Checks user.role === "ADMIN"                 │
└─────────────────────────────────────────────────────┘
```

---

## Data Flow

### Registration Flow

```
User                    Frontend                 Backend                  Stripe
 │                         │                        │                       │
 │  Fill Form              │                        │                       │
 ├────────────────────────►│                        │                       │
 │                         │  POST /api/registrations                       │
 │                         ├───────────────────────►│                       │
 │                         │                        │  Create Registration  │
 │                         │                        ├──────────────────────►│
 │                         │                        │  Checkout Session URL │
 │                         │◄───────────────────────┤◄──────────────────────┤
 │  Redirect to Stripe     │                        │                       │
 │◄────────────────────────┤                        │                       │
 │                         │                        │                       │
 │  Complete Payment       │                        │                       │
 ├────────────────────────────────────────────────────────────────────────►│
 │                         │                        │  Webhook: payment     │
 │                         │                        │◄──────────────────────┤
 │                         │                        │  Update Registration  │
 │  Redirect to Success    │                        │                       │
 │◄────────────────────────────────────────────────────────────────────────┤
 │                         │                        │                       │
```

---

## Performance Optimizations

1. **Code Splitting**: Console routes are lazy-loaded
2. **Query Caching**: TanStack Query caches API responses
3. **Optimistic Updates**: UI updates before server confirmation
4. **Bundle Optimization**: Vite tree-shaking and minification
5. **Database Indexing**: Optimized queries with Drizzle
