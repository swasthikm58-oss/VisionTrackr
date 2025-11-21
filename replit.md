# Classroom Resource Usage Tracker - Vision Edition

## Overview

A full-stack TypeScript application for managing classroom resources with real-time booking, usage tracking, and JWT-based authentication. The system enables educational institutions to efficiently track and manage resources like projectors, laptops, lab equipment, and rooms with automatic conflict detection and usage analytics. Built with a modern React frontend and Express backend, the application features role-based access control (Admin, Teacher, Student) and includes placeholder endpoints for future computer vision integration.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Core Framework**: React 18 with TypeScript, using functional components and hooks pattern throughout.

**Routing**: Wouter for lightweight client-side routing. The application implements protected and public route wrappers that check authentication state before rendering components.

**State Management**: TanStack Query v5 handles all server state, caching, and data synchronization. Local authentication state is managed through a custom AuthContext provider that persists tokens and user data to localStorage.

**UI Component Strategy**: Built on Shadcn/ui component library with Radix UI primitives. Components follow a Material Design aesthetic with custom theming via CSS variables. The design system uses Tailwind CSS with custom spacing primitives (2, 4, 6, 8, 12 units) and a defined color palette for resource status indicators (available/green, in-use/amber, booked/red, maintenance/blue).

**Form Handling**: React Hook Form with Zod validation schemas for type-safe form validation matching backend schema definitions.

### Backend Architecture

**Framework**: Express.js server with TypeScript, structured around RESTful API endpoints.

**Database Layer**: PostgreSQL accessed through Drizzle ORM with type-safe queries. The database schema defines six main entities: users, rooms, resources, bookings, usage logs, and reports, with proper foreign key relationships.

**Authentication Flow**: JWT-based authentication with bcryptjs for password hashing. The middleware extracts tokens from Authorization headers, verifies them, and attaches user data to requests. Tokens expire after 7 days.

**API Structure**: Routes organized by domain (auth, resources, bookings, usage, stats) with middleware-based authentication protection. The storage layer abstracts database operations into a consistent interface pattern.

**Validation**: Shared Zod schemas between frontend and backend ensure consistent validation rules. Database schema definitions use Drizzle's schema builder with PostgreSQL-specific enums.

### Data Storage

**Primary Database**: PostgreSQL (auto-provisioned on Replit, configurable via DATABASE_URL environment variable).

**ORM**: Drizzle ORM with migrations stored in `/migrations` directory. The schema defines enums for user roles, resource types, resource status, and booking status.

**Session Management**: Stateless JWT tokens stored client-side, with token refresh handled through the 7-day expiration window.

### Authentication & Authorization

**Authentication Method**: JWT tokens generated on login/registration and included in Authorization headers as Bearer tokens.

**Password Security**: bcryptjs with salt rounds of 10 for password hashing.

**Role-Based Access**: Three-tier role system (admin, teacher, student) defined in the database schema. Role information is embedded in JWT tokens and can be used for authorization decisions.

**Token Storage**: Tokens and user data persisted to localStorage on the client, cleared on logout.

### Design System

**Typography**: Inter as primary font (Google Fonts), with a defined scale from hero titles (text-4xl) down to timestamps (text-xs, font-mono).

**Layout System**: Container-based layout with max-width constraints (max-w-7xl for dashboard, max-w-2xl for modals, max-w-md for forms). Grid patterns use responsive breakpoints (md, lg) for adaptive layouts.

**Component Patterns**: Material Design influence with card-based UI, elevated surfaces using custom shadow utilities, and consistent spacing through Tailwind's spacing scale.

**Color System**: CSS custom properties for theming with light/dark mode support. Status colors are hardcoded HSL values for semantic meaning (resource availability states).

## External Dependencies

### Third-Party Services

**Database**: PostgreSQL database (Neon serverless in production, provisioned via Replit)

**WebSocket**: Uses `ws` package for Neon database connections

### Key NPM Packages

**Frontend Core**:
- React 18 (UI framework)
- Wouter (routing)
- TanStack Query v5 (data fetching/caching)
- date-fns (date manipulation)

**UI Components**:
- Radix UI primitives (18+ component packages)
- Shadcn/ui (component patterns)
- Tailwind CSS (styling)
- Lucide React (icons)

**Forms & Validation**:
- React Hook Form
- Zod (schema validation)
- @hookform/resolvers (Zod integration)

**Backend Core**:
- Express (server framework)
- Drizzle ORM (database access)
- @neondatabase/serverless (Postgres client)

**Security**:
- jsonwebtoken (JWT generation/verification)
- bcryptjs (password hashing)

**Build Tools**:
- Vite (frontend bundler)
- esbuild (backend bundler)
- TypeScript compiler
- Replit-specific Vite plugins (dev banner, cartographer, runtime error overlay)

### API Endpoints Structure

The application exposes RESTful endpoints under `/api`:
- `/api/auth/*` - Registration, login
- `/api/resources/*` - Resource CRUD operations
- `/api/bookings/*` - Booking management with conflict detection
- `/api/usage/*` - Usage session tracking
- `/api/stats/*` - Dashboard statistics
- Placeholder CV detection endpoints for future integration