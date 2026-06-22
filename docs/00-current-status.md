# Current Status — Solar Steve / SSTECH Solar CRM

## App Name

**Solar Steve**  
Also referred to as **SSTECH Solar CRM**.

## Correct Current Classification

**Partial MVP — Auth + Leads + Customers + Site Surveys + Designs + Equipment Wired**

The app now has working authentication and real Supabase CRUD for Leads, Customers, Site Surveys, System Designs, and Equipment. Other modules still use hardcoded/sample data.

## Short Product Description

Solar Steve is a SaaS solar business CRM and project operations platform for South African solar companies, installers, EPCs, sales teams, project managers, engineers, technicians, and customers.

The intended workflow is:

Lead captured → customer qualified → site survey booked → system designed → quote generated → quote accepted → project created → installation managed → commissioning completed → customer support handled.

## Build Status

| Area | Status |
|---|---|
| TypeScript compilation | Passing |
| Production build | Passing, 30 routes generated |
| Lint | 0 errors, 27 warnings (unused vars + React Hook Form) |
| Auth | Working with Supabase Auth |
| Database | Schema with 18 tables, RLS, indexes |
| UI routes | 30 routes rendering |
| Real business data | Partial — Leads, Customers, Site Surveys, Designs, Equipment wired |
| Real CRUD | Partial — Leads, Customers, Site Surveys, Designs, Equipment have server actions |
| RBAC enforcement | Not implemented |

## Functional Status by Module

| Module | UI Coverage | Backend/Data Status | Functional Readiness |
|---|---|---|---|
| Authentication | Built | Supabase Auth wired | Working |
| Dashboard | Built | Hardcoded data | Prototype only |
| Leads / CRM | Built | Server actions + Supabase reads | Functional CRUD |
| Customers | Built | Server actions + Supabase reads | Functional CRUD |
| Site Surveys | Built | Server actions + Supabase reads | Functional CRUD |
| System Designs | Built | Server actions + Supabase reads + calculations | Functional CRUD |
| Equipment | Built | Server actions + Supabase reads + delete | Functional CRUD |
| Quotes | Built | Hardcoded data | Prototype only |
| Projects | Built | Hardcoded data | Prototype only |
| Tasks | Built | Hardcoded data | Prototype only |
| Documents | Built as list UI | No upload/download/storage | Prototype only |
| Support Tickets | Built as list/detail UI | No real create/assign/update | Prototype only |
| Reports | Built | Hardcoded metrics | Prototype only |
| Customer Portal | Built | Hardcoded/read-only | Prototype only |
| Settings | Built | Hardcoded fields, save not wired | Prototype only |

## Modules Connected to Supabase

1. **Leads** — list, create, edit, detail, status updates
2. **Customers** — list, create, edit, detail
3. **Site Surveys** — list, create, edit, detail
4. **System Designs** — list, create, edit, detail with calculations
5. **Equipment Database** — list, create, edit, detail, delete

## Calculations Implemented (Designs)

- Total PV size: `num_panels × panel_wattage / 1000`
- Total battery capacity: `num_batteries × battery_capacity_kwh`
- Estimated monthly production: `total_pv_kwp × 5.5 × 30 × 0.80`
- Estimated monthly savings: `est_monthly_production × 2.50`

## Recommended Next Steps (Phase 3)

1. Quotes + Quote Items (using real Customers, Leads, Designs, Equipment)
2. Quote-to-Project conversion
3. Project management with real data
4. Task management with real data
5. Document uploads via Supabase Storage
6. Customer portal with real data
7. Reports with real data

## Overall Assessment

The app has a strong foundation with working auth, real CRUD for 5 core modules, and a comprehensive UI shell. The solar workflow from lead capture through design is now operational.

**Current status: Partial MVP with functional Leads, Customers, Site Surveys, Designs, and Equipment modules.**