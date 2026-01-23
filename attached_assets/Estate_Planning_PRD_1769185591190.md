# Estate Planning Education & Webinar Platform
## Product Requirements & Technical Architecture Document

---

## **1. Product Overview**

### **Product Name**
Estate Planning Education & Webinar Platform

### **Purpose**
A web application (with future mobile app support) designed to:

- Educate users about estate planning before purchase decisions
- Enable registration for **free and paid webinars**
- Provide a **customer portal** for webinar history and profile management
- Provide an **admin portal** for managing users, webinars, and payments

### **Primary Value Proposition**
> **Learn Estate Planning Before You Buy**

**Primary CTA:** Attend Free Estate Planning Webinar

---

## **2. Personas & Roles**

### **Personas**

**Customer (End User)**
- Learns estate planning concepts
- Registers for webinars
- Manages webinar history and personal profile

**Admin (Internal Team)**
- Creates and manages webinars
- Manages users and roles
- Controls webinar visibility and pricing

---

### **Roles (Authorization)**

- **CUSTOMER**
- **ADMIN**
- *(Future)* STAFF / WEBINAR_HOST

> Role-based access must drive portal routing and permissions.

---

## **3. Scope**

### **In Scope (MVP)**

- Google & Email authentication
- Role-based portals (Customer vs Admin)
- Landing pages (Home, Education, Webinar Listing & Detail)
- Free & paid webinar registration (Stripe)
- Confirmation page + email + calendar invite
- Customer portal (History & Settings)
- Admin portal (User & Webinar Management)

### **Out of Scope (MVP)**

- Native mobile applications
- Live webinar hosting integrations
- Advanced marketing automation

---

## **4. User Experience Requirements**

### **4.1 Public Pages**

#### **Home Page**
- Headline: *Learn Estate Planning Before You Buy*
- Benefits list (3–5 points)
- CTA button to webinar listing
- Footer with disclaimer & contact

**Acceptance Criteria**
- CTA routes to webinar page
- Page loads under 2 seconds

---

#### **Estate Planning Education Page**
- What is estate planning
- Why it matters
- Will vs Trust comparison

---

#### **Webinar Listing & Registration**
- Dynamic listing based on admin configuration
- Webinar cards show:
  - Title, date/time, free/paid badge, price
- Registration form:
  - Name, Email, Phone
- Calendar integration:
  - Google Calendar
  - Outlook (ICS)

**Paid Flow**
- Redirect to Stripe Checkout
- Confirm via webhook
- Email + calendar invite

**Free Flow**
- Immediate confirmation
- Email + calendar invite

---

## **5. Authentication & Authorization**

- Google OAuth
- Email/password login
- Password reset & email verification
- Secure sessions using httpOnly cookies
- Role embedded in session

---

## **6. Customer Portal**

### **Webinar History**
- View upcoming & past webinars
- Resend meeting information (rate-limited)

### **Settings**
- Update profile details
- Upload profile photo
- Change password (email users)

---

## **7. Admin Portal**

### **UI Requirements**
- Sidebar-only layout
- No top navigation
- Responsive admin dashboard

---

### **User Management**
- CRUD operations
- Role assignment
- Search & server-side pagination

---

### **Webinar Management**
- Rich text editor for content
- Visibility scheduling
- Paid/free toggle with price
- Private meeting info (hidden from public)

---

## **8. Technical Architecture**

### **Tech Stack**
- **Frontend:** Next.js + TypeScript
- **Backend:** Express.js + Prisma
- **Database:** PostgreSQL
- **Payments:** Stripe
- **Email:** SendGrid / SES / Mailgun

---

### **Architecture Pattern**
**Backend-for-Frontend (BFF)**

- Browser → Next.js (SSR)
- Next.js → Express API
- Express → Postgres / Stripe / Email

---

## **9. Data Model (High Level)**

- **Users**
- **Webinars**
- **Registrations**
- *(Optional)* Audit Logs

---

## **10. Payment Flow (Stripe)**

1. User submits registration
2. Backend creates PAYMENT_PENDING record
3. Stripe Checkout session created
4. Webhook confirms payment
5. Registration marked PAID
6. Confirmation email sent

> Redirect success alone is not trusted.

---

## **11. Non‑Functional Requirements**

### **Security**
- Password hashing (bcrypt/argon2)
- CSRF protection
- Input validation
- Rich text sanitization
- Stripe webhook verification

### **Performance**
- SSR with caching
- Server-side pagination
- SEO optimization

### **Reliability**
- Email retries
- Idempotent webhook handling

---

## **12. MVP Acceptance Criteria**

### **Public**
- Landing pages functional
- Webinars dynamically listed
- Paid & free flows work end-to-end

### **Customer**
- Login & profile management
- Webinar history & resend functionality

### **Admin**
- User & webinar CRUD
- Payment configuration works

---

## **13. Delivery Phases**

### **Phase 1 (MVP)**
- Core web app
- Stripe payments
- Admin dashboard
- Email + calendar invites

### **Phase 2**
- Reminders & analytics
- CMS
- Mobile app (API reuse)
