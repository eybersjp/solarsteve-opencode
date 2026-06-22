# Phase Plan — Solar Steve / SSTECH Solar CRM

## Current Status
- **Phase 1 Complete**: Auth, Leads, Customers → Supabase
- **Phase 2 Complete**: Site Surveys, System Designs, Equipment → Supabase
- **Build**: 32 routes, 0 errors, 0 lint errors

---

## Phase 3: Quotes & Projects (MVP Core)

**Objective**: End-to-end quote-to-project workflow with real data.

### Tasks

| Task | Priority | Description | Dependencies |
|------|----------|-------------|--------------|
| 3.1 | High | Create `src/lib/data/quotes.ts` — data fetcher | Phase 2 complete |
| 3.2 | High | Create `src/lib/data/projects.ts` — data fetcher | Phase 2 complete |
| 3.3 | High | Create `src/app/(dashboard)/quotes/actions.ts` — server actions | Phase 2 complete |
| 3.4 | High | Create `src/app/(dashboard)/projects/actions.ts` — server actions | Phase 2 complete |
| 3.5 | High | Wire quotes list page → Supabase | 3.1, 3.3 |
| 3.6 | High | Wire quote detail page → Supabase | 3.1, 3.3 |
| 3.7 | High | Wire quote create page → server action + quote items | 3.3 |
| 3.8 | High | Wire projects list/detail → Supabase | 3.2, 3.4 |
| 3.9 | High | Quote → Project conversion action | 3.3, 3.4 |
| 3.10 | Medium | Lead → Customer conversion action | Phase 1 |
| 3.11 | Medium | Project status transitions (workflow) | 3.4 |
| 3.12 | Medium | Quote status transitions (Draft → Sent → Accepted/Rejected) | 3.3 |
| 3.13 | Medium | Quote PDF generation (basic) | 3.3 |

### Quote Form Requirements
- Link to: Customer, Lead, System Design, Site Survey
- Quote items from Equipment database
- Auto-calculate totals from equipment selling_price
- Status workflow: draft → sent → accepted/rejected/expired

### Project Form Requirements
- Link to: Quote, Customer, Lead
- Status workflow: planning → scheduled → in_progress → commissioning → completed
- Milestone tracking
- Team assignment (project_manager, engineer, installer)

---

## Phase 4: Tasks & Collaboration

**Objective**: Task management tied to projects.

### Tasks

| Task | Priority | Description | Dependencies |
|------|----------|-------------|--------------|
| 4.1 | High | Create `src/lib/data/tasks.ts` — data fetcher | Phase 3 complete |
| 4.2 | High | Create `src/app/(dashboard)/tasks/actions.ts` — server actions | Phase 3 complete |
| 4.3 | High | Wire tasks list/detail → Supabase | 4.1, 4.2 |
| 4.4 | High | Task create/edit with project linking | 4.2 |
| 4.5 | Medium | Task assignment to users (company members) | Phase 1 |
| 4.6 | Medium | Task status transitions (todo → in_progress → review → done) | 4.2 |
| 4.7 | Medium | Task due dates, reminders | 4.2 |
| 4.8 | Low | Kanban board view | 4.3 |

---

## Phase 5: Documents & Customer Portal

**Objective**: File uploads and customer self-service.

### Tasks

| Task | Priority | Description | Dependencies |
|------|----------|-------------|--------------|
| 5.1 | High | Configure Supabase Storage bucket | Independent |
| 5.2 | High | Create `src/lib/data/documents.ts` — data fetcher | Phase 3 complete |
| 5.3 | High | Create `src/app/(dashboard)/documents/actions.ts` — upload/delete | 5.1 |
| 5.4 | High | Wire documents list → Supabase | 5.2, 5.3 |
| 5.5 | High | Document upload with file type validation | 5.3 |
| 5.6 | Medium | Customer portal: real project data | Phase 3 complete |
| 5.7 | Medium | Customer portal: real quote data + accept action | Phase 3 complete |
| 5.8 | Medium | Customer portal: support ticket creation | Phase 4 complete |
| 5.9 | Low | Document sharing controls | 5.4 |

---

## Phase 6: Support Tickets & Communication

**Objective**: Support workflow for customers and internal teams.

### Tasks

| Task | Priority | Description | Dependencies |
|------|----------|-------------|--------------|
| 6.1 | High | Create `src/lib/data/support.ts` — data fetcher | Phase 3 complete |
| 6.2 | High | Create `src/app/(dashboard)/support/actions.ts` — server actions | Phase 3 complete |
| 6.3 | High | Wire support list/detail → Supabase | 6.1, 6.2 |
| 6.4 | High | Ticket create/assign/update | 6.2 |
| 6.5 | Medium | Ticket status workflow (open → in_progress → resolved → closed) | 6.2 |
| 6.6 | Medium | Email notifications on ticket events | 6.4 |
| 6.7 | Low | Internal comments vs customer-visible replies | 6.4 |

---

## Phase 7: Reports & Dashboard

**Objective**: Business intelligence with real data.

### Tasks

| Task | Priority | Description | Dependencies |
|------|----------|-------------|--------------|
| 7.1 | High | Dashboard KPI cards from Supabase | Phase 3 complete |
| 7.2 | High | Sales pipeline report (leads by status, conversion) | Phase 3 complete |
| 7.3 | High | Revenue report (quotes accepted, projects completed) | Phase 3 complete |
| 7.4 | Medium | Project pipeline report | Phase 3 complete |
| 7.5 | Medium | Support metrics (resolution time, volume) | Phase 6 complete |
| 7.6 | Low | Recharts visualizations | 7.1-7.5 |
| 7.7 | Low | Scheduled reports / exports | 7.1-7.5 |

---

## Phase 8: RBAC & Polish

**Objective**: Production readiness.

### Tasks

| Task | Priority | Description | Dependencies |
|------|----------|-------------|--------------|
| 8.1 | High | Middleware RBAC (settings → admin only) | Phase 1 |
| 8.2 | High | UI role checks (hide admin-only nav items) | Phase 1 |
| 8.3 | High | Seed data script for demo company | All phases |
| 8.4 | Medium | Error boundaries / global error handling | All phases |
| 8.5 | Medium | Loading/skeleton states everywhere | All phases |
| 8.6 | Low | Tests (unit + integration) | All phases |
| 8.7 | Low | CI/CD pipeline | All phases |

---

## Summary Timeline

| Phase | Focus | Est. Effort | Key Deliverable |
|-------|-------|-------------|-----------------|
| 3 | Quotes + Projects | 2-3 weeks | Quote → Project flow |
| 4 | Tasks | 1-2 weeks | Task management |
| 5 | Documents + Portal | 2-3 weeks | File uploads + customer self-service |
| 6 | Support | 1-2 weeks | Ticket workflow |
| 7 | Reports | 1-2 weeks | Business intelligence |
| 8 | RBAC + Polish | 1-2 weeks | Production ready |

**Total estimated: 8-14 weeks for full MVP**

---

## Recommended Next Immediate Step

Start **Phase 3.1-3.4**: Create data fetchers and server actions for Quotes and Projects, following the exact patterns established in Phases 1-2.