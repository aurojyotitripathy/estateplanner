# Features Documentation

## Overview

Complete feature breakdown for the Estate Planning Education & Webinar Platform.

---

## Public Features

### 1. Landing Page (Home)
- Hero section with compelling CTA
- Value proposition highlights
- Featured webinars preview
- Trust indicators and testimonials
- Quick navigation to education and webinars

### 2. Education Center
- Estate planning fundamentals
- Will vs Trust comparison charts
- Interactive learning modules
- Glossary of legal terms
- FAQ section

### 3. Webinar Catalog
- Dynamic webinar listings
- Free/Paid badges and pricing
- Date and time display
- Webinar descriptions
- Registration CTAs
- Search and filter capabilities

### 4. Webinar Detail & Registration
- Full webinar description with rich content
- Speaker information
- Registration form with validation
- Stripe checkout for paid webinars
- Calendar integration options
- Social sharing

---

## Customer Portal (/account)

### 1. Dashboard
- Upcoming webinar registrations
- Past webinar history
- Quick access to settings
- Registration status indicators

### 2. Registration Management
- View all registrations
- Upcoming vs past webinars
- Registration details
- Meeting links access
- Calendar download

### 3. Profile Settings
- Personal information management
- Phone number
- Notification preferences:
  - Email notifications
  - Reminder notifications
  - Marketing emails
- Password/security settings
- Account actions

---

## Management Console (/console)

### 1. Dashboard
- Platform statistics overview:
  - Total users count
  - Total webinars
  - Upcoming webinars
  - Total registrations
- Recent registrations table
- Upcoming webinars list
- Quick action buttons

### 2. User Management
- Paginated user list
- Search functionality
- User details:
  - Name and email
  - Phone number
  - Registration date
  - Role badge
  - Active status
- Actions:
  - Role assignment (Customer/Admin)
  - Toggle active status
  - View registration history
  - Add admin notes
- User detail dialog with full history

### 3. Webinar Management
- Full CRUD operations
- Webinar form fields:
  - Title
  - Description (rich text)
  - Content
  - Date and time
  - Duration
  - Pricing (free/paid)
  - Price amount
  - Stripe integration
  - Meeting URL and password
  - Visibility toggle
  - Maximum attendees
  - Featured image
- Delete confirmation
- Visibility controls

### 4. Admin Settings
- Admin profile management
- Security settings
- Notification preferences

### 5. App Setup (Developer Settings)
- Regional Configuration:
  - Timezone selection
  - Date format
  - Time format
  - Currency
- Integration Status:
  - Stripe connection status
  - Google Auth status
  - Database connection
  - Email service
- Feature toggles
- System health indicators

---

## Authentication & Security

### Authentication Methods
- Replit Auth (OpenID Connect)
- Google OAuth support
- Session management

### Security Features
- Role-based access control (RBAC)
- Lazy-loaded admin routes
- Protected route guards
- User deactivation support
- Active status enforcement
- Secure session handling

---

## Payment Integration

### Stripe Integration
- Checkout sessions for paid webinars
- Webhook handling for payment confirmation
- Price and product sync
- Payment status tracking
- Refund capabilities

### Payment Flow
1. User selects paid webinar
2. Clicks "Register" button
3. Fills registration form
4. Redirected to Stripe Checkout
5. Completes payment
6. Webhook confirms payment
7. Registration status updated
8. Confirmation email sent
9. Success page displayed

---

## Notifications

### Email Notifications
- Registration confirmation
- Webinar reminders
- Payment receipts
- Account updates

### User Preferences
- Enable/disable email notifications
- Enable/disable reminders
- Marketing email opt-in/out

---

## Technical Features

### Performance
- Lazy loading for admin routes
- Code splitting
- Optimized bundle sizes
- Efficient API queries

### Accessibility
- WCAG compliance
- Keyboard navigation
- Screen reader support
- Dark mode support

### Responsive Design
- Mobile-first approach
- Tablet optimization
- Desktop layouts
- Consistent experience
