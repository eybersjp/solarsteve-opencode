# Next Opencode Prompt — Phase 1 Backend Wiring and Status Correction

Paste the prompt below into Opencode from the root of the Solar Steve / SSTECH Solar CRM repository.

```text
You are working inside the existing Solar Steve / SSTECH Solar CRM SaaS repository.

The current app is a prototype/UI shell with broad screen coverage, Supabase Auth, and a documented Supabase schema. Most pages still use hardcoded/sample data and mock form submissions. Your task is to perform the next development phase safely: connect the first core CRM modules to real Supabase data without breaking the existing UI.

Do not add new major screens in this phase. Do not redesign the whole app. Do not remove existing pages. Focus on correctness, tenant safety, and backend wiring.

PRIMARY OBJECTIVE
Implement Phase 1 backend wiring for:

1. Authentication verification
2. Tenant/company context helper
3. Leads CRUD
4. Customers CRUD
5. Dynamic sidebar user info
6. Basic activity logging for lead/customer create and update
7. Documentation updates after implementation

START BY INSPECTING
Before editing, inspect:

- package.json
- src/app structure
- src/middleware.ts
- src/lib/supabase/client.ts
- src/lib/supabase/server.ts
- src/lib/supabase/middleware.ts
- src/types/database.ts
- supabase/schema.sql
- leads pages and components
- customers pages and components
- layout/sidebar/topbar components
- any existing constants/sample data files
- docs/00-current-status.md
- docs/06-feature-inventory.md
- docs/12-roadmap.md
- docs/13-ai-builder-handoff.md

CREATE AN IMPLEMENTATION PLAN FIRST
Create or update `implementation_plan.md` with:

- Files inspected
- Current confirmed state
- Exact files you will edit
- New files you will create
- Risks
- Verification commands

Then proceed with the implementation.

PHASE 1 REQUIREMENTS

A. Verify scripts and baseline

- Identify available scripts in package.json.
- Run build/lint/typecheck/test only if the scripts exist.
- Record baseline result before changes.
- Do not invent scripts.

B. Environment example

If `.env.example` does not exist, create it with safe values only:

NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

Never expose real secrets.

C. Tenant/company helper

Create a safe server-side helper for current user/company context.

Preferred location:

- `src/lib/auth/context.ts`

It should provide functions similar to:

- `getCurrentUser()`
- `getCurrentCompanyMembership()`
- `requireUser()`
- `requireCompany()`
- `requireRole(allowedRoles)`

The helper must:

- Use the server Supabase client.
- Read the authenticated user from Supabase Auth.
- Find the user profile in `users`.
- Find active membership in `company_members`.
- Return `company_id`, `user_id`, and role.
- Never trust `company_id` from the client.
- Throw or redirect safely when unauthenticated.

D. Leads server actions

Create server actions for leads.

Preferred location:

- `src/app/(dashboard)/leads/actions.ts`

Implement:

- `createLeadAction`
- `updateLeadAction`
- `updateLeadStatusAction`
- `deleteLeadAction` or safe archive if the schema supports it

Rules:

- Use server-side Supabase client.
- Use authenticated user's company_id from the tenant helper.
- Validate input with Zod.
- Insert/update only within the current user's company.
- Set `created_by` from the current user.
- Revalidate relevant paths after mutation.
- Redirect only after successful create where appropriate.
- Return useful form errors on failure.
- Write an `activity_logs` entry after create/update/status change if the table exists.

E. Customers server actions

Create server actions for customers.

Preferred location:

- `src/app/(dashboard)/customers/actions.ts`

Implement:

- `createCustomerAction`
- `updateCustomerAction`
- `deleteCustomerAction` or safe archive if the schema supports it

Rules:

- Same tenant validation rules as leads.
- Validate input with Zod.
- Never allow cross-company updates.
- Write activity logs where possible.

F. Data fetching

Create reusable server-side query functions if useful.

Preferred locations:

- `src/lib/data/leads.ts`
- `src/lib/data/customers.ts`

Implement company-scoped functions such as:

- `getLeadsForCurrentCompany()`
- `getLeadByIdForCurrentCompany(id)`
- `getCustomersForCurrentCompany()`
- `getCustomerByIdForCurrentCompany(id)`

Rules:

- Never query records without company scoping.
- Handle not-found records with `notFound()` or safe UI state.
- Do not expose service role key to client components.

G. Wire Leads pages to real data

Update:

- `src/app/(dashboard)/leads/page.tsx`
- `src/app/(dashboard)/leads/new/page.tsx`
- `src/app/(dashboard)/leads/[id]/page.tsx`
- `src/components/leads/lead-form.tsx` if needed

Requirements:

- Replace hardcoded lead list with Supabase data.
- Replace hardcoded lead detail with real data by ID.
- Connect create form to `createLeadAction`.
- Show loading/empty/error states where appropriate.
- Keep the existing UI style.
- Preserve search/filter behavior where possible.

H. Wire Customers pages to real data

Update:

- `src/app/(dashboard)/customers/page.tsx`
- `src/app/(dashboard)/customers/new/page.tsx`
- `src/app/(dashboard)/customers/[id]/page.tsx`

Requirements:

- Replace hardcoded customer list with Supabase data.
- Replace hardcoded customer detail with real data by ID.
- Connect create form to `createCustomerAction`.
- Add update/edit support only if the current UI already supports it cleanly.
- Keep the existing UI style.

I. Dynamic user info

Update the sidebar/topbar user display.

Requirements:

- Replace hardcoded “SSTECH Admin” and hardcoded email with actual authenticated user profile data.
- Show company name if available.
- If profile data is missing, use a safe fallback from the auth user email.
- Do not fetch user context from client-side exposed secrets.

J. Basic RBAC route protection

Implement a first safe version of RBAC.

Requirements:

- Dashboard routes require an authenticated user with active company membership.
- Customer portal routes require authenticated customer role or a safe temporary block until portal access is properly designed.
- Super admin/company admin can access settings.
- Non-admin roles should not access settings unless currently required for development.
- Do not overcomplicate permissions yet; implement a clean foundation.

K. Activity logging

If `activity_logs` exists in the schema, add a helper:

- `src/lib/activity/log.ts`

Log:

- Lead created
- Lead updated
- Lead status changed
- Customer created
- Customer updated

The helper should fail silently or non-fatally if logging fails. Core actions should not crash only because logging failed.

L. Documentation updates

After implementation, update:

- `docs/00-current-status.md`
- `docs/06-feature-inventory.md`
- `docs/12-roadmap.md`
- `docs/13-ai-builder-handoff.md`

Document exactly what changed and what still uses hardcoded data.

VERY IMPORTANT RULES

- Do not claim features are complete unless they read/write real data and have working UI flow.
- Do not mark the whole app as MVP-ready after only leads/customers are wired.
- Do not expose Supabase service role key to the browser.
- Do not trust client-provided company_id.
- Do not bypass RLS casually.
- Do not delete existing screens.
- Do not perform a large redesign.
- Do not add AI features yet.
- Do not add PDF generation yet.
- Do not add Supabase Storage yet unless required by leads/customers, which it should not be.
- Preserve the SSTECH premium solar SaaS visual direction.

VERIFICATION

After changes, run only scripts that exist in package.json, likely:

- npm run lint
- npm run build

If there is no test script, state that tests are not configured.

Manually verify:

- Register/login still works or document if not tested.
- Leads list loads from Supabase.
- New lead creates a database row scoped to the current company.
- Lead detail page loads by ID.
- Customers list loads from Supabase.
- New customer creates a database row scoped to the current company.
- Customer detail page loads by ID.
- Sidebar/topbar uses actual user/company data.
- Non-authenticated dashboard access redirects safely.

FINAL REPORT

At the end, report:

- Files created
- Files updated
- Features now connected to Supabase
- Features still hardcoded
- Verification commands run and pass/fail results
- Any errors or blockers
- Recommended next implementation phase
```
