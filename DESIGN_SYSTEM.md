# EduFin Design System

A simplicity-first, theme-aware design system inspired by Google Material Design 3. Built for clarity, contrast, and zero visual clutter across Light, Dark, and System appearances.

## 1. Typography (Locally Bundled)

All font families are bundled locally via `@fontsource/*` in `src/main.tsx` (no external CDN requests required):

| Role | Family | Weights | Usage |
| --- | --- | --- | --- |
| Primary UI & Body | **Inter** | 400–800 | Body text, buttons, forms, navigation, descriptions |
| Display & Headings | **Space Grotesk** | 400–700 | Brand wordmark, page titles, section & modal headings |
| Numeric & Technical | **JetBrains Mono** | 400–700 | Application IDs, currency amounts, timestamps, UIDs |

All numerical metrics and table amounts use `tabular-nums` (`font-variant-numeric: tabular-nums`) for clean vertical alignment.

## 2. Color Tokens

Centralized in `src/index.css` using CSS custom properties with Tailwind v4 class-based dark mode (`@custom-variant dark (&:where(.dark, .dark *));`).

### Dark Palette (`.dark`)
- Primary Background (`--bg-primary`): `#09090B`
- Secondary Background (`--bg-secondary`): `#111113`
- Primary Surface (`--surface-primary`): `#18181B`
- Secondary Surface (`--surface-secondary`): `#202024`
- Elevated Surface (`--surface-elevated`): `#27272A`
- Primary Text (`--text-primary`): `#F4F4F5`
- Secondary Text (`--text-secondary`): `#A1A1AA`
- Muted Text (`--text-muted`): `#71717A`
- Border (`--border-default`): `#303036`

### Light Palette (`:root`)
- Primary Background (`--bg-primary`): `#FFFFFF`
- Secondary Background (`--bg-secondary`): `#F8F9FA`
- Primary Surface (`--surface-primary`): `#FFFFFF`
- Secondary Surface (`--surface-secondary`): `#F1F3F5`
- Elevated Surface (`--surface-elevated`): `#FFFFFF`
- Primary Text (`--text-primary`): `#18181B`
- Secondary Text (`--text-secondary`): `#52525B`
- Muted Text (`--text-muted`): `#71717A`
- Border (`--border-default`): `#E4E4E7`

### Semantic Colors (Fixed & Accent-Independent)
- Success: `#22C55E` (`--semantic-success`) — Approved status, confirmation
- Warning: `#F59E0B` (`--semantic-warning`) — Under Review status, notices
- Error: `#EF4444` (`--semantic-error`) — Rejected status, validation errors
- Information: `#3B82F6` (`--semantic-info`) — Pending status, neutral info

Every semantic status always pairs color with an explicit icon and text label (never hue alone).

## 3. Theme, Accent & Effects System

Managed centrally by `ThemeProvider` (`src/context/ThemeContext.tsx`) and persisted in `localStorage` under `edufin_appearance_v1`. A small inline boot script in `index.html` applies `.dark`, `data-effects`, and `data-accent` before first paint to prevent theme flashing.

- **Theme Modes**: `light`, `dark`, and `system` (default `system`, tracking `prefers-color-scheme`).
- **Accent Presets**: EduFin Teal (default `#0D9488`), Cobalt Blue, Royal Indigo, Forest Emerald, Banking Gold, and Carbon Slate. Each preset defines calibrated light and dark contrast tokens.
- **Effects Quality** (`data-effects`):
  - `high`: Layered shadows, subtle hover lift, 180–250ms transitions.
  - `balanced` (default): Soft border-first elevation, 150–220ms transitions.
  - `minimal`: Flat hairline borders, 0ms instant transitions.
- Respects `prefers-reduced-motion: reduce`.

Users can customize all appearance settings live inside the **Appearance** tab in both portals or via **Customize / Appearance Settings** on the landing page.

## 4. Layout & Spacing

- **Desktop Sidebar**: `256px` (`w-64`), theme-aware surface with hairline right border.
- **Content Padding**: `16px` (`p-4`) on mobile, `24px–32px` (`sm:p-6 lg:p-8`) on tablet/desktop.
- **Full-Width Workspaces**: Student and Officer portal main areas expand cleanly across the viewport with no cramped centering cap.
- **Touch Targets**: Minimum `48px` (`min-h-[48px]`) height on mobile primary actions, inputs, and sidebar items.
- **Border Radius Scale**: `8px` (`--radius-sm`), `12px` (`--radius-md`), `16px` (`--radius-lg`), `20px` (`--radius-xl`).

## 5. Reusable Primitives (`src/components/ui/index.tsx`)

- `Card`: Single-elevation bordered container (`.m3-card`).
- `Button`: `primary`, `secondary`, `ghost`, `danger`, `success` variants with loading state and mobile-safe touch targets.
- `InputField`: Theme-aware labeled input with inline error/hint and optional monospace mode.
- `Skeleton`: Subtle pulse loading placeholder using `--surface-secondary`.
- `EmptyState`: Clean centered icon, heading, description, and action slot.
- `SectionHeader`: Space Grotesk title, Inter subtitle, and responsive action group.
- `SegmentedControl`: Interactive filter / mode switcher bar.

## 6. Charting & Data Visualization

Recharts components (`EmiCalculator`, `OfficerPortal` PieChart & BarChart) read `resolvedTheme` and `accentPreset` from `useTheme()` so gridlines, axis ticks, legends, tooltips, and series colors stay legible in both light and dark modes while preserving fixed semantic status colors.

## 7. Firebase & Security Preservation

The redesign does not alter `src/firebase.ts`, `firestore.rules`, `firebase-blueprint.json`, `src/services/firestoreService.ts`, collection paths, initial `Pending` status, `applicationDate`, or role-based access enforcement.
