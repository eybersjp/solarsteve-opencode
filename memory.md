# Project Status — Solar Steve

## Phase 0 (Complete)
- Supabase project configured with schema, ENUMs, RLS, indexes
- Auth: Supabase Auth wired (register, login, session)
- Middleware: Session refresh + role-based route protection

## Phase 1 (Complete)
- Tenant context: `src/lib/auth/context.ts`
- Leads: Connected to Supabase with server actions, status transitions validated
- Customers: Connected to Supabase with server actions
- Lead status validation utility with transition enforcement
- Customer edit page
- ZAR currency, date, number formatters
- Activity logging: `src/lib/activity/log.ts`
- Tests: 82 tests across 7 files, all passing

## Phase 2 (Complete)
- Site Surveys: Connected to Supabase (list, create, edit, detail)
- System Designs: Connected to Supabase (list, create, edit, detail)
- Equipment Database: Connected to Supabase (list, create, edit, detail, delete)
- Calculations: PV size, battery capacity, monthly production, savings
- Design warnings: Missing panels/batteries/inverter size

## Phase 3 (Complete)
- Quotes: Connected to Supabase with server actions (create, updateStatus, delete, convertToProject)
- Quote items nested create, VAT calculation (15%), number generation
- Quote list, detail (with status transitions + convert to project), create pages
- Projects: Connected to Supabase with server actions (create, updateStatus, delete)
- Project tasks + milestones fetched
- Project list, detail (with timeline + status transitions), create pages
- Dashboard: Real aggregate queries (leads, projects, quotes, activity)

## Phase 4 (Complete)
- Task status utility with cancelled status as terminal, full transition map
- Task priority utility (low, medium, high, critical)
- Task checklist utility with completed_at/completed_by tracking, validation
- Task validation schemas (Zod) for create, update, status, assign, checklist
- Data fetchers: company-scoped with customers join, search filter, pagination
- Server actions: create, update, status change (with transition enforcement), delete, assign, checklist
- Pages: /tasks (list with filters), /tasks/new (with projectId preselection), /tasks/[id] (detail with checklist), /tasks/[id]/edit, /tasks/my (grouped by overdue/today/upcoming), /tasks/workload
- Components: TaskForm, TaskStatusActions (valid transitions only), TaskChecklist (with progress bar)
- Project detail: real task section with counts, due dates, checklist progress, create task CTA
- Dashboard: open tasks KPI already integrated
- All data is company-scoped (requireUser + company_id filter)
- RLS policies already cover project_tasks table
- Migration: ALTER TYPE task_status ADD VALUE 'cancelled', ADD COLUMN completed_at, added indexes

## Remaining
- Documents/File uploads (Phase 5)
- Support tickets (Phase 6)
- Reports: Hardcoded metrics (Phase 7)
- Customer portal (Phase 5)
- RBAC: Middleware admin-only routes done, full UI guards pending (Phase 8)

## Build Status
- `npm run lint`: 0 errors (1 pre-existing warning in data-table.tsx)
- `npm run build`: 0 errors, 46 routes
- `npm test`: 449 tests across 29 files, all passing
