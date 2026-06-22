# Solar Steve — Documentation Index

Complete documentation for the Solar Steve / SSTECH Solar CRM platform.

## Read This First

| File | Purpose |
|---|---|
| [AUDIT_REVIEW.md](AUDIT_REVIEW.md) | Independent review of the uploaded documentation pack, status accuracy, and alignment with the app brief. |
| [00-current-status.md](00-current-status.md) | Corrected current status of the app. Start here before asking any AI builder to continue development. |
| [14-next-opencode-prompt.md](14-next-opencode-prompt.md) | Ready-to-paste Opencode prompt for the next backend-wiring phase. |

## Documentation Files

| # | File | Description |
|---|---|---|
| 00 | [Current Status](00-current-status.md) | Current app status, implemented UI, missing backend, known limitations, and next priorities. |
| 01 | [Product Brief](01-product-brief.md) | Product vision, target users, business problem, workflows, MVP scope, and roadmap. |
| 02 | [Technical Architecture](02-technical-architecture.md) | Framework, backend, auth, data flow, route structure, and architecture risks. |
| 03 | [Folder Structure](03-folder-structure.md) | Important directories, files, and responsibilities. |
| 04 | [Database & Data Model](04-database-and-data-model.md) | Tables, ENUMs, relationships, RLS, indexes, and data model risks. |
| 05 | [Auth & Permissions](05-auth-and-permissions.md) | Supabase auth flow, roles, permissions, middleware, and security gaps. |
| 06 | [Feature Inventory](06-feature-inventory.md) | Corrected feature-by-feature inventory separating UI coverage from functional readiness. |
| 07 | [UI & Design System](07-ui-and-design-system.md) | Theme, layout, components, status badges, responsiveness, and design improvements. |
| 08 | [Setup & Local Development](08-setup-and-local-development.md) | Beginner-friendly local setup, Supabase setup, commands, and troubleshooting. |
| 09 | [Environment Variables](09-environment-variables.md) | Required and optional environment variables. |
| 10 | [Deployment Guide](10-deployment-guide.md) | Vercel/Supabase deployment notes and production checklist. |
| 11 | [Testing & Quality](11-testing-and-quality.md) | Current testing/lint/build state and recommended test coverage. |
| 12 | [Roadmap](12-roadmap.md) | Phased development plan from prototype to AI-assisted SaaS. |
| 13 | [AI Builder Handoff](13-ai-builder-handoff.md) | Guidance for future AI builders continuing development. |
| 14 | [Next Opencode Prompt](14-next-opencode-prompt.md) | Focused implementation prompt for Phase 1 backend wiring. |

## Current Status in One Line

Solar Steve currently appears to be a **prototype/UI shell with Supabase Auth and a documented database schema**, not yet a functional MVP because most modules still use hardcoded data and mock submissions.

## Recommended Next Step

Use [14-next-opencode-prompt.md](14-next-opencode-prompt.md) to instruct Opencode to wire the first real backend phase: tenant context, Leads CRUD, Customers CRUD, activity logging, dynamic user info, and basic RBAC.
