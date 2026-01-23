# Database Schema Documentation

## Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           DATABASE SCHEMA                                    │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────┐          ┌──────────────────────────┐
│         users            │          │      user_profiles       │
│    (Replit Auth)         │          │                          │
├──────────────────────────┤          ├──────────────────────────┤
│ id          VARCHAR PK   │◄────────►│ id             VARCHAR PK│
│ email       VARCHAR      │    1:1   │ userId         VARCHAR FK│
│ firstName   VARCHAR      │          │ role           ENUM      │
│ lastName    VARCHAR      │          │ phone          VARCHAR   │
│ profileImageUrl VARCHAR  │          │ stripeCustomerId VARCHAR │
│ createdAt   TIMESTAMP    │          │ isActive       BOOLEAN   │
│ updatedAt   TIMESTAMP    │          │ notes          TEXT      │
└──────────────────────────┘          │ emailNotifications BOOL  │
                                      │ reminderNotifications BOL│
                                      │ marketingEmails BOOLEAN  │
                                      │ createdAt      TIMESTAMP │
                                      │ updatedAt      TIMESTAMP │
                                      └──────────────────────────┘
                                                   │
                                                   │ userId
                                                   │
                                                   ▼
┌──────────────────────────┐          ┌──────────────────────────┐
│        webinars          │          │      registrations       │
├──────────────────────────┤          ├──────────────────────────┤
│ id             VARCHAR PK│◄────────►│ id             VARCHAR PK│
│ title          VARCHAR   │    1:N   │ webinarId      VARCHAR FK│
│ description    TEXT      │          │ userId         VARCHAR   │
│ content        TEXT      │          │ name           VARCHAR   │
│ date           TIMESTAMP │          │ email          VARCHAR   │
│ duration       INTEGER   │          │ phone          VARCHAR   │
│ isFree         BOOLEAN   │          │ status         ENUM      │
│ price          INTEGER   │          │ stripeSessionId VARCHAR  │
│ stripePriceId  VARCHAR   │          │ stripePaymentIntentId VAR│
│ stripeProductId VARCHAR  │          │ calendarInviteSent BOOL  │
│ meetingUrl     VARCHAR   │          │ emailConfirmationSent BOL│
│ meetingPassword VARCHAR  │          │ createdAt      TIMESTAMP │
│ isVisible      BOOLEAN   │          │ updatedAt      TIMESTAMP │
│ maxAttendees   INTEGER   │          └──────────────────────────┘
│ imageUrl       VARCHAR   │
│ createdAt      TIMESTAMP │
│ updatedAt      TIMESTAMP │
└──────────────────────────┘

