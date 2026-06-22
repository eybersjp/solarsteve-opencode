# Deployment Guide — Solar Steve

## Recommended Hosting Platform

**Vercel** — native Next.js hosting with zero configuration.

Alternative: Netlify (also supports Next.js).

No deployment configuration files exist in the repo (no `vercel.json`, `netlify.toml`, or `Dockerfile`).

## Build Command

```bash
npm run build
```

## Start Command

```bash
npm run start
```

## Required Environment Variables

Set these in your hosting platform's environment variable settings:

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service role key |

## Database Deployment Notes

- Database is managed by Supabase (not deployed with the app)
- Schema is applied via `supabase/schema.sql` in Supabase SQL Editor
- No migration system — schema changes are manual SQL runs
- RLS policies are included in the schema file

## Storage Notes

- **Not currently implemented**
- When implemented, use Supabase Storage (included in Supabase project)
- No file storage configuration needed in the Next.js app

## Authentication Callback URLs

Configure these in **Supabase Dashboard → Authentication → URL Configuration**:

| Type | URL |
|------|-----|
| Site URL | `https://your-domain.vercel.app` |
| Redirect URLs | `https://your-domain.vercel.app/**` |

For local development:
| Type | URL |
|------|-----|
| Site URL | `http://localhost:3000` |
| Redirect URLs | `http://localhost:3000/**` |

## Production Checklist

- [ ] Environment variables set in hosting platform
- [ ] Supabase project created and schema applied
- [ ] RLS policies include INSERT policies for users/companies
- [ ] Email confirmation configured (disabled for dev, enabled for production)
- [ ] Authentication redirect URLs configured in Supabase
- [ ] `npm run build` passes without errors
- [ ] `npm run lint` passes without errors
- [ ] Test registration and login flow
- [ ] Test all page routes load correctly
- [ ] Verify Supabase connection works

## Post-Deployment Smoke Test

1. Open the deployed URL
2. Register a new user account
3. Login with the new account
4. Navigate through all sidebar links
5. Verify dashboard loads
6. Create a lead (if CRUD is implemented)
7. Check that the customer portal is accessible
8. Verify logout works

## Vercel Deployment (Quick Start)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from project root
vercel

# Follow the prompts:
# - Link to existing project or create new
# - Framework: Next.js (auto-detected)
# - Build command: npm run build (auto-detected)
# - Output directory: .next (auto-detected)
```

Or connect the GitHub repository to Vercel for automatic deployments.

## Notes

- The app uses Turbopack for development — Vercel supports this natively
- No special Next.js configuration is needed
- The app is a standard Next.js App Router project
