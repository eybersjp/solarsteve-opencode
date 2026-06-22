# Setup and Local Development — Solar Steve

## Prerequisites

- **Node.js** 18+ (recommended: 20 LTS)
- **npm** (package-lock.json present) or compatible package manager
- **Supabase account** (free tier works) with a project created
- **Git** for version control

## Package Manager

npm (detected from `package-lock.json`)

## Install Commands

```bash
# Clone the repository
git clone <repository-url>
cd solar-steve

# Install dependencies
npm install
```

## Environment Variable Setup

1. Copy the environment template (or create `.env.local` manually):

```bash
cp .env.example .env.local
```

2. Edit `.env.local` with your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

3. Get these values from: **Supabase Dashboard → Settings → API**

## Database Setup

1. Go to **Supabase Dashboard → SQL Editor**
2. Open `supabase/schema.sql` from the project root
3. Copy the entire SQL content
4. Paste into the SQL Editor and run it
5. This creates all 18 tables, ENUM types, indexes, and RLS policies

### Additional RLS Policies

After running the main schema, run these additional policies (needed for auth flow):

```sql
-- Users: allow self-insert
CREATE POLICY "users_insert_own" ON users
  FOR INSERT WITH CHECK (id = (SELECT auth.uid()));

CREATE POLICY "users_update_own" ON users
  FOR UPDATE USING (id = (SELECT auth.uid()));

-- Company members: allow insert
CREATE POLICY "members_insert_own" ON company_members
  FOR INSERT WITH CHECK (company_id IN (SELECT user_company_ids()));

CREATE POLICY "members_update_own" ON company_members
  FOR UPDATE USING (company_id IN (SELECT user_company_ids()));

-- Companies: allow create
CREATE POLICY "company_insert_own" ON companies
  FOR INSERT WITH CHECK (true);
```

## Starting Local Dev Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Running Lint

```bash
npm run lint
```

Uses ESLint with `eslint-config-next` (core-web-vitals + typescript rules).

## Running Typecheck

There is no separate `typecheck` script. TypeScript is checked during build:

```bash
npm run build
```

This runs `tsc --noEmit` as part of the build process.

## Running Tests

**No tests exist.** There is no test script in `package.json` and no test files in the codebase.

## Building the App

```bash
npm run build
```

Expected output: successful compilation with 29 routes generated.

## Common Setup Errors

### "Missing script: dev"
You're running `npm run dev` from the wrong directory. Make sure you're in the `solar-steve/` folder.

### "column company_id does not exist"
The `project_milestones` table was created without `company_id`. Re-run the schema SQL — the latest version includes this column.

### "User profile error: {}"
RLS policies for INSERT are missing on the `users` table. Run the additional RLS policies from the Database Setup section.

### "Email rate limit exceeded"
Supabase's email service has a rate limit. For development:
1. Go to **Supabase Dashboard → Authentication → Providers → Email**
2. Turn off **Confirm email**
3. Try again

### Build fails with TypeScript errors
Run `npm run build` and check the error output. The most common fixes:
- Missing fields in sample data (add required fields)
- Calendar component type issue (remove `table` from classNames)

## Troubleshooting Steps

1. **Clear `.next` cache:** `Remove-Item -Recurse -Force .next`
2. **Reinstall dependencies:** `Remove-Item -Recurse -Force node_modules; npm install`
3. **Check Supabase connection:** Verify `.env.local` has correct URL and keys
4. **Check database:** Verify schema was run successfully in Supabase SQL Editor
5. **Check middleware:** Ensure `src/middleware.ts` exists and imports correctly
