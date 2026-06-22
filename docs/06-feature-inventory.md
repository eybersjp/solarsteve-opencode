# Feature Inventory — Solar Steve / SSTECH Solar CRM

## Status Key

| Status | Meaning |
|---|---|
| **Complete** | Fully usable with real data, backend persistence, validation, permissions, and production-level flow. |
| **UI Complete** | Screen/interface exists, but it uses hardcoded data or lacks real backend integration. |
| **Partial** | Some real behavior exists, but important workflow/backend pieces are missing. |
| **Stub** | UI/form exists but submit/actions are mocked or non-functional. |
| **Not Started** | No meaningful implementation found/documented. |
| **Needs Verification** | The docs claim it works, but it should be tested in the actual repo/runtime. |

## Executive Feature Matrix

| Feature | UI Status | Data/Backend Status | Functional Status | Priority |
|---|---|---|---|---|
| Authentication | Built | Supabase Auth documented | Needs Verification | Critical |
| Dashboard | UI Complete | Hardcoded metrics | Prototype only | High |
| Leads / CRM | UI Complete | Hardcoded/mock submit | Prototype only | Critical |
| Customers | UI Complete | Hardcoded/mock submit | Prototype only | Critical |
| Site Surveys | UI Complete | Hardcoded/mock submit | Prototype only | High |
| Solar Designs | UI Complete | Hardcoded/calculations not wired | Prototype only | High |
| Quotes | UI Complete | Hardcoded/mock submit | Prototype only | High |
| Projects | UI Complete | Hardcoded | Prototype only | High |
| Tasks | UI Complete | Hardcoded | Prototype only | High |
| Calendar | Not Started | Not implemented | Not started | Medium |
| Documents | UI Complete | No Supabase Storage | Prototype only | High |
| Support Tickets | UI Complete | Hardcoded/no create flow | Prototype only | High |
| Equipment | UI Complete | Hardcoded/no persistence | Prototype only | Medium |
| Reports | UI Complete | Hardcoded analytics | Prototype only | Medium |
| Customer Portal | UI Complete | Hardcoded/read-only | Prototype only | High |
| Notifications | Stub | Table documented, UI hardcoded | Prototype only | Medium |
| Activity Log | Stub | Table documented, no writes | Prototype only | Medium |
| Settings | UI Complete | Hardcoded/no save | Prototype only | Medium |

## Authentication

| Capability | Status | Notes |
|---|---|---|
| Registration page | Needs Verification | Docs claim Supabase register flow exists. |
| Login page | Needs Verification | Docs claim login page exists. |
| Session refresh middleware | Needs Verification | Documented via `src/lib/supabase/middleware.ts`. |
| Logout | Needs Verification | Documented in topbar dropdown. |
| Password reset | Not Started | Required later for real SaaS. |
| Email verification | Not Started | Should be configured before production. |
| OAuth | Not Started | Optional. |

**Priority fix:** verify auth flow manually, then protect all dashboard routes and portal routes with role-aware checks.

## Dashboard

| Capability | Status | Notes |
|---|---|---|
| KPI cards | UI Complete | Hardcoded values. |
| Lead pipeline chart | UI Complete | Hardcoded data. |
| Project status chart | UI Complete | Hardcoded data. |
| Monthly sales chart | UI Complete | Hardcoded data. |
| Recent activity feed | Stub | Hardcoded entries, no `activity_logs` reads. |

**Priority fix:** replace dashboard data with company-scoped Supabase aggregate queries.

## Leads / CRM

| Capability | Status | Notes |
|---|---|---|
| Lead list | UI Complete | Hardcoded/sample data. |
| Lead search/filter/sort | UI Complete | Only works against local sample data if implemented. |
| Lead create form | Stub | Form validation exists, submit is not persisted. |
| Lead detail page | UI Complete | Hardcoded/sample data. |
| Lead status update | Not Started | Core CRM requirement. |
| Lead assignment | Not Started | `assigned_to` field exists according to docs, but not wired. |
| Lead-to-customer conversion | Not Started | Critical business workflow. |
| Follow-up reminders | Not Started | Field exists; no notification/calendar logic. |

