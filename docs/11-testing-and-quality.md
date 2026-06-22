# Testing and Quality — Solar Steve

## Testing Tools

| Tool | Status |
|------|--------|
| Jest | **Not installed** |
| React Testing Library | **Not installed** |
| Playwright / Cypress | **Not installed** |
| Vitest | **Not installed** |

## Existing Test Files

**None.** Zero test files exist anywhere in the codebase.

## How to Run Tests

No test command exists. `package.json` has no `test` script.

## Lint Setup

- **ESLint 9** with flat config format
- Config: `eslint.config.mjs`
- Uses: `eslint-config-next/core-web-vitals` + `eslint-config-next/typescript`
- Ignores: `.next/**`, `out/**`, `build/**`, `next-env.d.ts`

```bash
npm run lint
```

## TypeScript Setup

- **TypeScript 5** with strict mode
- Config: `tsconfig.json`
- `noEmit: true` (Next.js handles compilation)
- Path alias: `@/*` → `./src/*`
- Type checking runs as part of `npm run build`

## Build Verification

```bash
npm run build
```

Expected: Compiles successfully, TypeScript passes, 29 routes generated.

## Missing Tests

| Area | Priority | Notes |
|------|----------|-------|
| Unit tests for `calculations.ts` | High | Pure functions, easy to test |
| Unit tests for `constants.ts` | Medium | Static data validation |
| Integration tests for auth flow | High | Register, login, session |
| Component tests for forms | High | Lead form, customer form, etc. |
| E2E tests for main workflows | Medium | Lead → Quote → Project |
| API/Server action tests | High | Once server actions are implemented |

## Recommended Test Coverage

### Phase 1: Unit Tests
- `src/lib/calculations.ts` — all calculation functions
- `src/lib/constants.ts` — enum completeness
- `src/types/database.ts` — type compatibility with schema

### Phase 2: Component Tests
- Form validation (lead, customer, site survey, design, quote)
- DataTable rendering and search
- StatusBadge color mapping
- Navigation routing

### Phase 3: Integration Tests
- Auth flow (register → login → session → logout)
- CRUD operations (once implemented)
- Multi-tenant data isolation

### Phase 4: E2E Tests
- Lead to quote workflow
- Project management workflow
- Customer portal workflow

## Manual QA Checklist

### Authentication
- [ ] Register a new user
- [ ] Login with registered user
- [ ] Redirect to login when unauthenticated
- [ ] Redirect to dashboard when authenticated on auth pages
- [ ] Logout clears session

### Dashboard
- [ ] Dashboard loads without errors
- [ ] Stat cards render
- [ ] Pipeline chart renders
- [ ] Activity feed renders

### Navigation
- [ ] All 13 sidebar links work
- [ ] Active route highlighting works
- [ ] Mobile hamburger menu toggles sidebar
- [ ] Back button works on detail pages

### Forms
- [ ] Required field validation works
- [ ] Form submission shows toast (mock)
- [ ] Form resets after submission
- [ ] Cancel button navigates back

### Data Tables
- [ ] Search filters results
- [ ] Column sorting works
- [ ] Pagination works
- [ ] Row actions dropdown opens

### Responsive Design
- [ ] Dashboard looks good on desktop (1920px)
- [ ] Dashboard looks good on tablet (768px)
- [ ] Dashboard looks good on mobile (375px)
- [ ] Sidebar collapses on mobile
- [ ] Tables scroll horizontally on mobile

### Build
- [ ] `npm run build` passes
- [ ] `npm run lint` passes
- [ ] No TypeScript errors
