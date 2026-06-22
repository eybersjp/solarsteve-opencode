# Database and Data Model — Solar Steve

## Overview

- **Database:** PostgreSQL via Supabase
- **Schema location:** `supabase/schema.sql`
- **TypeScript types:** `src/types/database.ts`
- **Total tables:** 18
- **Total ENUM types:** 14
- **Multi-tenancy:** Yes — all tenant-scoped tables have `company_id` foreign key
- **Row-Level Security:** Yes — RLS policies deployed via dynamic PL/pgSQL loop

## ENUM Types

| ENUM | Values |
|------|--------|
| `user_role` | super_admin, company_admin, sales_rep, project_manager, engineer, installer, customer |
| `lead_status` | new_lead, contacted, qualified, site_visit_booked, quote_in_progress, quote_sent, negotiation, won, lost |
| `lead_source` | website, referral, facebook, google_ads, whatsapp, walk_in, existing_customer, partner_epc, other |
| `customer_type` | residential, commercial, industrial, agricultural, body_corporate, school, retail, warehouse, factory |
| `system_type` | backup, hybrid, grid_tied, off_grid |
| `quote_status` | draft, sent, viewed, accepted, rejected, expired |
| `project_status` | approved, deposit_paid, design_finalised, materials_ordered, installation_scheduled, installation_in_progress, installation_complete, commissioning_in_progress, commissioned, handover_complete, closed |
| `task_status` | todo, in_progress, waiting, done, blocked |
| `task_priority` | low, medium, high, critical |
| `ticket_status` | new, assigned, in_progress, waiting_customer, waiting_parts, resolved, closed |
| `ticket_category` | inverter_fault, battery_fault, solar_production, monitoring, breaker_tripping, no_backup, low_savings, communication, customer_training, other |
| `document_type` | quote_doc, proposal, site_survey, sld, invoice, proof_of_payment, compliance_certificate, commissioning_report, warranty, datasheet, manual, signed_acceptance, photos, other |
| `equipment_category` | inverter, battery, solar_panel, mounting, protection, cable, combiner_box, monitoring, accessory |

## Tables

### Core Tenant Tables

#### companies
| Column | Type | Constraints |
|--------|------|------------|
| id | UUID | PK, default gen_random_uuid() |
| name | TEXT | NOT NULL |
| slug | TEXT | UNIQUE, NOT NULL |
| logo_url | TEXT | nullable |
| phone | TEXT | nullable |
| email | TEXT | nullable |
| address | TEXT | nullable |
| created_at | TIMESTAMPTZ | default NOW() |
| updated_at | TIMESTAMPTZ | default NOW() |

#### users
| Column | Type | Constraints |
|--------|------|------------|
| id | UUID | PK, FK -> auth.users(id) ON DELETE CASCADE |
| email | TEXT | NOT NULL |
| full_name | TEXT | NOT NULL |
| phone | TEXT | nullable |
| avatar_url | TEXT | nullable |
| created_at | TIMESTAMPTZ | default NOW() |
| updated_at | TIMESTAMPTZ | default NOW() |

#### company_members
| Column | Type | Constraints |
|--------|------|------------|
| id | UUID | PK, default gen_random_uuid() |
| company_id | UUID | FK -> companies(id) ON DELETE CASCADE |
| user_id | UUID | FK -> users(id) ON DELETE CASCADE |
| role | user_role | NOT NULL, default 'sales_rep' |
| is_active | BOOLEAN | default TRUE |
| created_at | TIMESTAMPTZ | default NOW() |
| | | UNIQUE(company_id, user_id) |

### CRM Tables

#### customers
| Column | Type | Constraints |
|--------|------|------------|
| id | UUID | PK |
| company_id | UUID | FK -> companies(id) |
| name | TEXT | NOT NULL |
| company_name | TEXT | nullable |
| email | TEXT | nullable |
| phone | TEXT | nullable |
| whatsapp | TEXT | nullable |
| address | TEXT | nullable |
| customer_type | customer_type | default 'residential' |
| notes | TEXT | nullable |
| created_by | UUID | FK -> users(id) |
| created_at | TIMESTAMPTZ | default NOW() |
| updated_at | TIMESTAMPTZ | default NOW() |

