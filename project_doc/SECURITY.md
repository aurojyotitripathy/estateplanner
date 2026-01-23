# Security Documentation

## Overview

This document describes the security architecture and best practices implemented in the Estate Planning Education & Webinar Platform.

---

## Security Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          SECURITY LAYERS                                     │
└─────────────────────────────────────────────────────────────────────────────┘

                    ┌─────────────────────────────────────┐
                    │           FRONTEND LAYER            │
                    │                                     │
                    │  • Lazy Loading (code splitting)    │
                    │  • ProtectedRoute guards            │
                    │  • Role-based UI rendering          │
                    │  • Session validation               │
                    └──────────────────┬──────────────────┘
                                       │
                                       ▼
                    ┌─────────────────────────────────────┐
                    │          API GATEWAY LAYER          │
                    │                                     │
                    │  • Rate limiting                    │
                    │  • Request validation               │
                    │  • CORS configuration               │
                    └──────────────────┬──────────────────┘
                                       │
                                       ▼
                    ┌─────────────────────────────────────┐
                    │         MIDDLEWARE LAYER            │
                    │                                     │
                    │  • Session verification             │
                    │  • Authentication check             │
                    │  • Role authorization               │
                    │  • Active status check              │
                    └──────────────────┬──────────────────┘
                                       │
                                       ▼
                    ┌─────────────────────────────────────┐
                    │          DATA ACCESS LAYER          │
                    │                                     │
                    │  • Parameterized queries            │
                    │  • Input sanitization               │
                    │  • Output encoding                  │
                    └─────────────────────────────────────┘
```

---

## Authentication

### Replit Auth (OpenID Connect)

The platform uses Replit Auth for authentication, which implements OAuth 2.0 / OpenID Connect.

**Flow:**

```
User ──► App ──► Replit Auth ──► App
              Login Request    Token/User Info
