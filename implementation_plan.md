# Implementation Plan — Phase 2: Site Surveys, System Designs, Equipment

## Current Confirmed Baseline
- Phase 1 complete: Auth, Leads, Customers wired to Supabase
- `npm run lint` passes (0 errors, 27 warnings)
- `npm run build` passes (0 errors, 30 routes)

## Files Created

| File | Purpose |
|------|---------|
| `src/lib/data/site-surveys.ts` | Data fetcher for site surveys |
| `src/lib/data/system-designs.ts` | Data fetcher for system designs |
| `src/lib/data/equipment.ts` | Data fetcher for equipment |
| `src/app/(dashboard)/site-surveys/actions.ts` | Server actions: create, update |
| `src/app/(dashboard)/site-surveys/site-survey-form.tsx` | Reusable form component |
| `src/app/(dashboard)/designs/actions.ts` | Server actions: create, update |
| `src/app/(dashboard)/designs/design-form.tsx` | Reusable form component with calculations |
| `src/app/(dashboard)/equipment/actions.ts` | Server actions: create, update, delete |
| `src/app/(dashboard)/equipment/equipment-form.tsx` | Reusable form component |
| `src/app/(dashboard)/equipment/new/page.tsx` | New equipment page |
| `src/app/(dashboard)/site-surveys/[id]/edit/page.tsx` | Edit site survey page |
| `src/app/(dashboard)/designs/[id]/edit/page.tsx` | Edit design page |
| `src/app/(dashboard)/equipment/[id]/edit/page.tsx` | Edit equipment page |
| `memory.md` | Project status note |

## Files Edited

| File | Change |
|------|--------|
| `src/app/(dashboard)/site-surveys/page.tsx` | Fetch from Supabase, server component |
| `src/app/(dashboard)/site-surveys/new/page.tsx` | Call server action |
| `src/app/(dashboard)/site-surveys/[id]/page.tsx` | Fetch from Supabase, server component |
| `src/app/(dashboard)/designs/page.tsx` | Fetch from Supabase, server component |
| `src/app/(dashboard)/designs/new/page.tsx` | Call server action + calculations |
| `src/app/(dashboard)/designs/[id]/page.tsx` | Fetch from Supabase, server component |
| `src/app/(dashboard)/equipment/page.tsx` | Fetch from Supabase, server component |
| `src/app/(dashboard)/equipment/[id]/page.tsx` | Fetch from Supabase, server component |
| `docs/00-current-status.md` | Updated status |
| `docs/12-roadmap.md` | Updated roadmap with completion markers |

## Modules Connected to Supabase

| Module | List | Create | Edit | Detail | Delete | Activity Log |
|--------|------|--------|------|--------|--------|--------------|
| Site Surveys | ✅ | ✅ | ✅ | ✅ | — | ✅ |
| System Designs | ✅ | ✅ | ✅ | ✅ | — | ✅ |
| Equipment | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

## Calculations Implemented

- Total PV: `num_panels × panel_wattage / 1000`
- Total battery: `num_batteries × battery_capacity_kwh`
- Monthly production: `total_pv_kwp × 5.5 × 30 × 0.80`
- Monthly savings: `est_monthly_production × 2.50`
- Design warnings for missing panels/batteries/inverter

## Verification Commands

```bash
npm run lint   # 0 errors, 27 warnings
npm run build  # 0 errors, 30 routes
```

## Known Remaining Mock/Prototype Modules

- Quotes
- Projects
- Tasks
- Documents/File uploads
- Support tickets
- Reports
- Customer portal
- Settings (save not wired)

## Recommended Phase 3

Quotes + Quote Items + Quote-to-Project conversion, using real Customers, Leads, Site Surveys, Designs, and Equipment.