#### leads
| Column | Type | Constraints |
|--------|------|------------|
| id | UUID | PK |
| company_id | UUID | FK -> companies(id) |
| customer_id | UUID | FK -> customers(id), nullable |
| assigned_to | UUID | FK -> users(id), nullable |
| first_name | TEXT | NOT NULL |
| last_name | TEXT | nullable |
| email | TEXT | nullable |
| phone | TEXT | nullable |
| whatsapp | TEXT | nullable |
| site_address | TEXT | nullable |
| source | lead_source | default 'website' |
| status | lead_status | default 'new_lead' |
| electricity_usage_kwh | NUMERIC | nullable |
| monthly_electricity_spend | NUMERIC | nullable |
| property_type | TEXT | nullable |
| solar_interest | TEXT | nullable |
| notes | TEXT | nullable |
| follow_up_date | DATE | nullable |
| created_by | UUID | FK -> users(id) |
| created_at | TIMESTAMPTZ | default NOW() |
| updated_at | TIMESTAMPTZ | default NOW() |

### Project Tables

#### site_surveys
| Column | Type | Constraints |
|--------|------|------------|
| id | UUID | PK |
| company_id | UUID | FK -> companies(id) |
| lead_id | UUID | FK -> leads(id), nullable |
| customer_id | UUID | FK -> customers(id), nullable |
| project_id | UUID | nullable |
| site_address | TEXT | NOT NULL |
| gps_lat, gps_lng | NUMERIC | nullable |
| roof_type, roof_condition, roof_orientation | TEXT | nullable |
| available_roof_space | NUMERIC | nullable |
| shading_notes | TEXT | nullable |
| db_board_condition, main_breaker_size | TEXT | nullable |
| phase_type | TEXT | default 'single_phase' |
| existing_inverter, existing_battery, existing_panels | TEXT | nullable |
| generator_present | BOOLEAN | default FALSE |
| avg_monthly_usage_kwh | NUMERIC | nullable |
| backup_requirements, critical_loads | TEXT | nullable |
| geysers, underfloor_heating, pool_pump, air_conditioners | BOOLEAN | default FALSE |
| special_loads, technician_notes | TEXT | nullable |
| completed_by | UUID | FK -> users(id) |
| completed_at | TIMESTAMPTZ | nullable |
| created_at, updated_at | TIMESTAMPTZ | default NOW() |

#### system_designs
| Column | Type | Constraints |
|--------|------|------------|
| id | UUID | PK |
| company_id | UUID | FK -> companies(id) |
| lead_id, project_id, customer_id | UUID | nullable FKs |
| system_type | system_type | NOT NULL |
| inverter_brand, inverter_model | TEXT | nullable |
| inverter_size_kw | NUMERIC | nullable |
| num_inverters | INT | default 1 |
| battery_brand, battery_model | TEXT | nullable |
| battery_capacity_kwh | NUMERIC | nullable |
| num_batteries | INT | default 0 |
| panel_brand | TEXT | nullable |
| panel_wattage | INT | nullable |
| num_panels | INT | nullable |
| total_pv_kwp | NUMERIC | nullable |
| mounting_type | TEXT | nullable |
| est_daily_production, est_monthly_production, est_savings | NUMERIC | nullable |
| backup_load_notes, technical_notes | TEXT | nullable |
| designed_by | UUID | FK -> users(id) |
| created_at, updated_at | TIMESTAMPTZ | default NOW() |

#### quotes
| Column | Type | Constraints |
|--------|------|------------|
| id | UUID | PK |
| company_id | UUID | FK -> companies(id) |
| lead_id, customer_id, design_id, project_id | UUID | nullable FKs |
| quote_number | TEXT | NOT NULL |
| status | quote_status | default 'draft' |
| equipment_cost, labour_cost, materials_cost, compliance_cost | NUMERIC | default 0 |
| optional_extras, discount, vat_amount, total_price | NUMERIC | default 0 |
| payment_terms, terms_conditions, notes | TEXT | nullable |
| validity_date | DATE | nullable |
| sent_at, viewed_at, accepted_at | TIMESTAMPTZ | nullable |
| created_by | UUID | FK -> users(id) |
| created_at, updated_at | TIMESTAMPTZ | default NOW() |

#### quote_items
| Column | Type | Constraints |
|--------|------|------------|
| id | UUID | PK |
| quote_id | UUID | FK -> quotes(id) ON DELETE CASCADE |
| description | TEXT | NOT NULL |
| category | TEXT | nullable |
| quantity | INT | default 1 |
| unit_price | NUMERIC | default 0 |
| total | NUMERIC | default 0 |
| created_at | TIMESTAMPTZ | default NOW() |

