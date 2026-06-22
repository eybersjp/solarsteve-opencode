# Development Roadmap — Solar Steve

## Phase 1: Stabilize Current App

**Objective:** Make the existing UI connect to the database for basic CRUD.

| Task | Priority | Expected Outcome | Status |
|------|----------|-----------------|--------|
| Create server actions for leads CRUD | High | Leads can be created, read, updated in Supabase | ✅ Done |
| Create server actions for customers CRUD | High | Customers can be managed via database | ✅ Done |
| Wire lead list page to fetch from Supabase | High | Real leads displayed instead of sample data | ✅ Done |
| Wire customer list page to fetch from Supabase | High | Real customers displayed | ✅ Done |
| Wire lead detail page to fetch by ID | High | Real lead data shown | ✅ Done |
| Wire customer detail page to fetch by ID | High | Real customer data shown | ✅ Done |
| Fix sidebar to show logged-in user info | Medium | Dynamic user name and email | ✅ Done |
| Replace hardcoded dashboard stats with Supabase queries | High | Real KPI numbers | Pending |
| Add seed data for SSTECH company | Medium | Demo data available immediately | Pending |

**Dependencies:** Supabase schema already deployed. Auth already working.

**Completed:** Leads + Customers CRUD, activity logging, tenant-scoped data helpers.

---

## Phase 2: Solar Workflow Foundation

**Objective:** Connect site surveys, designs, and equipment to Supabase.

| Task | Priority | Expected Outcome | Status |
|------|----------|-----------------|--------|
| Create server actions for site surveys | High | Site surveys saved to database | ✅ Done |
| Create server actions for system designs | High | System designs saved to database | ✅ Done |
| Create server actions for equipment | High | Equipment catalog in database | ✅ Done |
| Wire site survey list/detail pages | High | Real data displayed | ✅ Done |
| Wire design list/detail pages | High | Real data displayed | ✅ Done |
| Wire equipment list/detail pages | High | Real data displayed | ✅ Done |
| Add edit pages for all three modules | Medium | Full CRUD capability | ✅ Done |
| Implement design calculations | Medium | PV size, production, savings estimates | ✅ Done |
| Add design warnings | Low | Missing panels/batteries/inverter alerts | ✅ Done |

**Dependencies:** Phase 1 server actions pattern established.

**Completed:** Site Surveys, System Designs, Equipment — all connected to Supabase with full CRUD.

---

## Phase 3: Quotes and Projects

**Objective:** End-to-end solar business processes working.

| Task | Priority | Expected Outcome |
|------|----------|-----------------|
| Create server actions for quotes + quote items | High | Quotes with line items persisted |
| Wire quote list/detail pages to Supabase | High | Real quotes displayed |
| Quote → Project creation | High | Accepted quotes generate projects |
| Create server actions for projects | High | Projects managed in database |
| Create server actions for tasks | High | Tasks linked to projects |
| Project status transitions | High | Status workflow enforced |
| Quote status transitions | High | Draft → Sent → Accepted/Rejected |
| Lead → Customer conversion | High | Qualified leads become customers |
| Task assignment to users | Medium | Tasks linked to team members |
| Project milestone management | Medium | Milestones can be created/tracked |
| Quote PDF generation | Medium | Exportable quotes |

**Dependencies:** Phase 2 CRUD operations complete.

---

## Phase 4: Customer Portal and Documents

**Objective:** Customers can self-serve through the portal.

| Task | Priority | Expected Outcome |
|------|----------|-----------------|
| Portal data fetching from Supabase | High | Real project/quote data shown |
| Customer-specific data filtering | High | Customers see only their data |
| Document upload via Supabase Storage | High | Real file uploads work |
| Document download | High | Files can be downloaded |
| Quote accept functionality | Medium | Customers can accept quotes |
| Portal ticket submission | Medium | Customers can create support tickets |

**Dependencies:** Phase 3 complete, Supabase Storage configured.

---

## Phase 5: Reports and Automation

**Objective:** Business intelligence and workflow automation.

| Task | Priority | Expected Outcome |
|------|----------|-----------------|
| Sales report with real data | High | Actual conversion metrics |
| Revenue report with real data | High | Real revenue tracking |
| Activity logging | Medium | All actions recorded |
| Real-time notifications | Medium | In-app notification system |
| Follow-up date reminders | Medium | Automated reminders for leads |

**Dependencies:** Phase 3 workflows complete.

---

## Phase 6: AI Features

**Objective:** AI-assisted solar business operations.

| Task | Priority | Expected Outcome |
|------|----------|-----------------|
| AI-assisted system design | Low | Suggest inverter/panel configs based on usage |
| Automated quote generation | Low | Generate quotes from design + pricing rules |
| Lead scoring | Low | AI scores lead conversion probability |

**Dependencies:** All previous phases complete, sufficient data in database.

