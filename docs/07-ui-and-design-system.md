# UI and Design System — Solar Steve

## Theme Colors

The app uses Tailwind CSS v4 with CSS variables defined in `src/app/globals.css`.

### Light Mode (current default)

| Token | Value | Usage |
|-------|-------|-------|
| `--background` | oklch(1 0 0) | Page background (white) |
| `--foreground` | oklch(0.145 0 0) | Main text (near-black) |
| `--card` | oklch(1 0 0) | Card background (white) |
| `--primary` | oklch(0.205 0 0) | Primary buttons/elements (dark) |
| `--primary-foreground` | oklch(0.985 0 0) | Text on primary (white) |
| `--secondary` | oklch(0.97 0 0) | Secondary backgrounds (light gray) |
| `--muted` | oklch(0.97 0 0) | Muted backgrounds |
| `--muted-foreground` | oklch(0.556 0 0) | Muted text (gray) |
| `--destructive` | oklch(0.577 0.245 27.325) | Error/delete actions (red) |
| `--border` | oklch(0.922 0 0) | Border color (light gray) |

### Dark Mode (defined but not active)

| Token | Value | Usage |
|-------|-------|-------|
| `--background` | oklch(0.145 0 0) | Dark page background |
| `--card` | oklch(0.205 0 0) | Dark card background |
| `--sidebar` | oklch(0.205 0 0) | Dark sidebar |

### Brand Colors (not in CSS variables — used inline)

| Color | Tailwind Class | Usage |
|-------|---------------|-------|
| Solar Yellow | `bg-yellow-500` | Sidebar logo, accents, active nav items |
| Electric Blue | `text-blue-600` | Stat card icons, links |
| Dark Navy | `bg-slate-900` / `bg-slate-950` | Sidebar background |
| White | `bg-white` | Cards, topbar |

**Note:** The intended brand style (dark navy base, solar yellow accents, electric blue accents, white cards) is implemented through Tailwind utility classes, not CSS variables. The shadcn theme uses neutral grays.

## Typography

- **Font:** Geist (sans-serif) + Geist Mono (monospace) via `next/font/google`
- **Headings:** Geist, bold weight, sizes from `text-lg` to `text-2xl`
- **Body:** Geist, normal weight, `text-sm` to `text-base`
- **Monospace:** Geist Mono for code/numbers
- **Heading font variable:** `--font-heading` mapped to `--font-sans`

## Layout Patterns

### Dashboard Layout (`src/components/layout/dashboard-layout.tsx`)

```
+---+-------------------+
|   |     Topbar        |
| S |  (search, notif,  |
| I |   avatar)         |
| D |-------------------|
| E |                   |
| B |     Content       |
| A |     Area          |
| R |                   |
+---+-------------------+
```

- Sidebar: Fixed 264px width, dark slate background, full height
- Topbar: Full width, white background, 64px height
- Content: Scrollable, light gray background (`bg-gray-50` or `bg-muted/30`)
- Responsive: Sidebar hidden on mobile, toggle via hamburger menu

### Auth Layout (`src/app/(auth)/layout.tsx`)

```
+---+---+
|   |   |
| B | F |
| R | O |
| A | R |
| N | M |
| D |   |
+---+---+
```

- Left: Branding panel (dark background, features list) — hidden on mobile
- Right: Form area (white background)

### Portal Layout (`src/app/(portal)/layout.tsx`)

```
+---+---+
| Logo | Customer Portal |
+---+---+
|   Content   |
+---+---+
```

- Simple centered layout with header
- Max-width 5xl (1024px)

## Sidebar Navigation

- Dark navy background (`bg-slate-900`)
- Solar yellow logo icon (`bg-yellow-500`)
- 13 navigation items with Lucide icons
- Active item: yellow text + yellow background tint
- Inactive item: slate-400 text
- Hover: slate-800 background
- User profile at bottom (hardcoded name/email)
- Fixed position on desktop, overlay on mobile

## Card Styles

- White background, subtle border, rounded corners
- `CardHeader` + `CardContent` structure
- Consistent padding (p-6)
- Used for: stat cards, form sections, detail panels, list containers

## Button Styles

shadcn/ui Button component with variants:

| Variant | Usage |
|---------|-------|
| `default` | Primary actions (Create, Submit) |
| `destructive` | Delete/remove actions |
| `outline` | Secondary actions (Cancel, Back) |
| `secondary` | Tertiary actions |
| `ghost` | Icon buttons, table row actions |
| `link` | Text links |

Sizes: `default`, `sm`, `lg`, `icon`

## Form Styles

- Forms built with `react-hook-form` + Zod validation
- Consistent field layout: Label above Input/Select/Textarea
- Error messages displayed below fields in red text
- Form sections wrapped in Cards with CardHeader titles
- Responsive grid: `grid grid-cols-1 md:grid-cols-2 gap-4`
- Required fields marked with `*` or `required` attribute

## Table / List Patterns

- TanStack React Table for data tables
- Reusable `DataTable` component with:
  - Column sorting (multi-column)
  - Column filtering
  - Column visibility toggle
  - Row selection
  - Client-side pagination
  - Optional search input
- Consistent columns: Name/title, status badges, dates, actions dropdown
- Row actions via shadcn DropdownMenu

## Status Badges

- Reusable `StatusBadge` component
- Pill-shaped (`rounded-full`)
- Color-coded based on status value
- Colors defined in `src/lib/constants.ts` for each status type
- Consistent pattern: `bg-{color}-100 text-{color}-800`

## Mobile Responsiveness

- Sidebar: Hidden on mobile, toggle via hamburger in topbar
- Content area: Full width on mobile, max-width on desktop
- Grid layouts: Stack on mobile (`grid-cols-1`), multi-column on desktop
- Tables: Horizontal scroll on mobile
- Forms: Single column on mobile, multi-column on desktop
- Topbar: Search hidden on mobile, hamburger visible on mobile

## Design Inconsistencies

1. **Sidebar uses dark navy** but the CSS theme defaults are light — the dark sidebar is achieved via inline Tailwind classes, not CSS variables
2. **Some pages have hardcoded `bg-gray-50`** backgrounds while others use `bg-muted/30`
3. **Stat card icons** use various colors not defined in the theme
4. **Charts are CSS-based** despite Recharts being installed
5. **No dark mode toggle** — dark mode CSS variables exist but no UI to switch
6. **Sidebar user info** is hardcoded, not connected to auth state

## Recommended Design Improvements

1. Add a dark mode toggle using `next-themes` (already installed)
2. Align brand colors (yellow, blue) into CSS variables
3. Replace CSS bar charts with Recharts for better visualization
4. Add loading skeletons for data-fetching states
5. Add empty state illustrations for each module
6. Standardize background colors across all pages
7. Add breadcrumbs for nested routes
8. Improve mobile table experience (card layout on small screens)