#### projects
| Column | Type | Constraints |
|--------|------|------------|
| id | UUID | PK |
| company_id | UUID | FK -> companies(id) |
| lead_id, customer_id, quote_id, design_id | UUID | nullable FKs |
| project_number | TEXT | NOT NULL |
| title | TEXT | NOT NULL |
| status | project_status | default 'approved' |
| project_manager_id | UUID | FK -> users(id), nullable |
| assigned_installers | UUID[] | array |
| site_address | TEXT | nullable |
| installation_date, commissioning_date | DATE | nullable |
| notes | TEXT | nullable |
| created_by | UUID | FK -> users(id) |
| created_at, updated_at | TIMESTAMPTZ | default NOW() |

#### project_tasks
| Column | Type | Constraints |
|--------|------|------------|
| id | UUID | PK |
| company_id | UUID | FK -> companies(id) |
| project_id | UUID | FK -> projects(id) ON DELETE CASCADE |
| title | TEXT | NOT NULL |
| description | TEXT | nullable |
| assigned_to | UUID | FK -> users(id), nullable |
| due_date | DATE | nullable |
| priority | task_priority | default 'medium' |
| status | task_status | default 'todo' |
| checklist | JSONB | default '[]' |
| created_by | UUID | FK -> users(id) |
| created_at, updated_at | TIMESTAMPTZ | default NOW() |

#### project_milestones
| Column | Type | Constraints |
|--------|------|------------|
| id | UUID | PK |
| company_id | UUID | FK -> companies(id) |
| project_id | UUID | FK -> projects(id) ON DELETE CASCADE |
| title | TEXT | NOT NULL |
| description | TEXT | nullable |
| due_date | DATE | nullable |
| completed_at | TIMESTAMPTZ | nullable |
| is_completed | BOOLEAN | default FALSE |
| created_at | TIMESTAMPTZ | default NOW() |

### Operations Tables

#### documents
| Column | Type | Constraints |
|--------|------|------------|
| id | UUID | PK |
| company_id | UUID | FK -> companies(id) |
| customer_id, lead_id, quote_id, project_id | UUID | nullable FKs |
| document_type | document_type | NOT NULL |
| title | TEXT | NOT NULL |
| file_url | TEXT | NOT NULL |
| file_size | INT | nullable |
| mime_type | TEXT | nullable |
| uploaded_by | UUID | FK -> users(id) |
| created_at | TIMESTAMPTZ | default NOW() |

#### support_tickets
| Column | Type | Constraints |
|--------|------|------------|
| id | UUID | PK |
| company_id | UUID | FK -> companies(id) |
| customer_id, project_id | UUID | nullable FKs |
| ticket_number | TEXT | NOT NULL |
| issue_category | ticket_category | NOT NULL |
| priority | task_priority | default 'medium' |
| description | TEXT | NOT NULL |
| assigned_to | UUID | FK -> users(id), nullable |
| status | ticket_status | default 'new' |
| resolution | TEXT | nullable |
| created_at, updated_at, closed_at | TIMESTAMPTZ | nullable |

#### equipment
| Column | Type | Constraints |
|--------|------|------------|
| id | UUID | PK |
| company_id | UUID | FK -> companies(id) |
| brand | TEXT | NOT NULL |
| model | TEXT | NOT NULL |
| category | equipment_category | NOT NULL |
| size_rating | TEXT | nullable |
| cost_price, selling_price | NUMERIC | nullable |
| supplier | TEXT | nullable |
| datasheet_url | TEXT | nullable |
| warranty_period | TEXT | nullable |
| notes | TEXT | nullable |
| created_at, updated_at | TIMESTAMPTZ | default NOW() |

### System Tables

#### activity_logs
| Column | Type | Constraints |
|--------|------|------------|
| id | UUID | PK |
| company_id | UUID | FK -> companies(id) |
| user_id | UUID | FK -> users(id), nullable |
| action | TEXT | NOT NULL |
| entity_type | TEXT | NOT NULL |
| entity_id | UUID | nullable |
| details | JSONB | nullable |
| created_at | TIMESTAMPTZ | default NOW() |

