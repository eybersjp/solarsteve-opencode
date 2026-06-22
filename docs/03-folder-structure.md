# Folder Structure — Solar Steve

```
solar-steve/
├── .env.local                    # Supabase credentials (DO NOT COMMIT SECRETS)
├── .gitignore                    # Git ignore rules
├── AGENTS.md                     # AI agent instructions
├── CLAUDE.md                     # Claude AI instructions
├── README.md                     # Project readme
├── components.json               # shadcn/ui configuration
├── eslint.config.mjs             # ESLint flat config (next core-web-vitals + typescript)
├── next-env.d.ts                 # Next.js TypeScript declarations
├── next.config.ts                # Next.js configuration (empty/default)
├── package.json                  # Dependencies and scripts
├── package-lock.json             # npm lock file
├── postcss.config.mjs            # PostCSS config (Tailwind v4)
├── tsconfig.json                 # TypeScript configuration
│
├── public/                       # Static assets
│
├── supabase/
│   └── schema.sql                # Complete database schema (18 tables, RLS, indexes)
│
└── src/
    ├── middleware.ts              # Next.js middleware (auth session refresh + redirect)
    │
    ├── app/                      # Next.js App Router pages
    │   ├── layout.tsx            # Root layout (fonts, Toaster)
    │   ├── page.tsx              # Root page (redirect or landing)
    │   ├── globals.css           # Global styles + shadcn theme variables
    │   ├── favicon.ico           # App favicon
    │   │
    │   ├── (auth)/               # Auth route group
    │   │   ├── layout.tsx        # Split-screen auth layout (branding + form)
    │   │   ├── login/
    │   │   │   └── page.tsx      # Login page
    │   │   └── register/
    │   │       └── page.tsx      # Registration page
    │   │
    │   ├── (dashboard)/          # Main dashboard route group
    │   │   ├── layout.tsx        # Dashboard layout wrapper
    │   │   ├── dashboard/
    │   │   │   └── page.tsx      # Dashboard with KPIs and charts
    │   │   ├── leads/
    │   │   │   ├── page.tsx      # Lead list
    │   │   │   ├── new/
    │   │   │   │   └── page.tsx  # Create lead
    │   │   │   └── [id]/
    │   │   │       └── page.tsx  # Lead detail
    │   │   ├── customers/
    │   │   │   ├── page.tsx      # Customer list
    │   │   │   ├── new/
    │   │   │   │   └── page.tsx  # Create customer
    │   │   │   └── [id]/
    │   │   │       └── page.tsx  # Customer detail
    │   │   ├── site-surveys/
    │   │   │   ├── page.tsx      # Survey list
    │   │   │   ├── new/
    │   │   │   │   └── page.tsx  # Create survey
    │   │   │   └── [id]/
    │   │   │       └── page.tsx  # Survey detail
    │   │   ├── designs/
    │   │   │   ├── page.tsx      # Design list
    │   │   │   ├── new/
    │   │   │   │   └── page.tsx  # Create design
    │   │   │   └── [id]/
    │   │   │       └── page.tsx  # Design detail
    │   │   ├── quotes/
    │   │   │   ├── page.tsx      # Quote list
    │   │   │   ├── new/
    │   │   │   │   └── page.tsx  # Create quote
    │   │   │   └── [id]/
    │   │   │       └── page.tsx  # Quote detail
    │   │   ├── projects/
    │   │   │   ├── page.tsx      # Project list
    │   │   │   └── [id]/
    │   │   │       └── page.tsx  # Project detail
    │   │   ├── tasks/
    │   │   │   ├── page.tsx      # Task list
    │   │   │   └── [id]/
    │   │   │       └── page.tsx  # Task detail
    │   │   ├── documents/
    │   │   │   └── page.tsx      # Document list
    │   │   ├── support/
    │   │   │   ├── page.tsx      # Ticket list
    │   │   │   └── [id]/
    │   │   │       └── page.tsx  # Ticket detail
    │   │   ├── equipment/
    │   │   │   ├── page.tsx      # Equipment list
    │   │   │   └── [id]/
    │   │   │       └── page.tsx  # Equipment detail
    │   │   ├── reports/
    │   │   │   └── page.tsx      # Reports & analytics
    │   │   └── settings/
    │   │       └── page.tsx      # Settings page
    │   │
    │   └── (portal)/             # Customer portal route group
    │       ├── layout.tsx        # Portal layout (simple header)
    │       └── portal/
    │           ├── my-project/
    │           │   └── page.tsx  # Project status view
    │           ├── my-quote/
    │           │   └── page.tsx  # Quote detail view
    │           ├── documents/
    │           │   └── page.tsx  # Document list
    │           ├── support/
    │           │   └── page.tsx  # Support ticket submission
    │           └── contact/
    │               └── page.tsx  # Company contact info
    │
    ├── components/               # React components
    │   ├── ui/                   # shadcn/ui base components (24 files)
    │   │   ├── avatar.tsx
    │   │   ├── badge.tsx
    │   │   ├── button.tsx
    │   │   ├── calendar.tsx
    │   │   ├── card.tsx
    │   │   ├── checkbox.tsx
    │   │   ├── command.tsx
    │   │   ├── dialog.tsx
    │   │   ├── dropdown-menu.tsx
    │   │   ├── input.tsx
    │   │   ├── input-group.tsx
    │   │   ├── label.tsx
    │   │   ├── navigation-menu.tsx
    │   │   ├── popover.tsx
    │   │   ├── progress.tsx
    │   │   ├── radio-group.tsx
    │   │   ├── select.tsx
    │   │   ├── separator.tsx
    │   │   ├── sheet.tsx
    │   │   ├── sonner.tsx
    │   │   ├── table.tsx
    │   │   ├── tabs.tsx
    │   │   ├── textarea.tsx
    │   │   └── tooltip.tsx
    │   │
    │   ├── shared/               # Reusable app components (6 files)
    │   │   ├── confirm-dialog.tsx   # Reusable confirmation modal
    │   │   ├── data-table.tsx       # TanStack table with search/sort/pagination
    │   │   ├── empty-state.tsx      # Empty state + loading spinner
    │   │   ├── file-upload.tsx      # Drag-and-drop file upload zone
    │   │   ├── page-header.tsx      # Page title + description + actions
    │   │   └── status-badge.tsx     # Colored status pill badge
    │   │
    │   ├── layout/               # Layout components (3 files)
    │   │   ├── dashboard-layout.tsx  # Responsive sidebar + topbar layout
    │   │   ├── sidebar.tsx           # Dark sidebar with navigation
    │   │   └── topbar.tsx            # Top bar with search, notifications, avatar
    │   │
    │   ├── leads/                # Lead-specific components (1 file)
    │   │   └── lead-form.tsx        # Lead creation/editing form
    │   │
    │   ├── customers/            # (empty — forms inline in pages)
    │   ├── dashboard/            # (empty)
    │   ├── designs/              # (empty)
    │   ├── documents/            # (empty)
    │   ├── equipment/            # (empty)
    │   ├── projects/             # (empty)
    │   ├── quotes/               # (empty)
    │   ├── reports/              # (empty)
    │   ├── site-surveys/         # (empty)
    │   ├── support/              # (empty)
    │   └── tasks/                # (empty)
    │
    ├── lib/                      # Utilities and services
    │   ├── utils.ts              # cn() class merge utility
    │   ├── constants.ts          # All enum labels, nav items, SA defaults
    │   ├── calculations.ts       # Solar calculation functions + formatters
    │   ├── sample-data.ts        # 5 sample leads for demo
    │   ├── supabase/
    │   │   ├── client.ts         # Browser Supabase client
    │   │   ├── server.ts         # Server Supabase client (cookies-based)
    │   │   └── middleware.ts     # Session refresh + auth redirect middleware
    │   ├── hooks/                # (empty — no custom hooks yet)
    │   └── validations/          # (empty — validation schemas inline in forms)
    │
    └── types/
        └── database.ts           # TypeScript types for all 18 database entities
```

## Key Observations

- Most domain component directories (`customers/`, `quotes/`, `projects/`, etc.) are **empty** — forms are embedded directly in page files
- `lib/hooks/` and `lib/validations/` directories exist but are **empty**
- No `actions/` or `api/` directories exist
- No test files exist anywhere in the project
- The `public/` directory exists but contains no custom assets beyond the default favicon