**Priority fix:** implement leads CRUD first because it unlocks the CRM pipeline.

## Customers

| Capability | Status | Notes |
|---|---|---|
| Customer list | UI Complete | Hardcoded/sample data. |
| Customer create form | Stub | Submit is not persisted. |
| Customer detail page | UI Complete | Hardcoded/sample data. |
| Customer edit | Not Started | Edit button documented as non-functional. |
| Linked leads/quotes/projects/tickets | Not Started | Requires relational Supabase queries. |

**Priority fix:** implement customers CRUD directly after leads.

## Site Surveys

| Capability | Status | Notes |
|---|---|---|
| Survey list | UI Complete | Hardcoded/sample data. |
| Multi-section survey form | Stub | No real save action. |
| Survey detail page | UI Complete | Hardcoded/sample data. |
| Photo upload | Not Started | Needs Supabase Storage. |
| GPS capture | Not Started | Fields exist but no browser geolocation. |
| Customer signature | Not Started | Required for full field workflow. |

**Priority fix:** implement database save first; add uploads/signature after storage is configured.

## Solar Designs

| Capability | Status | Notes |
|---|---|---|
| Design list | UI Complete | Hardcoded/sample data. |
| Design create form | Stub | No real save action. |
| Design detail page | UI Complete | Hardcoded/sample data. |
| PV size calculation | Partial | Calculation utility documented but not wired. |
| Battery capacity calculation | Partial | Should be wired into form. |
| Estimated production/savings | Partial | Should use tariff and peak sun assumptions. |
| Engineering validation warnings | Not Started | Needed for safer solar workflow. |

**Priority fix:** wire calculations into forms after CRUD pattern exists.

## Quotes

| Capability | Status | Notes |
|---|---|---|
| Quote list | UI Complete | Hardcoded/sample data. |
| Quote builder | Stub | UI exists, quote/items not persisted. |
| VAT/line item calculation | Partial | Likely local UI calculation only. |
| Quote detail page | UI Complete | Hardcoded/sample data. |
| Send quote | Not Started | No email/share workflow. |
| Accept/reject quote | Not Started | Required for quote-to-project flow. |
| PDF export | Not Started | Required for customer-facing proposal. |
| Quote-to-project conversion | Not Started | Core MVP workflow. |

**Priority fix:** implement quote persistence and quote item persistence before PDF generation.

## Projects

| Capability | Status | Notes |
|---|---|---|
| Project list | UI Complete | Hardcoded/sample data. |
| Project detail page | UI Complete | Hardcoded milestones/tasks. |
| Project create | Not Started | Should be created from accepted quote first. |
| Project status workflow | Not Started | Status changes not persisted. |
| Milestone management | Not Started | Table documented, UI not wired. |
| Installer assignment | Not Started | `assigned_installers` exists according to docs. |

**Priority fix:** implement quote-to-project conversion and status transitions.

## Tasks

| Capability | Status | Notes |
|---|---|---|
| Task list | UI Complete | Hardcoded/sample data. |
| Task detail page | UI Complete | Hardcoded/sample data. |
| Task create | Not Started | New Task button documented as non-functional. |
| Task assignment | Not Started | Needs team member lookup. |
| Checklist updates | Not Started | Needed for installation/commissioning workflows. |

**Priority fix:** implement project-scoped task CRUD after projects are real.

## Calendar

| Capability | Status | Notes |
|---|---|---|
| Calendar navigation item | Needs Verification | Brief requested it; docs say no module exists. |
| Site visit scheduling | Not Started | Needed for sales/site survey workflow. |
| Installation scheduling | Not Started | Needed for project management. |
| Calendar reminders | Not Started | Depends on notifications. |

**Priority fix:** add only after core CRUD and project dates are real.