┌──────────────────────────┐          ┌──────────────────────────┐
│       app_settings       │          │        sessions          │
├──────────────────────────┤          ├──────────────────────────┤
│ id             VARCHAR PK│          │ sid            VARCHAR PK│
│ key            VARCHAR UQ│          │ sess           JSONB     │
│ value          TEXT      │          │ expire         TIMESTAMP │
│ description    TEXT      │          └──────────────────────────┘
│ category       VARCHAR   │
│ updatedAt      TIMESTAMP │
│ updatedBy      VARCHAR   │
└──────────────────────────┘
```

---

## Table Definitions

### users (Managed by Replit Auth)

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | VARCHAR | PRIMARY KEY | Unique user identifier from Replit |
| email | VARCHAR | NOT NULL | User's email address |
| firstName | VARCHAR | | User's first name |
| lastName | VARCHAR | | User's last name |
| profileImageUrl | VARCHAR | | URL to profile image |
| createdAt | TIMESTAMP | DEFAULT NOW() | Account creation time |
| updatedAt | TIMESTAMP | DEFAULT NOW() | Last update time |

### user_profiles

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | VARCHAR | PRIMARY KEY, UUID | Auto-generated UUID |
| userId | VARCHAR | UNIQUE, NOT NULL | FK to users.id |
| role | ENUM | DEFAULT 'CUSTOMER' | CUSTOMER or ADMIN |
| phone | VARCHAR(20) | | Contact phone number |
| stripeCustomerId | VARCHAR | | Stripe customer reference |
| isActive | BOOLEAN | DEFAULT true | Account active status |
| notes | TEXT | | Admin notes about user |
| emailNotifications | BOOLEAN | DEFAULT true | Email preference |
| reminderNotifications | BOOLEAN | DEFAULT true | Reminder preference |
| marketingEmails | BOOLEAN | DEFAULT false | Marketing opt-in |
| createdAt | TIMESTAMP | DEFAULT NOW() | Profile creation time |
| updatedAt | TIMESTAMP | DEFAULT NOW() | Last update time |

### webinars

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | VARCHAR | PRIMARY KEY, UUID | Auto-generated UUID |
| title | VARCHAR(255) | NOT NULL | Webinar title |
| description | TEXT | | Short description |
| content | TEXT | | Full content/rich text |
| date | TIMESTAMP | NOT NULL | Scheduled date/time |
| duration | INTEGER | DEFAULT 60 | Duration in minutes |
| isFree | BOOLEAN | DEFAULT true | Free or paid flag |
| price | INTEGER | DEFAULT 0 | Price in cents |
| stripePriceId | VARCHAR | | Stripe price reference |
| stripeProductId | VARCHAR | | Stripe product reference |
| meetingUrl | VARCHAR | | Video meeting link |
| meetingPassword | VARCHAR | | Meeting access password |
| isVisible | BOOLEAN | DEFAULT true | Public visibility |
| maxAttendees | INTEGER | | Capacity limit |
| imageUrl | VARCHAR | | Featured image URL |
| createdAt | TIMESTAMP | DEFAULT NOW() | Creation time |
| updatedAt | TIMESTAMP | DEFAULT NOW() | Last update time |

### registrations

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | VARCHAR | PRIMARY KEY, UUID | Auto-generated UUID |
| webinarId | VARCHAR | NOT NULL, FK | Reference to webinars.id |
| userId | VARCHAR | | Reference to users.id (optional) |
| name | VARCHAR(255) | NOT NULL | Registrant's name |
| email | VARCHAR(255) | NOT NULL | Registrant's email |
| phone | VARCHAR(20) | | Contact phone |
| status | ENUM | DEFAULT 'PENDING' | Registration status |
| stripeSessionId | VARCHAR | | Stripe checkout session |
| stripePaymentIntentId | VARCHAR | | Stripe payment intent |
| calendarInviteSent | BOOLEAN | DEFAULT false | Calendar invite sent flag |
| emailConfirmationSent | BOOLEAN | DEFAULT false | Confirmation email sent |
| createdAt | TIMESTAMP | DEFAULT NOW() | Registration time |
| updatedAt | TIMESTAMP | DEFAULT NOW() | Last update time |

### app_settings

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | VARCHAR | PRIMARY KEY, UUID | Auto-generated UUID |
| key | VARCHAR(100) | UNIQUE, NOT NULL | Setting key name |
| value | TEXT | | Setting value |
| description | TEXT | | Human-readable description |
| category | VARCHAR(50) | DEFAULT 'general' | Setting category |
| updatedAt | TIMESTAMP | DEFAULT NOW() | Last update time |
| updatedBy | VARCHAR | | User who last updated |

### sessions

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| sid | VARCHAR | PRIMARY KEY | Session ID |
| sess | JSONB | NOT NULL | Session data |
| expire | TIMESTAMP | NOT NULL | Expiration time |

---

## Enums

### user_role
```sql
CREATE TYPE user_role AS ENUM ('CUSTOMER', 'ADMIN');
```

### registration_status
```sql
CREATE TYPE registration_status AS ENUM (
  'PENDING',
  'CONFIRMED', 
  'CANCELLED',
  'PAYMENT_PENDING',
  'PAID'
);
```

---

## Indexes

| Table | Column(s) | Type | Purpose |
|-------|-----------|------|---------|
| user_profiles | userId | UNIQUE | Fast user lookup |
| app_settings | key | UNIQUE | Fast setting lookup |
| registrations | webinarId | INDEX | Fast webinar registrations |
| registrations | userId | INDEX | Fast user registrations |
| registrations | email | INDEX | Email-based lookup |
| sessions | expire | INDEX | Session cleanup |

---

## Relationships

| Relationship | Type | Description |
|--------------|------|-------------|
| users → user_profiles | 1:1 | Each user has one profile |
| webinars → registrations | 1:N | A webinar has many registrations |
| users → registrations | 1:N | A user can have many registrations |

---

## Default Settings

The app_settings table is seeded with:

| Key | Default Value | Category | Description |
|-----|---------------|----------|-------------|
| timezone | America/New_York | regional | Application timezone |
| dateFormat | MM/DD/YYYY | regional | Date display format |
| timeFormat | 12h | regional | Time display format |
| currency | USD | regional | Default currency |