---

## Summary

| Phase | Focus | Key Deliverable | Status |
|-------|-------|----------------|--------|
| 1 | Database connection | Leads + Customers CRUD | ✅ Complete |
| 2 | Solar workflow | Surveys + Designs + Equipment | ✅ Complete |
| 3 | Quotes & Projects | Quote → Project flow | Pending |
| 4 | Customer portal | Self-service portal working | Pending |
| 5 | Reports & automation | Business intelligence | Pending |
| 6 | AI features | Smart automation | Pending |

---

## Phase 2: Complete MVP

**Objective:** All modules fully functional with real data.

| Task | Priority | Expected Outcome |
|------|----------|-----------------|
| Create server actions for site surveys | High | Surveys saved to database |
| Create server actions for system designs | High | Designs saved to database |
| Create server actions for quotes + quote items | High | Quotes with line items persisted |
| Create server actions for projects | High | Projects managed in database |
| Create server actions for tasks | High | Tasks linked to projects |
| Create server actions for support tickets | High | Tickets tracked in database |
| Create server actions for equipment | High | Equipment catalog in database |
| Wire all list pages to fetch from Supabase | High | All modules show real data |
| Wire all detail pages to fetch by ID | High | All detail views show real data |
| Add project create page | Medium | Projects can be created |
| Add task create functionality | Medium | Tasks can be created |
| Add ticket create functionality | Medium | Tickets can be created |
| Add equipment add/edit functionality | Medium | Equipment can be managed |

**Dependencies:** Phase 1 server actions pattern established.

---

## Phase 3: Solar Business Workflows

**Objective:** End-to-end solar business processes working.

| Task | Priority | Expected Outcome |
|------|----------|-----------------|
| Lead → Customer conversion | High | Qualified leads become customers |
| Quote → Project creation | High | Accepted quotes generate projects |
| Project status transitions | High | Status workflow enforced |
| Quote status transitions | High | Draft → Sent → Accepted/Rejected |
| Lead status updates | High | Status changes saved |
| Task assignment to users | Medium | Tasks linked to team members |
| Project milestone management | Medium | Milestones can be created/tracked |
| Equipment margin calculator | Medium | Real pricing calculations |
| Quote PDF generation | Medium | Exportable quotes |
| Compliance certificate generation | Low | Regulatory documents |

**Dependencies:** Phase 2 CRUD operations complete.

---

## Phase 4: Customer Portal and Documents

**Objective:** Customers can self-serve through the portal.

| Task | Priority | Expected Outcome |
|------|----------|-----------------|
| Portal data fetching from Supabase | High | Real project/quote data shown |
| Customer-specific data filtering | High | Customers see only their data |
| Document upload via Supabase Storage | High | Real file uploads work |
| Document download | High | Files can be downloaded |
| Quote accept functionality | Medium | Customers can accept quotes |
| Portal ticket submission | Medium | Customers can create support tickets |
| Email notifications on ticket creation | Medium | Team notified of new tickets |
| Document sharing controls | Low | Access control for documents |

**Dependencies:** Phase 2 complete, Supabase Storage configured.

---

## Phase 5: Reports and Automation

**Objective:** Business intelligence and workflow automation.

| Task | Priority | Expected Outcome |
|------|----------|-----------------|
| Sales report with real data | High | Actual conversion metrics |
| Revenue report with real data | High | Real revenue tracking |
| Project pipeline report | Medium | Real project status distribution |
| Support metrics report | Medium | Real ticket resolution data |
| Activity logging | Medium | All actions recorded |
| Real-time notifications | Medium | In-app notification system |
| Follow-up date reminders | Medium | Automated reminders for leads |
| Quote expiry automation | Low | Auto-expire old quotes |
| Dashboard charts with Recharts | Low | Interactive visualizations |

**Dependencies:** Phase 3 workflows complete.

---

## Phase 6: AI Features

**Objective:** AI-assisted solar business operations.

| Task | Priority | Expected Outcome |
|------|----------|-----------------|
| AI-assisted system design | Low | Suggest inverter/panel configs based on usage |
| Automated quote generation | Low | Generate quotes from design + pricing rules |
| Lead scoring | Low | AI scores lead conversion probability |
| Predictive project timelines | Low | Estimate installation duration |
| Chatbot for customer support | Low | Automated customer responses |
| Document OCR | Low | Extract data from uploaded documents |

**Dependencies:** All previous phases complete, sufficient data in database.

---

## Summary

| Phase | Focus | Key Deliverable |
|-------|-------|----------------|
| 1 | Database connection | Real CRUD operations |
| 2 | Complete MVP | All modules functional |
| 3 | Business workflows | Lead → Quote → Project flow |
| 4 | Customer portal | Self-service portal working |
| 5 | Reports & automation | Business intelligence |
| 6 | AI features | Smart automation |