#### notifications
| Column | Type | Constraints |
|--------|------|------------|
| id | UUID | PK |
| user_id | UUID | FK -> users(id) |
| company_id | UUID | FK -> companies(id) |
| title | TEXT | NOT NULL |
| message | TEXT | nullable |
| type | TEXT | nullable |
| entity_type | TEXT | nullable |
| entity_id | UUID | nullable |
| is_read | BOOLEAN | default FALSE |
| created_at | TIMESTAMPTZ | default NOW() |

## Relationships

```mermaid
erDiagram
    companies ||--o{ company_members : has
    companies ||--o{ customers : has
    companies ||--o{ leads : has
    companies ||--o{ site_surveys : has
    companies ||--o{ system_designs : has
    companies ||--o{ quotes : has
    companies ||--o{ projects : has
    companies ||--o{ project_tasks : has
    companies ||--o{ project_milestones : has
    companies ||--o{ documents : has
    companies ||--o{ support_tickets : has
    companies ||--o{ equipment : has
    companies ||--o{ activity_logs : has
    companies ||--o{ notifications : has

    users ||--o{ company_members : member_of
    users ||--o{ leads : assigned
    users ||--o{ customers : created
    users ||--o{ projects : manages
    users ||--o{ project_tasks : assigned
    users ||--o{ documents : uploaded
    users ||--o{ support_tickets : assigned
    users ||--o{ notifications : receives

    leads ||--o{ site_surveys : surveyed
    leads ||--o{ system_designs : designed
    leads ||--o{ quotes : quoted
    leads ||--o{ projects : projects

    customers ||--o{ leads : has
    customers ||--o{ quotes : has
    customers ||--o{ projects : has
    customers ||--o{ support_tickets : has

    projects ||--o{ project_tasks : has
    projects ||--o{ project_milestones : has
    projects ||--o{ documents : has

    quotes ||--|| quote_items : contains
```

## Indexes

| Table | Index | Column |
|-------|-------|--------|
| company_members | idx_company_members_company | company_id |
| company_members | idx_company_members_user | user_id |
| customers | idx_customers_company | company_id |
| leads | idx_leads_company | company_id |
| leads | idx_leads_status | status |
| leads | idx_leads_assigned | assigned_to |
| leads | idx_leads_customer | customer_id |
| site_surveys | idx_site_surveys_company | company_id |
| site_surveys | idx_site_surveys_lead | lead_id |
| system_designs | idx_system_designs_company | company_id |
| system_designs | idx_system_designs_lead | lead_id |
| quotes | idx_quotes_company | company_id |
| quotes | idx_quotes_lead | lead_id |
| quotes | idx_quotes_customer | customer_id |
| quote_items | idx_quote_items_quote | quote_id |
| projects | idx_projects_company | company_id |
| projects | idx_projects_status | status |
| projects | idx_projects_customer | customer_id |
| project_tasks | idx_project_tasks_company | company_id |
| project_tasks | idx_project_tasks_project | project_id |
| project_tasks | idx_project_tasks_assigned | assigned_to |
| project_milestones | idx_project_milestones_project | project_id |
| documents | idx_documents_company | company_id |
| support_tickets | idx_support_tickets_company | company_id |
| equipment | idx_equipment_company | company_id |
| activity_logs | idx_activity_logs_company | company_id |
| activity_logs | idx_activity_logs_entity | entity_type, entity_id |
| notifications | idx_notifications_user | user_id |

## Multi-Tenancy Support

- All tenant-scoped tables have `company_id UUID NOT NULL REFERENCES companies(id)`
- RLS policies enforce data isolation via a `user_company_ids()` function
- The function returns all company IDs the current user belongs to
- Dynamic PL/pgSQL loop generates SELECT/INSERT/UPDATE/DELETE policies for each tenant table
- Special policies for `quote_items` (access through parent quote) and `users`/`company_members` (access through membership)

## Seed Data

**No seed data exists.** The database is empty after schema deployment. The only sample data is 5 hardcoded leads in `src/lib/sample-data.ts` used for UI display.

## Data Model Risks

1. **No unique constraint on quote_number or project_number** — duplicates could be generated
2. **No cascade deletes** — most FK relationships don't have ON DELETE CASCADE (except company_members, project_tasks, quote_items)
3. **assigned_installers uses UUID[]** — PostgreSQL arrays are less queryable than a join table
4. **checklist in project_tasks uses JSONB** — no validation at database level
5. **No updated_at trigger** — `updated_at` is not automatically set on UPDATE
6. **No audit trail** — activity_logs table exists but is not populated
