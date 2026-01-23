# Estate Planning Education & Webinar Platform

## Project Documentation

This folder contains comprehensive documentation for the Estate Planning Education & Webinar Platform.

## Table of Contents

1. [Overview](#overview)
2. [Documentation Files](#documentation-files)
3. [Quick Start](#quick-start)

## Overview

A production-ready web application designed to educate users about estate planning and enable registration for free and paid webinars. The platform features distinct customer and admin experiences with role-based access control.

**Primary Value Proposition:** Learn Estate Planning Before You Buy

## Documentation Files

| Document | Description |
|----------|-------------|
| [FEATURES.md](./FEATURES.md) | Complete feature list and functionality |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System architecture and tech stack |
| [SCHEMA.md](./SCHEMA.md) | Database schema diagram and relationships |
| [WIREFRAMES.md](./WIREFRAMES.md) | UI wireframes for all pages |
| [API.md](./API.md) | API endpoints documentation |
| [USER_FLOWS.md](./USER_FLOWS.md) | User journey flows |
| [SECURITY.md](./SECURITY.md) | Security implementation details |

## Quick Start

```bash
# Install dependencies
npm install

# Push database schema
npm run db:push

# Start development server
npm run dev
```

The application will be available at `http://localhost:5000`

## Key URLs

| Route | Description |
|-------|-------------|
| `/` | Home page |
| `/education` | Educational content |
| `/webinars` | Webinar listings |
| `/dashboard` | Role-based redirect |
| `/account` | Customer portal |
| `/console` | Management console (admin only) |
