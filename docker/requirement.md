Product Requirements Document (PRD)
Estate Webinar Management App
4
1. 📌 Product Overview

Product Name: Estate Webinar App
Purpose:
Enable estate-related businesses (charity / education / advisory) to:

Schedule free or paid webinars

Publish webinars on a static React website

Allow users to register & pay

Automatically send email confirmations with meeting details

Tech Stack (Intentional Choice):

Frontend: React.js (static build)

Backend / Orchestration: n8n (self-hosted)

Database: PostgreSQL

Payments: Stripe

Meetings: Google Meet / Google Calendar

Email: SMTP (SES / SendGrid / Gmail)

Hosting: Proxmox / VPS / Cloud

2. 🎯 Goals & Non-Goals
Goals

No traditional backend (Node/Spring) required

Low-cost, scalable automation

Admin-friendly webinar management

Seamless customer experience

Non-Goals

Multi-tenant admin dashboards

User-created workflows

Marketplace / SaaS resale

3. 👥 User Roles
1️⃣ Admin

Creates webinars

Chooses Free / Paid

Schedules Google Meet

Manages attendees

2️⃣ Customer

Views webinars

Registers

Pays (if required)

Receives meeting details via email

4. 🔄 High-Level Architecture
React Static Website
   |
   | (Webhook API)
   v
n8n Workflows
   |
   +--> PostgreSQL
   +--> Stripe
   +--> Google Calendar / Meet
   +--> Email Service

5. 🧑‍💼 Admin Flow (Detailed)
5.1 Schedule Webinar

Trigger: Admin submits webinar form (internal page or n8n UI)

Inputs:

Title

Description

Date & Time

Duration

Type: Free / Paid

Price (if paid)

Google Account

Process (n8n):

Create Google Calendar event

Generate Google Meet link

Save webinar in PostgreSQL

Database Table: webinars

id
title
description
start_time
end_time
is_paid
price
meet_link
calendar_event_id
created_at

5.2 Publish Webinar to Website

Flow:

React app calls n8n GET /webinars

n8n fetches upcoming webinars from Postgres

Returns JSON (cached-friendly)

Result:
Static site shows real-time webinar list

6. 👤 Customer Flow (Free Webinar)
6.1 Registration

Inputs:

Name

Email

Process (n8n):

Validate webinar (free)

Store attendee in DB

Send confirmation email

Database Table: registrations

id
webinar_id
name
email
payment_status (FREE)
created_at

6.2 Email Sent (Free)

Email Content:

Webinar title

Date & time

Google Meet link

Calendar invite (optional)

7. 💳 Customer Flow (Paid Webinar)
7.1 Registration → Payment

Flow:

User submits form

n8n creates Stripe Checkout Session

User redirected to Stripe

7.2 Payment Success (Stripe Webhook)

Trigger: Stripe payment_intent.succeeded

Process (n8n):

Verify payment

Save registration

Send meeting details email

Database Update:

payment_status = PAID
stripe_payment_id

7.3 Email Sent (Paid)

Email Includes:

Payment confirmation

Invoice link

Webinar details

Google Meet link

8. 📧 Email Templates (Requirement)
Free Webinar Email

Subject: You're Registered – {{Webinar Title}}

Body:

Greeting

Webinar details

Meet link

Join instructions

Paid Webinar Email

Subject: Payment Confirmed – {{Webinar Title}}

Body:

Receipt confirmation

Webinar access

Support contact

9. 🔐 Security & Compliance

Webhooks secured via secret tokens

Stripe signatures verified

No sensitive data stored in frontend

Email rate-limiting

GDPR-friendly (data deletion flow)

10. 🚀 Future Enhancements (Optional)

Reminder emails (24h / 1h before)

Webinar capacity limits

Admin dashboard UI

PDF ticket attachment

WhatsApp / SMS reminders

11. ✅ Why This Design Works Well

✔ No backend code maintenance
✔ n8n handles logic + retries
✔ React stays static & fast
✔ Free to self-host
✔ Scales cleanly

If you want, next I can:

📌 Convert this PRD into workflow diagrams

🐳 Provide Docker Compose (n8n + Postgres)

🔄 Design exact n8n workflows (node-by-node)

🧪 Provide API contract JSON

📧 Draft email HTML templates

Just tell me what you want next 👍