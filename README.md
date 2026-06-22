# Solar Steve

**Solar Business CRM & Project Management Platform**

A modern SaaS platform for South African solar companies, installers, EPCs, and sales teams to manage leads, projects, quotes, installations, and customer support.

## Current Status

**Prototype / UI Shell** — All pages render with working auth, but pages display hardcoded data. No server-side data fetching or CRUD operations are connected yet.

| Component | Status |
|-----------|--------|
| Auth (login/register) | Working |
| Database schema | Deployed (18 tables) |
| UI pages (35 routes) | Rendering |
| Data fetching | Not connected |
| CRUD operations | Not connected |
| Tests | Not implemented |

## Tech Stack

- **Next.js 16** (App Router, Turbopack)
- **TypeScript 5** (strict mode)
- **React 19**
- **Tailwind CSS v4**
- **shadcn/ui v4** (24 components)
- **Supabase** (PostgreSQL + Auth + RLS)
- **react-hook-form** + **Zod** (forms + validation)
- **TanStack React Table** (data tables)
- **Lucide React** (icons)

## Local Setup

### Prerequisites
- Node.js 18+
- npm
- Supabase account (free tier works)

### Install

```bash
git clone <repository-url>
cd solar-steve
npm install
```

### Environment Variables

Create `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

Get these from **Supabase Dashboard → Settings → API**.

### Database

1. Go to **Supabase Dashboard → SQL Editor**
2. Run the contents of `supabase/schema.sql`
3. Also run the additional RLS policies (see `docs/08-setup-and-local-development.md`)

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Documentation

Full documentation is in the `/docs` folder:

| Document | Description |
|----------|-------------|
| [Current Status](docs/00-current-status.md) | What's built, what's missing |
| [Product Brief](docs/01-product-brief.md) | Vision, users, workflows |
| [Technical Architecture](docs/02-technical-architecture.md) | Framework, database, data flow |
| [Folder Structure](docs/03-folder-structure.md) | File organization guide |
| [Database & Data Model](docs/04-database-and-data-model.md) | 18 tables, relationships, RLS |
| [Auth & Permissions](docs/05-auth-and-permissions.md) | Auth flow, roles, security |
| [Feature Inventory](docs/06-feature-inventory.md) | Every feature, status by module |
| [UI & Design System](docs/07-ui-and-design-system.md) | Theme, components, patterns |
| [Setup Guide](docs/08-setup-and-local-development.md) | Installation, troubleshooting |
| [Environment Variables](docs/09-environment-variables.md) | All env vars documented |
| [Deployment Guide](docs/10-deployment-guide.md) | Vercel/production deployment |
| [Testing & Quality](docs/11-testing-and-quality.md) | QA checklist, test plans |
| [Roadmap](docs/12-roadmap.md) | 6-phase development plan |
| [AI Builder Handoff](docs/13-ai-builder-handoff.md) | Guide for continuing development |

## Known Limitations

- All pages display hardcoded sample data
- Forms simulate submission with setTimeout (no database writes)
- No server actions or API routes exist
- No role-based access control enforcement
- No file upload/storage integration
- No tests
- No deployment configuration

## Next Development Priorities

1. Create server actions for CRUD operations
2. Wire pages to fetch data from Supabase
3. Connect forms to real database inserts/updates
4. Replace hardcoded dashboard with real queries
5. Add role-based route protection
6. Seed database with demo data

## License

Private — SSTECH Solar
