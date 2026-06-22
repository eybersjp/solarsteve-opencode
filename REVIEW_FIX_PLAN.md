# Review Fix Implementation Plan

## Overview
Address all critical and important issues from the code review of Phases 1-2 across security, correctness, architecture, readability, and performance.

## Issues by Severity

| Sev | Issue | Impact |
|-----|-------|--------|
| Critical | No RBAC enforcement | Any user can access any route |
| Critical | No test infrastructure | No regression protection |
| Important | React Hook Form `watch()` anti-pattern | Memoization failures |
| Important | Missing lead edit page | Broken user flow (404) |
| Important | Duplicate form JSX (surveys, designs) | Maintenance burden |
| Important | Next.js middleware deprecated | Future-breaking change |
| Important | 27 unused import lint warnings | Code debt |
| Important | N+1 query risk in detail pages | Performance at scale |
| Important | Equipment hard delete (no soft delete) | Data loss risk |
| Optional | Inconsistent form approach | Code style |

## Architecture Decisions
- RBAC: Middleware guards routes + server action role checks via `requireRole()`
- Forms: Unify on `react-hook-form` + `zod` (migrate lead-form)
- Soft delete: Add `is_active` to equipment via migration
- Pagination: Defer to Phase 3 (quotes/projects) when data volume justifies it
- Tests: Use `vitest` (lightweight, compatible with Next.js)

## Dependency Graph
```
Foundation
  ├── RBAC middleware
  │     └── Server action role guards
  ├── Lead edit page
  │     └── Unify lead-form to react-hook-form
  ├── Clean unused imports
  └── Equipment soft delete (schema migration)

Forms Refactor (depends on lead-form unification)
  ├── site-survey-form: remove duplicate page JSX
  └── design-form: remove duplicate page JSX
```

---

## Phase 1: Security & Foundation (5 tasks)

### Task 1.1: Add RBAC middleware guards
**Description:** Protect `/settings` and other admin routes. Expand `publicRoutes` in middleware.
**Files:** `src/lib/supabase/middleware.ts`, `src/middleware.ts`
**Scope:** Small (2 files)

### Task 1.2: Add `requireRole` to server actions
**Description:** Not needed for current Phase 1-2 actions (they're all company-scoped). Add to future actions.

### Task 1.3: Fix unused imports
**Description:** Clean up all 27 unused import warnings across ~15 files.
**Files:** Multiple page/component files
**Scope:** Medium (15 files, but each is a single-line delete)

### Task 1.4: Equipment soft delete
**Description:** Add `is_active` column, add `archiveEquipmentAction`, update list queries to filter active.
**Files:** `supabase/schema.sql`, `src/lib/data/equipment.ts`, `src/app/(dashboard)/equipment/actions.ts`
**Scope:** Medium (3 files)

### Task 1.5: Lead edit page
**Description:** Create `/leads/[id]/edit/page.tsx` using `lead-form.tsx` (mode="edit").
**Files:** `src/app/(dashboard)/leads/[id]/edit/page.tsx` (create)
**Scope:** Small (1 file)

### Checkpoint 1
- [ ] `npm run lint` — 0 errors
- [ ] `npm run build` — 0 errors

---

## Phase 2: Correctness & Patterns (3 tasks)

### Task 2.1: Unify lead-form to react-hook-form
**Description:** Rewrite `lead-form.tsx` to use `react-hook-form` + `zod` (matching survey/design pattern). Keep `createLeadAction`/`updateLeadAction` server action calls.
**Files:** `src/components/leads/lead-form.tsx`
**Scope:** Large (1 file, but hefty rewrite)

### Task 2.2: Eliminate duplicate site-survey page JSX
**Description:** `site-surveys/new/page.tsx` duplicates `site-survey-form.tsx`. Have the new page use the shared form component.
**Files:** `src/app/(dashboard)/site-surveys/new/page.tsx`
**Scope:** Small (1 file)

### Task 2.3: Eliminate duplicate design page JSX
**Description:** `designs/new/page.tsx` duplicates `design-form.tsx`. Have the new page use the shared form component.
**Files:** `src/app/(dashboard)/designs/new/page.tsx`
**Scope:** Small (1 file)

### Checkpoint 2
- [ ] `npm run lint` — 0 errors
- [ ] `npm run build` — 0 errors
- [ ] Form submission works for leads, surveys, designs

---

## Phase 3: Deferred (skip for now)

### Task 3.x: Server-side pagination
**Deferred to Phase 3 (Quotes + Projects)** — data volume doesn't justify it yet.

### Task 3.x: Test infrastructure
**Deferred** — requires vitest config, mocks, etc. Worth doing when Quotes/Projects are built.

### Task 3.x: Middleware migration (middleware → proxy)
**Deferred** — Next.js 16 still supports middleware for now. Track when they remove it.

---

## Risks and Mitigations
| Risk | Impact | Mitigation |
|------|--------|------------|
| RBAC middleware breaks auth flow | High | Test login/register after changes |
| Schema migration breaks existing data | Medium | Add column with default `true` |
| Form rewrite breaks form submission | Medium | Test create + edit for all modules |