```

**Security Benefits:**
- No password storage
- Secure token handling
- Session management
- SSO capabilities

### Session Management

```javascript
// Session configuration
app.use(session({
  store: new pgSession({
    pool: pgPool,
    tableName: 'sessions'
  }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));
```

**Session Security Features:**
- PostgreSQL session store (secure persistence)
- HttpOnly cookies (prevents XSS access)
- Secure flag in production (HTTPS only)
- Session expiration (24 hours)
- Server-side session validation

---

## Authorization

### Role-Based Access Control (RBAC)

```
┌─────────────────────────────────────────────────────────────────┐
│                     ROLE PERMISSIONS MATRIX                      │
├────────────────────┬───────────────────┬────────────────────────┤
│     Resource       │     CUSTOMER      │        ADMIN           │
├────────────────────┼───────────────────┼────────────────────────┤
│ Public Pages       │        ✓          │          ✓             │
│ View Webinars      │        ✓          │          ✓             │
│ Register Webinars  │        ✓          │          ✓             │
│ Account Portal     │        ✓          │          ✓             │
│ View Own Profile   │        ✓          │          ✓             │
│ Edit Own Profile   │        ✓          │          ✓             │
├────────────────────┼───────────────────┼────────────────────────┤
│ Management Console │        ✗          │          ✓             │
│ View All Users     │        ✗          │          ✓             │
│ Manage User Roles  │        ✗          │          ✓             │
│ Deactivate Users   │        ✗          │          ✓             │
│ Create Webinars    │        ✗          │          ✓             │
│ Edit Webinars      │        ✗          │          ✓             │
│ Delete Webinars    │        ✗          │          ✓             │
│ App Settings       │        ✗          │          ✓             │
└────────────────────┴───────────────────┴────────────────────────┘
```

### Backend Middleware Chain

```
┌─────────────────────────────────────────────────────────────────┐
│                    MIDDLEWARE SECURITY CHAIN                     │
└─────────────────────────────────────────────────────────────────┘

Public Endpoints:
┌────────┐
│ Route  │──────────────────────────────────────────► Handler
└────────┘


Authenticated Endpoints:
┌────────┐   ┌──────────────────┐   ┌─────────────────┐
│ Route  │──►│ isAuthenticated  │──►│ checkUserActive │──► Handler
└────────┘   │ (session check)  │   │ (active check)  │
             └──────────────────┘   └─────────────────┘


Admin Endpoints:
┌────────┐   ┌──────────────────┐   ┌─────────────────┐   ┌─────────┐
│ Route  │──►│ isAuthenticated  │──►│ checkUserActive │──►│ isAdmin │──► Handler
└────────┘   │ (session check)  │   │ (active check)  │   │ (role)  │
             └──────────────────┘   └─────────────────┘   └─────────┘
```

### Middleware Implementations

```typescript
// Authentication check
function isAuthenticated(req, res, next) {
  if (!req.session?.userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  next();
}

// Active status check
async function checkUserActive(req, res, next) {
  const profile = await storage.getUserProfile(req.session.userId);
  if (!profile?.isActive) {
    return res.status(403).json({ error: "Account deactivated" });
  }
  next();
}

// Admin role check
async function isAdmin(req, res, next) {
  const profile = await storage.getUserProfile(req.session.userId);
  if (profile?.role !== "ADMIN") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
}
```

---

## Frontend Security

### Lazy Loading for Admin Code

The management console code is lazy-loaded using React.lazy(), preventing non-admin users from downloading admin-specific JavaScript bundles.

```typescript
// Console pages loaded only when needed
const ConsoleDashboard = lazy(() => import("@/pages/console"));
const ConsoleUsers = lazy(() => import("@/pages/console/users"));
const ConsoleWebinars = lazy(() => import("@/pages/console/webinars"));

// Protected route wrapper
<Route path="/console">
  <ProtectedRoute requiredRole="ADMIN">
    <Suspense fallback={<Loading />}>
      <ConsoleDashboard />
    </Suspense>
  </ProtectedRoute>
</Route>
```

**Security Benefits:**
- Admin code never downloads for non-admin users
- Smaller bundle size for regular users
- Defense in depth (frontend + backend protection)

### Protected Route Component

```typescript
function ProtectedRoute({ children, requiredRole }) {
  const { user, isLoading } = useAuth();
  const { profile } = useProfile();
  
  // Not authenticated
  if (!isLoading && !user) {
    return <Navigate to="/api/login" />;
  }
  
  // User deactivated
  if (profile && !profile.isActive) {
    return <Navigate to="/" />;
  }
  
  // Role check
  if (requiredRole && profile?.role !== requiredRole) {
    return <Navigate to="/account" />;
  }
  
  return children;
}
```

---

## Account Deactivation

### Deactivation Enforcement

```
┌─────────────────────────────────────────────────────────────────┐
│                  DEACTIVATION ENFORCEMENT POINTS                 │
└─────────────────────────────────────────────────────────────────┘

1. API Level (checkUserActive middleware)
   └── Blocks ALL authenticated requests

2. Frontend Level (ProtectedRoute)
   └── Redirects to home page

3. Registration Endpoint
   └── Blocks webinar registration

4. Profile Updates
   └── Blocks profile changes
```

### Why Deactivation Instead of Deletion

- **Data Integrity**: Preserve registration history
- **Audit Trail**: Maintain complete records
- **Reversibility**: Easy reactivation if needed
- **Compliance**: Meet data retention requirements

---

## Payment Security

### Stripe Integration

```
┌─────────────────────────────────────────────────────────────────┐
│                    STRIPE SECURITY MEASURES                      │
└─────────────────────────────────────────────────────────────────┘

1. No Card Data Storage
   └── Card details never touch our servers

2. Server-Side Checkout Creation
   └── Amount/price controlled server-side

3. Webhook Signature Verification
   └── Validates webhook authenticity

4. HTTPS Only
   └── All Stripe communication encrypted

5. Idempotency Keys
   └── Prevents duplicate charges
```

### Webhook Security

```typescript
// Webhook signature verification
const signature = req.headers['stripe-signature'];
const event = stripe.webhooks.constructEvent(
  req.body,
  signature,
  process.env.STRIPE_WEBHOOK_SECRET
);
```

---

## Data Protection

### Input Validation

All user input is validated using Zod schemas:

```typescript
const registrationSchema = z.object({
  name: z.string().min(1).max(255),
  email: z.string().email(),
  phone: z.string().optional(),
  webinarId: z.string().uuid()
});

// Validated before processing
const data = registrationSchema.parse(req.body);
```

### SQL Injection Prevention

Drizzle ORM uses parameterized queries:

```typescript
// Safe - parameterized query
const user = await db.select()
  .from(users)
  .where(eq(users.id, userId));

// NOT in codebase - raw SQL
// db.execute(`SELECT * FROM users WHERE id = '${userId}'`) 
```

### XSS Prevention

- HttpOnly cookies (session not accessible via JS)
- Content Security Policy headers
- React's built-in XSS protection
- Output encoding in templates

---

## Environment Variables

### Secret Management

```
┌─────────────────────────────────────────────────────────────────┐
│                    SECRET CLASSIFICATION                         │
├────────────────────────────────┬────────────────────────────────┤
│         Secret Name            │           Usage                │
├────────────────────────────────┼────────────────────────────────┤
│ SESSION_SECRET                 │ Session cookie signing         │
│ DATABASE_URL                   │ PostgreSQL connection          │
│ STRIPE_SECRET_KEY              │ Stripe API access              │
│ STRIPE_WEBHOOK_SECRET          │ Webhook verification           │
│ REPLIT_AUTH_*                  │ OIDC configuration             │
└────────────────────────────────┴────────────────────────────────┘
```

### Best Practices

1. **Never commit secrets** - Use environment variables
2. **Rotate regularly** - Change secrets periodically
3. **Least privilege** - Minimum required permissions
4. **Audit access** - Track who uses secrets

---

## Security Checklist

### Pre-Deployment

- [ ] All secrets in environment variables
- [ ] Session cookies set to secure in production
- [ ] HTTPS enabled
- [ ] CORS configured correctly
- [ ] Rate limiting enabled
- [ ] Error messages don't leak sensitive info
- [ ] Logging doesn't include sensitive data

### Ongoing

- [ ] Regular dependency updates
- [ ] Security audit reviews
- [ ] Access log monitoring
- [ ] Failed login attempt tracking
- [ ] Unusual activity alerts

---

## Incident Response

### If a Security Issue is Discovered

1. **Assess** - Determine scope and severity
2. **Contain** - Limit damage (disable affected features)
3. **Notify** - Inform affected users if data exposed
4. **Fix** - Patch the vulnerability
5. **Review** - Post-incident analysis
6. **Document** - Record lessons learned

### Contact

For security issues, contact the development team immediately.
