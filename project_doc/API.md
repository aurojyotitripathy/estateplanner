# API Documentation

## Overview

This document describes all API endpoints for the Estate Planning Education & Webinar Platform.

**Base URL:** `/api`

---

## Authentication

All authenticated endpoints require a valid session cookie. The session is established through Replit Auth (OIDC).

### Auth Endpoints

#### Start Login Flow
```
GET /api/login
```
Redirects user to Replit Auth login page.

**Response:** 302 Redirect to OIDC provider

---

#### Logout
```
GET /api/logout
```
Destroys the current session and logs out the user.

**Response:** 302 Redirect to home page

---

#### Get Current User
```
GET /api/auth/user
```
Returns the currently authenticated user.

**Response:**
```json
{
  "id": "user_123",
  "email": "john@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "profileImageUrl": "https://..."
}
```

**Status Codes:**
- `200` - Success
- `401` - Not authenticated

---

## Public Endpoints

### Webinars

#### List Visible Webinars
```
GET /api/webinars
```
Returns all publicly visible webinars.

**Response:**
```json
[
  {
    "id": "webinar_abc",
    "title": "Estate Planning 101",
    "description": "Learn the basics...",
    "date": "2024-01-25T14:00:00Z",
    "duration": 60,
    "isFree": true,
    "price": 0,
    "isVisible": true,
    "imageUrl": "https://..."
  }
]
```

---

#### Get Webinar Details
```
GET /api/webinars/:id
```
Returns details for a specific webinar.

**Parameters:**
- `id` (path) - Webinar ID

**Response:**
```json
{
  "id": "webinar_abc",
  "title": "Estate Planning 101",
  "description": "Learn the basics...",
  "content": "<p>Full rich text content...</p>",
  "date": "2024-01-25T14:00:00Z",
  "duration": 60,
  "isFree": true,
  "price": 0,
  "meetingUrl": null,
  "isVisible": true,
  "maxAttendees": 100,
  "imageUrl": "https://..."
}
```

**Status Codes:**
- `200` - Success
- `404` - Webinar not found

---

### Registrations

#### Create Registration
```
POST /api/registrations
```
Registers a user for a webinar. Requires authentication.

**Request Body:**
```json
{
  "webinarId": "webinar_abc",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890"
}
```

**Response (Free Webinar):**
```json
{
  "id": "reg_xyz",
  "status": "CONFIRMED",
  "webinarId": "webinar_abc"
}
```

**Response (Paid Webinar):**
```json
{
  "id": "reg_xyz",
  "status": "PAYMENT_PENDING",
  "checkoutUrl": "https://checkout.stripe.com/..."
}
```

**Status Codes:**
- `201` - Created
- `400` - Validation error
- `401` - Not authenticated
- `403` - User deactivated
- `404` - Webinar not found

---

#### Get Registration Details
```
GET /api/registrations/:id
```
Returns details for a specific registration.

**Parameters:**
- `id` (path) - Registration ID

**Response:**
```json
{
  "id": "reg_xyz",
  "name": "John Doe",
  "email": "john@example.com",
  "status": "CONFIRMED",
  "createdAt": "2024-01-20T10:00:00Z",
  "webinar": {
    "id": "webinar_abc",
    "title": "Estate Planning 101",
    "date": "2024-01-25T14:00:00Z",
    "meetingUrl": "https://zoom.us/..."
  }
}
```

---

## Authenticated Endpoints

### Profile

#### Get User Profile
```
GET /api/profile
```
Returns the authenticated user's profile with extended information.

**Response:**
```json
{
  "id": "user_123",
  "email": "john@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "profileImageUrl": "https://...",
  "role": "CUSTOMER",
  "phone": "+1234567890",
  "isActive": true,
  "emailNotifications": true,
  "reminderNotifications": true,
  "marketingEmails": false
}
```

---

#### Update Profile
```
PATCH /api/profile
```
Updates the authenticated user's profile.

**Request Body:**
```json
{
  "phone": "+1234567890",
  "emailNotifications": true,
  "reminderNotifications": true,
  "marketingEmails": false
}
```

**Response:**
```json
{
  "success": true,
  "profile": { ... }
}
```

---

### Customer Registrations

#### Get User's Registrations
```
GET /api/customer/registrations
```
Returns all registrations for the authenticated user.

**Response:**
```json
[
  {
    "id": "reg_xyz",
    "status": "CONFIRMED",
    "createdAt": "2024-01-20T10:00:00Z",
    "webinar": {
      "id": "webinar_abc",
      "title": "Estate Planning 101",
      "date": "2024-01-25T14:00:00Z"
    }
  }
]
```

---

## Admin Endpoints

All admin endpoints require:
1. Authentication (`isAuthenticated` middleware)
2. Active user status (`checkUserActive` middleware)
3. Admin role (`isAdmin` middleware)

### Dashboard

