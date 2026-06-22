# AI Builder Handoff — Solar Steve

## What This App Is

Solar Steve is a SaaS solar business CRM and project management platform for South African solar companies. It covers the full workflow from lead capture through installation to customer support.

## What Has Already Been Built

### Working
- Next.js 16 app with App Router and 30 page routes
- Supabase auth (register, login, session management)
- Middleware for auth redirects
- Complete database schema (18 tables, RLS, indexes) deployed to Supabase
- TypeScript types for all 18 entities
- 24 shadcn/ui components installed
- 6 reusable shared components (DataTable, PageHeader, StatusBadge, FileUpload, ConfirmDialog, EmptyState)
- Full sidebar navigation with 13 items
- All UI pages for all modules
- Customer portal (5 pages)
- Solar calculation utilities (PV size, savings, payback, ROI, currency formatting)
- Constants for all enum labels and colors
- **Server actions for: Leads, Customers, Site Surveys, System Designs, Equipment**
- **Data fetchers for: Leads, Customers, Site Surveys, System Designs, Equipment**
- **Activity logging for all CRUD operations**
- **Tenant-scoped data access via auth context**
- **Design calculations: PV size, battery capacity, monthly production, savings**
- **Design warnings for missing components**

### Not Working
- **Quotes use hardcoded data** — no server actions
- **Projects use hardcoded data** — no server actions
- **Tasks use hardcoded data** — no server actions
- **Documents use hardcoded data** — no file storage
- **Support tickets use hardcoded data** — no server actions
- **Reports use hardcoded data** — no real metrics
- **Customer portal uses hardcoded data** — no real data
- **Settings save not wired** — form exists but no persistence
- **No RBAC enforcement** — roles exist but aren't checked
- **No tests** — zero test files

## What Must Not Be Changed Without Care

1. **`supabase/schema.sql`** — This is the live database schema. Changes require running SQL in Supabase.
2. **`src/types/database.ts`** — Types must stay in sync with the schema.
3. **`src/lib/supabase/middleware.ts`** — Auth session management is critical. Breaking this locks out all users.
4. **`src/lib/supabase/client.ts`** and `server.ts`** — Supabase client configuration. Changes affect all data access.
5. **`src/components/ui/*`** — shadcn/ui components. These are auto-generated. Edit via `npx shadcn@latest add <component>` or manually with caution.
6. **`src/middleware.ts`** — Next.js middleware entry point. Must match the matcher config.
7. **`.env.local`** — Contains real Supabase credentials. Never commit secrets.
8. **`package.json` scripts** — Only `dev`, `build`, `start`, `lint` exist. Don't add scripts without testing.

## Current File Structure

```
src/
├── app/
│   ├── (auth)/          — Login, Register
│   ├── (dashboard)/     — All main modules (14 pages)
│   └── (portal)/        — Customer portal (5 pages)
├── components/
│   ├── ui/              — 24 shadcn components
│   ├── shared/          — 6 reusable components
│   ├── layout/          — Sidebar, topbar, dashboard-layout
│   └── leads/           — lead-form.tsx only
├── lib/
│   ├── supabase/        — client.ts, server.ts, middleware.ts
│   ├── constants.ts     — All enum labels, nav items
│   ├── calculations.ts  — Solar calculation functions
│   ├── sample-data.ts   — 5 sample leads
│   ├── utils.ts         — cn() utility
│   ├── hooks/           — Empty
│   └── validations/     — Empty
└── types/
    └── database.ts      — All TypeScript interfaces
```

## Current Known Issues

1. All pages show hardcoded data
2. Forms submit with setTimeout (no DB write)
3. Sidebar shows hardcoded user name
4. Dashboard stats are static strings
5. Several buttons have no onClick handlers
6. No error boundaries
7. No loading states for data fetching
8. No `.env.example` file

## Recommended Next Files to Edit

### Priority 1: Server Actions (create new files)
- `src/app/actions/leads.ts` — Lead CRUD operations
- `src/app/actions/customers.ts` — Customer CRUD operations
- `src/app/actions/surveys.ts` — Site survey CRUD
- `src/app/actions/designs.ts` — System design CRUD
- `src/app/actions/quotes.ts` — Quote CRUD with items
- `src/app/actions/projects.ts` — Project CRUD
- `src/app/actions/tasks.ts` — Task CRUD
- `src/app/actions/tickets.ts` — Support ticket CRUD
- `src/app/actions/equipment.ts` — Equipment CRUD

### Priority 2: Wire Up Pages (edit existing files)
- `src/app/(dashboard)/leads/page.tsx` — Fetch leads from Supabase
- `src/app/(dashboard)/leads/[id]/page.tsx` — Fetch single lead
- `src/app/(dashboard)/customers/page.tsx` — Fetch customers
- `src/app/(dashboard)/dashboard/page.tsx` — Fetch real stats
- `src/components/layout/sidebar.tsx` — Show logged-in user

### Priority 3: Form Submissions (edit existing files)
- `src/components/leads/lead-form.tsx` — Call server action
- `src/app/(dashboard)/customers/new/page.tsx` — Call server action
- `src/app/(dashboard)/site-surveys/new/page.tsx` — Call server action
- `src/app/(dashboard)/designs/new/page.tsx` — Call server action
- `src/app/(dashboard)/quotes/new/page.tsx` — Call server action

## Safe Development Order

1. Create one server action file (e.g., `leads.ts`)
2. Test it works by importing in a page
3. Wire up the leads list page to fetch data
4. Wire up the leads detail page
5. Wire up the leads form to create/update
6. Repeat for customers, then other modules
7. Add dashboard data fetching last (aggregates all modules)

## Coding Conventions

- **Client components:** Use `"use client"` at top of file
- **Server actions:** Use `"use server"` directive in action files
- **Forms:** Use `react-hook-form` + `zod` for validation
- **Styling:** Tailwind CSS classes, `cn()` for conditional classes
- **Components:** shadcn/ui components from `@/components/ui/`
- **Icons:** Lucide React only
- **Data types:** Import from `@/types/database`
- **Constants:** Import from `@/lib/constants`
- **Date formatting:** Use `date-fns`
- **Currency:** Use `formatCurrency()` from `@/lib/calculations`

## UI Conventions

- Page headers use `PageHeader` component
- Lists use `DataTable` component with column definitions
- Status values use `StatusBadge` component
- Forms use Card + CardHeader + CardContent structure
- Toast notifications via `sonner` (toast.success, toast.error)
- Confirm destructive actions with `ConfirmDialog`

## Database Conventions

- All tenant tables have `company_id` column
- Use Supabase client with proper auth context
- Filter by `company_id` in all queries
- Use `select()` with specific columns, not `select('*')`
- Handle errors with try/catch and toast notifications
- Return typed data using interfaces from `@/types/database`

## How to Avoid Breaking the App

1. Never modify `src/lib/supabase/middleware.ts` without testing auth flow
2. Never remove `"use client"` from pages that use hooks
3. Never add `"use server"` to component files (only action files)
4. Never hardcode Supabase credentials in source files
5. Always use the `cn()` utility for conditional classNames
6. Always test `npm run build` after changes
7. Keep TypeScript types in sync with database schema
8. Don't modify shadcn/ui components unless absolutely necessary
