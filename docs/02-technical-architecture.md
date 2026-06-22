# Technical Architecture — Solar Steve

## Architecture Overview

The app follows a standard Next.js App Router architecture with Supabase as the backend:

- **Client Browser** renders the Next.js React app (React 19 + Tailwind CSS v4)
- **Next.js Middleware** refreshes Supabase auth sessions on every request
- **App Router** serves pages via route groups: (auth), (dashboard), (portal)
- **Supabase** provides Auth (email/password), PostgreSQL database (18 tables with RLS), and Storage (not yet connected)
- All data access currently happens client-side via the Supabase browser SDK
- Server Actions and API Routes are NOT YET IMPLEMENTED

## Framework

- **Next.js 16.2.9** with Turbopack bundler
- App Router (not Pages Router)
- Route groups: `(auth)`, `(dashboard)`, `(portal)`
- Middleware for auth session management
- No `next.config.ts` customizations (empty config)

## Language

- **TypeScript 5** with strict mode enabled
- Path alias: `@/*` maps to `./src/*`
- Target: ES2017
- `noEmit: true` (Next.js handles compilation)

## Styling System

- **Tailwind CSS v4** via `@tailwindcss/postcss`
- `tw-animate-css` for animations
- CSS variables for theming (light/dark modes defined in `globals.css`)
- `cn()` utility from `clsx` + `tailwind-merge`
- Geist and Geist Mono fonts loaded via `next/font/google`

## UI Component System

- **shadcn/ui v4** with `base-nova` style
- 24 UI components installed in `src/components/ui/`
- Uses `@base-ui/react` (NOT Radix) for dropdown-menu — note: `asChild` prop is not available, use `render` prop instead
- Lucide React for all icons
- `components.json` configures shadcn aliases and settings

## Database / Backend

- **Supabase** — PostgreSQL database with Row-Level Security
- 18 tables defined in `supabase/schema.sql`
- RLS policies deployed for multi-tenant data isolation
- 14 ENUM types for status fields
- Indexes on all foreign keys and frequently queried columns
- **No server-side data access** — all pages use client-side Supabase SDK or hardcoded data

## Authentication Approach

- **Supabase Auth** with email/password
- `@supabase/ssr` for cookie-based session management
- Browser client: `src/lib/supabase/client.ts` using `createBrowserClient`
- Server client: `src/lib/supabase/server.ts` using `createServerClient` with `cookies()`
- Middleware: `src/lib/supabase/middleware.ts` refreshes sessions and redirects unauthenticated users
- Registration flow: signUp -> create user profile -> create company -> add company membership

## File Storage Approach

- **Not currently implemented**
- Supabase Storage is available but not connected
- `FileUpload` component exists in `src/components/shared/file-upload.tsx` but has no upload logic
- Document pages display hardcoded file lists

## Routing Structure

Three route groups organize the app:

```
src/app/
  (auth)/           — Login, Register (split-screen layout)
  (dashboard)/      — Main app (sidebar + topbar layout)
    dashboard/      — KPI dashboard
    leads/          — CRM lead management
    customers/      — Customer database
    site-surveys/   — Site survey forms
    designs/        — System design configs
    quotes/         — Quote builder
    projects/       — Project tracking
    tasks/          — Task management
    documents/      — Document management
    support/        — Support tickets
    equipment/      — Equipment database
    reports/        — Analytics dashboard
    settings/       — Company settings
  (portal)/         — Customer portal (simple header layout)
    portal/
      my-project/   — Project status view
      my-quote/     — Quote detail view
      documents/    — Document list
      support/      — Support ticket submission
      contact/      — Company contact info
```

## Data Flow

Currently, all data flows client-side:

1. Page component defines hardcoded data arrays (or imports from `sample-data.ts`)
2. Data is rendered directly in the component JSX
3. Forms use `react-hook-form` + Zod for validation
4. Form submission triggers `setTimeout` mock (no actual database write)

**Target data flow (not yet implemented):**

1. Server Actions perform Supabase queries/mutations
2. Pages use `async` server components to fetch data
3. Forms submit to Server Actions via `formAction`
4. Real-time updates via Supabase subscriptions

## State Management

- **No global state management** — no Redux, Zustand, or Context providers
- Component-local state via `useState` and `useForm`
- URL-based state via Next.js `useRouter` and `useSearchParams`
- Supabase client manages auth state internally

## Server/Client Component Usage

| Component Type | Count | Notes |
|---------------|-------|-------|
| Client components (`"use client"`) | ~50 | All pages and most shared components |
| Server components (no directive) | 2 | `status-badge.tsx`, `utils.ts` |
| Layout components | 4 | All are server components by default |

**Issue:** The app is almost entirely client components, which defeats Next.js React Server Component benefits (smaller bundle sizes, streaming, SEO).

## Important Folders

| Path | Purpose |
|------|---------|
| `src/app/` | All page routes and layouts |
| `src/components/ui/` | shadcn/ui base components (24 files) |
| `src/components/shared/` | Reusable app components (6 files) |
| `src/components/layout/` | Sidebar, topbar, dashboard layout |
| `src/components/leads/` | Lead form component |
| `src/lib/` | Utilities, constants, calculations, Supabase clients |
| `src/types/` | TypeScript type definitions |
| `supabase/` | Database schema SQL |

## Important Architectural Decisions

1. **shadcn/ui v4 uses @base-ui/react** — NOT Radix. The `asChild` pattern is replaced by `render` prop.
2. **Zod schemas use `z.number()`** — NOT `z.coerce.number()` due to `@hookform/resolvers` incompatibility.
3. **Zod schemas avoid `.default()`** — defaults are handled in react-hook-form `defaultValues` instead.
4. **Multi-tenancy via `company_id`** — every table has a `company_id` foreign key, enforced by RLS policies.
5. **Middleware convention** — Next.js 16 deprecates the middleware file convention; proxy is recommended but not yet implemented.
6. **No API routes** — all data access is planned via Server Actions, not REST endpoints.

## Current Weaknesses / Risks

| Risk | Impact | Mitigation |
|------|--------|-----------|
| No server-side data access | Pages show stale/hardcoded data | Implement Server Actions |
| No role enforcement | Any user can access any page | Add RBAC in middleware |
| No tests | Regressions undetected | Add test suite |
| No `.env.example` | New developers struggle to configure | Create env documentation |
| No deployment config | Manual deployment process | Add Vercel/Netlify config |
| All client components | Poor performance, no SEO | Convert pages to server components |
| No error boundaries | Crashes propagate to root | Add error.tsx files |
