# Authentication and Permissions — Solar Steve

## Auth Provider

**Supabase Auth** with email/password authentication.

- Supabase project: `psxcfaamyeqrnimnhacf`
- Client SDK: `@supabase/ssr` v0.12.0 + `@supabase/supabase-js` v2.108.1
- Session management: Cookie-based via `@supabase/ssr`

## Login / Register Flow

### Registration (`src/app/(auth)/register/page.tsx`)

1. User fills: Full Name, Company Name, Email, Password
2. `supabase.auth.signUp()` creates the auth user
3. Insert into `users` table (id, email, full_name)
4. Insert into `companies` table (name, slug, email)
5. Insert into `company_members` table (company_id, user_id, role='company_admin')
6. Redirect to `/login` with success toast

### Login (`src/app/(auth)/login/page.tsx`)

1. User enters email + password
2. `supabase.auth.signInWithPassword()` authenticates
3. Redirect to `/dashboard`

### Session Management (`src/lib/supabase/middleware.ts`)

- Middleware runs on every request (except static assets)
- Refreshes Supabase auth session via cookies
- Public routes: `/`, `/login`, `/register`
- Unauthenticated users → redirect to `/login`
- Authenticated users on auth pages → redirect to `/dashboard`

## User Roles

Seven roles defined in the `user_role` ENUM:

| Role | Description |
|------|-------------|
| `super_admin` | Platform administrator (all companies) |
| `company_admin` | Company owner/administrator |
| `sales_rep` | Sales representative |
| `project_manager` | Project manager |
| `engineer` | Design engineer |
| `installer` | Installation technician |
| `customer` | End customer |

## Permission Checks in Code

**None.** Roles are stored in the database but not enforced anywhere in the application code:

- No route-level role checks in middleware
- No component-level role checks
- No UI elements hidden based on role
- Any logged-in user can access all pages and all functionality

## Middleware / Route Protection

The middleware (`src/middleware.ts` + `src/lib/supabase/middleware.ts`) provides:

- **Authentication check** — redirects unauthenticated users to `/login`
- **Session refresh** — refreshes Supabase auth cookies on each request
- **No authorization** — does not check user roles or company membership

## Customer Portal Access Model

The customer portal (`/portal/*`) has its own layout but:

- No separate authentication for portal users
- No check that the user has the `customer` role
- No data filtering by customer ID
- Any authenticated user can access portal pages
- Portal pages display hardcoded data, not user-specific data

## Admin Access Model

- Company admins are created during registration (first user of a company)
- No admin-specific UI or routes
- No check for `company_admin` role on settings or team management pages
- Any user can access settings, reports, and all management features

## Security Gaps

| Gap | Severity | Description |
|-----|----------|-------------|
| No RBAC enforcement | **Critical** | Any user can access any feature regardless of role |
| No company data isolation | **Critical** | RLS policies exist but app doesn't filter by company |
| Portal accessible to all | **High** | Customer portal has no role check |
| No rate limiting | **Medium** | No protection against brute-force attacks |
| No email verification | **Medium** | Can be toggled in Supabase dashboard |
| No password requirements | **Low** | Only minimum 6 characters enforced |
| No session timeout | **Low** | Sessions persist until browser close |
| Hardcoded user info in sidebar | **Low** | Shows "SSTECH Admin" regardless of actual user |

## Recommended Fixes

1. **Add role checks in middleware** — verify user role before allowing access to protected routes
2. **Add company_id filtering** — ensure all data queries filter by the user's company
3. **Add RBAC context** — create a React context that provides user role and company info
4. **Add portal role check** — only allow users with `customer` role to access portal
5. **Add admin role check** — restrict settings/team management to `company_admin`
6. **Add Supabase RLS verification** — test that RLS policies actually block cross-company data access
