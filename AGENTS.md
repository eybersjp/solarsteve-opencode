<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Agent Skills Integration (addyosmani/agent-skills)

This project uses the **agent-skills** framework for production-grade engineering workflows. Skills are located in `.agent-skills/skills/`.

## OpenCode Integration Rules

### Core Rules

- If a task matches a skill, you MUST invoke it using the `skill` tool
- Skills are located in `.agent-skills/skills/<skill-name>/SKILL.md`
- Never implement directly if a skill applies
- Always follow the skill instructions exactly (do not partially apply them)

### Intent → Skill Mapping

The agent should automatically map user intent to skills:

- Feature / new functionality → `spec-driven-development`, then `incremental-implementation`, `test-driven-development`
- Planning / breakdown → `planning-and-task-breakdown`
- Bug / failure / unexpected behavior → `debugging-and-error-recovery`
- Code review → `code-review-and-quality`
- Refactoring / simplification → `code-simplification`
- API or interface design → `api-and-interface-design`
- UI work → `frontend-ui-engineering`
- Research / unknown territory → `source-driven-development`
- High-stakes decisions → `doubt-driven-development`

### Lifecycle Mapping (Implicit Commands)

OpenCode does not support slash commands like `/spec` or `/plan`.

Instead, the agent must internally follow this lifecycle:

- DEFINE → `spec-driven-development`
- PLAN → `planning-and-task-breakdown`
- BUILD → `incremental-implementation` + `test-driven-development`
- VERIFY → `debugging-and-error-recovery`
- REVIEW → `code-review-and-quality`
- SHIP → `shipping-and-launch`

### Execution Model

For every request:

1. Determine if any skill applies (even 1% chance)
2. Invoke the appropriate skill using the `skill` tool
3. Follow the skill workflow strictly
4. Only proceed to implementation after required steps (spec, plan, etc.) are complete

### Anti-Rationalization

The following thoughts are incorrect and must be ignored:

- "This is too small for a skill"
- "I can just quickly implement this"
- "I'll gather context first"

Correct behavior:

- Always check for and use skills first

This ensures OpenCode behaves similarly to Claude Code with full workflow enforcement.

---

## Project Context

**Solar Steve** — SaaS solar business CRM for South African solar companies
- Next.js 16 + TypeScript + Tailwind CSS v4 + shadcn/ui + Supabase
- Multi-tenant with company_id isolation + RLS
- 7 user roles: super_admin, company_admin, sales_rep, project_manager, engineer, installer, customer

### Current Phase Status
- Phase 1 ✅: Auth, Leads, Customers → Supabase
- Phase 2 ✅: Site Surveys, System Designs, Equipment → Supabase
- Phase 3 📋: Quotes + Projects (next)

### Key Patterns Established
- Server actions: `"use server"` directive, Zod validation, `requireUser()`, activity logging
- Data fetchers: `requireUser()` → company-scoped queries
- Forms: react-hook-form + Zod, or manual useState for simple forms
- Calculations: PV size, battery capacity, monthly production, savings (in design-form.tsx)

---

## Skill Directory

Skills available in `.agent-skills/skills/`:
- **Define**: `interview-me`, `idea-refine`, `spec-driven-development`
- **Plan**: `planning-and-task-breakdown`
- **Build**: `incremental-implementation`, `test-driven-development`, `context-engineering`, `source-driven-development`, `doubt-driven-development`, `frontend-ui-engineering`, `api-and-interface-design`
- **Verify**: `browser-testing-with-devtools`, `debugging-and-error-recovery`
- **Review**: `code-review-and-quality`, `code-simplification`, `security-and-hardening`, `performance-optimization`
- **Ship**: `git-workflow-and-versioning`, `ci-cd-and-automation`, `deprecation-and-migration`, `documentation-and-adrs`, `observability-and-instrumentation`, `shipping-and-launch`
- **Meta**: `using-agent-skills`