# Product Brief — Solar Steve

## Product Vision

Solar Steve is a modern SaaS platform that helps South African solar companies manage their entire business — from lead capture and sales through to installation, commissioning, and ongoing customer support — in one place.

## Target Users

| User Role | Description |
|-----------|-------------|
| **Company Admin** | Business owner or manager who oversees operations, team, and settings |
| **Sales Representative** | Captures leads, manages the sales pipeline, creates quotes |
| **Project Manager** | Plans and tracks installations, assigns tasks, monitors progress |
| **Engineer** | Designs systems, conducts site surveys, creates technical specifications |
| **Installer / Technician** | Performs installations, reports progress, handles support tickets |
| **Customer** | Views their project, quote, documents, and submits support requests |

## Primary Market

**South African solar industry** — including residential installers, commercial EPCs, solar retailers, and maintenance companies operating across South Africa.

The platform is designed for the South African context:
- Loadshedding and backup power workflows
- ZAR currency throughout
- South African property types and electrical standards
- Local equipment brands and suppliers
- Eskom/municipal tariff calculations

## Core Business Problem Solved

Solar companies in South Africa currently manage their operations across spreadsheets, WhatsApp, email, and disconnected tools. This leads to:
- Lost leads and missed follow-ups
- Inconsistent quoting and pricing
- Project delays from poor visibility
- Difficulty tracking installations and commissioning
- Poor customer communication
- No centralized document management
- Inability to measure business performance

Solar Steve provides a single platform that connects the entire solar business workflow.

## Core Value Proposition

> "Run your solar business from one platform — from lead to commissioning."

- **Capture every lead** — never lose a potential customer again
- **Quote faster** — professional quotes with equipment pricing and VAT
- **Track every project** — from approval through installation to handover
- **Support your customers** — ticket system, document sharing, customer portal
- **Know your numbers** — sales reports, revenue forecasts, conversion rates

## Main Workflows

### 1. Lead to Quote
```
Lead captured → Contacted → Qualified → Site visit booked → Site survey completed → System designed → Quote created → Quote sent → Won/Lost
```

### 2. Quote to Project
```
Quote accepted → Project created → Materials ordered → Installation scheduled → Installation in progress → Installation complete → Commissioning → Handover
```

### 3. Customer Support
```
Ticket submitted → Assigned to technician → In progress → Resolved → Closed
```

### 4. Customer Self-Service
```
Customer logs into portal → Views project status → Downloads documents → Submits support ticket
```

## MVP Scope

The MVP includes:

- **Authentication** — Register, login, session management
- **Dashboard** — KPI overview, pipeline visualization
- **Lead Management (CRM)** — Full lead lifecycle with status tracking
- **Customer Management** — Customer database with contact details
- **Site Surveys** — Multi-section survey forms (roof, electrical, loads)
- **System Designs** — Inverter, battery, panel configuration
- **Quote Builder** — Line items, VAT calculation, quote generation
- **Project Management** — Status tracking, milestones, tasks
- **Task Management** — Priority, status, assignment
- **Document Management** — Upload, categorize, download
- **Support Tickets** — Issue tracking with categories and priority
- **Equipment Database** — Product catalog with pricing
- **Customer Portal** — Project view, quote view, documents, support
- **Reports & Analytics** — Sales, project, support, and revenue metrics
- **Settings** — Company profile, team management

## Future Roadmap

| Phase | Features |
|-------|----------|
| **Phase 2** | Real Supabase CRUD, server actions, data fetching |
| **Phase 3** | File uploads (Supabase Storage), PDF generation, email notifications |
| **Phase 4** | Role-based access control enforcement, multi-tenant isolation |
| **Phase 5** | Calendar/scheduling, real-time notifications, activity logging |
| **Phase 6** | AI-assisted system design, automated quote generation, WhatsApp integration |
| **Phase 7** | Mobile app, offline support, field technician tools |

## Non-Goals for Current Build

- Accounting/invoicing integration (use existing accounting software)
- Inventory management with stock tracking
- HR/payroll functionality
- Multi-language support (English only for now)
- White-label reselling
- IoT device monitoring (real-time inverter data)
- Mobile native app