## Documents

| Capability | Status | Notes |
|---|---|---|
| Document list | UI Complete | Hardcoded/sample data. |
| Upload | Not Started | Needs Supabase Storage bucket/policies. |
| Download | Not Started | Buttons not wired. |
| Delete/archive | Not Started | Needs storage + database handling. |
| Link to customer/lead/quote/project | Not Started | Schema documented, UI not wired. |

**Priority fix:** implement Supabase Storage after core CRM/project records exist.

## Support Tickets

| Capability | Status | Notes |
|---|---|---|
| Ticket list | UI Complete | Hardcoded/sample data. |
| Ticket detail | UI Complete | Hardcoded notes. |
| Ticket create | Not Started | New Ticket button not wired. |
| Ticket assignment | Not Started | Needs role/team logic. |
| Ticket status transitions | Not Started | Needed for after-sales operations. |
| Customer portal ticket submission | Stub | Form exists but does not submit. |

**Priority fix:** implement ticket CRUD after customers/projects are real.

## Equipment

| Capability | Status | Notes |
|---|---|---|
| Equipment list | UI Complete | Hardcoded/sample data. |
| Equipment detail | UI Complete | Hardcoded/sample data. |
| Add equipment | Not Started | Button not wired. |
| Edit equipment | Not Started | Button not wired. |
| Pricing/margin calculations | Partial | Calculation may exist locally only. |
| Datasheet upload | Not Started | Needs storage. |

**Priority fix:** implement equipment CRUD before quote builder finalization.

## Reports

| Capability | Status | Notes |
|---|---|---|
| Sales report | UI Complete | Hardcoded. |
| Project report | UI Complete | Hardcoded. |
| Support metrics | UI Complete | Hardcoded. |
| Revenue forecast | UI Complete | Hardcoded. |
| Export/download | Not Started | Later phase. |

**Priority fix:** only wire reports after real leads, quotes, projects, and tickets exist.

## Customer Portal

| Capability | Status | Notes |
|---|---|---|
| My Project | UI Complete | Hardcoded/read-only. |
| My Quote | UI Complete | Hardcoded/read-only. |
| Documents | UI Complete | Hardcoded/read-only. |
| Support | Stub | Form not wired. |
| Contact | UI Complete | Static content. |
| Customer-specific access control | Not Started | Critical before live use. |

**Priority fix:** do not expose portal publicly until customer-specific RLS/access checks are verified.

## Notifications

| Capability | Status | Notes |
|---|---|---|
| Notification table | Documented | Needs verification in schema. |
| Topbar notification UI | Stub | Hardcoded sample notifications. |
| Notification creation | Not Started | No activity-to-notification logic. |
| Real-time subscriptions | Not Started | Later phase. |

## Activity Log

| Capability | Status | Notes |
|---|---|---|
| Activity log table | Documented | Needs verification in schema. |
| Dashboard activity feed | Stub | Hardcoded feed. |
| Activity recording | Not Started | CRUD actions must write entries. |
| Audit trail | Not Started | Important for SaaS accountability. |

## Settings

| Capability | Status | Notes |
|---|---|---|
| Company profile form | Stub | Hardcoded values, save not wired. |
| Team members list | UI Complete | Hardcoded/sample data. |
| Invite user | Not Started | Invite button not wired. |
| Notification settings | Not Started | Placeholder only. |
| Security settings | Not Started | Placeholder only. |

## Recommended Feature Build Order

1. Auth verification and route protection
2. Tenant/company helper functions
3. Leads CRUD
4. Customers CRUD
5. Lead-to-customer conversion
6. Equipment CRUD
7. System design CRUD + calculations
8. Quote builder persistence
9. Quote-to-project conversion
10. Project/task CRUD
11. Documents/storage
12. Support tickets
13. Customer portal real data
14. Reports and dashboard aggregates
15. Notifications/activity log
16. Calendar and scheduling
17. PDF generation
18. Tests and production hardening
