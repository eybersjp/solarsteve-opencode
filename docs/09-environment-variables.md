# Environment Variables — Solar Steve

## Required Variables

| Variable | Required | Where Used | Description | Example Format |
|----------|----------|-----------|-------------|----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/lib/supabase/middleware.ts` | Supabase project URL | `https://your-project.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/lib/supabase/middleware.ts` | Supabase anonymous/public key | `sb_publishable_xxxxxxxxxxxx` |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-side operations (not currently used in code) | Supabase service role key (admin access) | `eyJhbGciOiJIUzI1NiIs...` |

## Optional Variables

None currently defined.

## Where Variables Are Used

### `NEXT_PUBLIC_SUPABASE_URL`
- `src/lib/supabase/client.ts:5` — Browser client creation
- `src/lib/supabase/server.ts:8` — Server client creation
- `src/lib/supabase/middleware.ts:8` — Middleware client creation

### `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `src/lib/supabase/client.ts:6` — Browser client creation
- `src/lib/supabase/server.ts:9` — Server client creation
- `src/lib/supabase/middleware.ts:9` — Middleware client creation

### `SUPABASE_SERVICE_ROLE_KEY`
- Not currently referenced in any source file
- Intended for server-side admin operations (bypasses RLS)
- Should NEVER be exposed to the client (no `NEXT_PUBLIC_` prefix)

## Notes

- `NEXT_PUBLIC_` prefix makes variables available in the browser bundle
- Only the URL and anon key should be public
- The service role key must remain server-side only
- `.env.local` is gitignored — never commit it
- No `.env.example` file exists yet (should be created)

## How to Get These Values

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **Settings → API**
4. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY`

## Security Warnings

- Never commit `.env.local` to version control
- Never prefix the service role key with `NEXT_PUBLIC_`
- The anon key is safe to expose — RLS policies protect data
- The service role key bypasses all RLS — keep it secret