#### Get Dashboard Statistics
```
GET /api/admin/stats
```
Returns platform statistics for the admin dashboard.

**Response:**
```json
{
  "totalUsers": 156,
  "totalWebinars": 12,
  "upcomingWebinars": 3,
  "totalRegistrations": 89
}
```

---

### User Management

#### List Users
```
GET /api/admin/users
```
Returns paginated list of users with search capability.

**Query Parameters:**
- `search` (optional) - Search by name or email
- `page` (optional, default: 1) - Page number
- `limit` (optional, default: 10) - Items per page

**Response:**
```json
{
  "users": [
    {
      "id": "user_123",
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "CUSTOMER",
      "isActive": true,
      "phone": "+1234567890",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "total": 156,
  "page": 1,
  "limit": 10,
  "totalPages": 16
}
```

---

#### Update User Role
```
PATCH /api/admin/users/:id/role
```
Updates a user's role.

**Parameters:**
- `id` (path) - User ID

**Request Body:**
```json
{
  "role": "ADMIN"
}
```

**Response:**
```json
{
  "success": true
}
```

---

#### Toggle User Status
```
PATCH /api/admin/users/:id/status
```
Activates or deactivates a user account.

**Parameters:**
- `id` (path) - User ID

**Request Body:**
```json
{
  "isActive": false
}
```

**Response:**
```json
{
  "success": true
}
```

---

#### Update User Details
```
PATCH /api/admin/users/:id
```
Updates user profile details (phone, notes).

**Parameters:**
- `id` (path) - User ID

**Request Body:**
```json
{
  "phone": "+1234567890",
  "notes": "VIP customer"
}
```

---

#### Get User Registration History
```
GET /api/admin/users/:id/registrations
```
Returns all registrations for a specific user.

**Parameters:**
- `id` (path) - User ID

**Response:**
```json
[
  {
    "id": "reg_xyz",
    "status": "CONFIRMED",
    "createdAt": "2024-01-20T10:00:00Z",
    "webinar": {
      "id": "webinar_abc",
      "title": "Estate Planning 101"
    }
  }
]
```

---

### Webinar Management

#### List All Webinars
```
GET /api/admin/webinars
```
Returns all webinars (including hidden ones).

**Response:**
```json
[
  {
    "id": "webinar_abc",
    "title": "Estate Planning 101",
    "date": "2024-01-25T14:00:00Z",
    "isFree": true,
    "price": 0,
    "isVisible": true,
    "registrationCount": 24
  }
]
```

---

#### Create Webinar
```
POST /api/admin/webinars
```
Creates a new webinar.

**Request Body:**
```json
{
  "title": "New Webinar",
  "description": "Short description",
  "content": "<p>Full content...</p>",
  "date": "2024-02-15T14:00:00Z",
  "duration": 60,
  "isFree": false,
  "price": 4900,
  "meetingUrl": "https://zoom.us/...",
  "meetingPassword": "abc123",
  "isVisible": true,
  "maxAttendees": 100
}
```

**Response:**
```json
{
  "id": "webinar_new",
  "title": "New Webinar",
  ...
}
```

---

#### Update Webinar
```
PATCH /api/admin/webinars/:id
```
Updates an existing webinar.

**Parameters:**
- `id` (path) - Webinar ID

**Request Body:** (partial update)
```json
{
  "title": "Updated Title",
  "isVisible": false
}
```

---

#### Delete Webinar
```
DELETE /api/admin/webinars/:id
```
Deletes a webinar.

**Parameters:**
- `id` (path) - Webinar ID

**Response:**
```json
{
  "success": true
}
```

---

### App Settings

#### Get App Settings
```
GET /api/admin/settings
```
Returns all application settings.

**Response:**
```json
{
  "timezone": "America/New_York",
  "dateFormat": "MM/DD/YYYY",
  "timeFormat": "12h",
  "currency": "USD"
}
```

---

#### Update App Settings
```
PATCH /api/admin/settings
```
Updates application settings.

**Request Body:**
```json
{
  "settings": {
    "timezone": "America/Los_Angeles",
    "dateFormat": "DD/MM/YYYY"
  }
}
```

---

#### Get Integration Status
```
GET /api/admin/integrations-status
```
Returns the status of external integrations.

**Response:**
```json
{
  "stripe": true,
  "google": true,
  "database": true,
  "email": false
}
```

---

## Webhooks

### Stripe Webhook
```
POST /api/webhooks/stripe
```
Handles Stripe payment events.

**Handled Events:**
- `checkout.session.completed` - Payment successful
- `payment_intent.succeeded` - Payment confirmed
- `payment_intent.payment_failed` - Payment failed

---

## Error Responses

All error responses follow this format:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": { ... }
}
```

### Common Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request - Validation error |
| 401 | Unauthorized - Not authenticated |
| 403 | Forbidden - Not authorized or deactivated |
| 404 | Not Found |
| 500 | Internal Server Error |
