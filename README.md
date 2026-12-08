# TaskFlow – Personal Task Management (Local Storage edition)

A premium, SaaS-style personal task manager built with **Next.js (App Router)**, **TypeScript** and **Tailwind CSS v4**.
It runs **entirely in the browser**: no backend, no database, no login. All data is saved in **Local Storage**.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

Production check:

```bash
npm run typecheck
npm run build && npm start
```

Requires Node.js 18.18+ (20 LTS recommended). No environment variables are needed.
Optionally set `NEXT_PUBLIC_SITE_URL` (used for Open Graph URLs) when you deploy.

On the first visit TaskFlow creates the 5 default categories and ~25 sample tasks with dates relative to today, so every screen has data to show. You can clear it or reload it in **Settings → Data Management**.

## Screens

| Screen | What's included |
| --- | --- |
| **Dashboard** | Time-based greeting, live date & time, Quick Add, 4 gradient stat cards (Indigo→Violet, Emerald→Teal, Blue→Cyan, Rose→Pink), weekly productivity bar chart, status donut, completion ring, recent tasks (tick to complete), upcoming deadlines |
| **My Tasks** | Clickable stat tiles, debounced search, category / priority / status (incl. Overdue) filters, sort, list (table) & grid views, bulk select → complete / in-progress / delete, overdue row highlighting, pagination, full CRUD with validation, delete confirmation + **Undo** toast |
| **Kanban Board** | Breadcrumbs, category & priority filters, tinted To Do / In Progress / Completed columns with counts, drag & drop (saved to Local Storage), “Move to…” in each card menu (keyboard/touch), add per column, edit/delete on cards, per-column sorting |
| **Calendar** | Month / Week / Day views, month picker, Today button, priority legend, colour-coded task pills, today & selected-date highlight, arrow-key navigation, upcoming deadlines (7 days or all), selected-day panel, click any task for details |
| **Categories** | Summary strip, sort, grid & list views, cards with icon, description, completion %, progress bar, Edit/Delete; side panel to create/edit (name, icon, colour, description); deletion with task reassignment; restore default categories |
| **Settings** | Display name, optional email, avatar picker (12 presets, photo upload resized to 256 px, or initials), Light / Dark / System theme, notification preferences, Data Management: storage usage, **Export JSON**, **Import JSON** (validated), load sample data, **Clear all data** (with confirmation), sticky Save / Cancel bar |

Global extras: collapsible navy sidebar with live task overview and quick-add card, **Ctrl/⌘ + K** search palette (tasks, categories, pages), notification bell (overdue / due today / next 3 days, following your preferences), optional once-a-day summary toast, mobile bottom navigation.

## Data & storage

- `src/lib/storage/` – reusable Local Storage layer:
  - `localStorage.ts` safe read/write (quota & private-mode errors become friendly messages), usage calculation
  - `store.ts` cached, reactive store (`useSyncExternalStore`), cross-tab sync via the `storage` event, batched writes with rollback, first-run seeding
  - `validators.ts` sanitises everything read from storage or imported (invalid items are repaired or skipped, never crash the app)
  - `repository.ts` CRUD for tasks, categories and preferences, export / import / clear / sample data
- Keys: `taskflow:tasks`, `taskflow:categories`, `taskflow:preferences`, `taskflow:ui`, `taskflow:initialized`, `taskflow:last-summary`
- IDs come from `crypto.randomUUID()`; `createdAt`, `updatedAt` and `completedAt` are set automatically.
- Local Storage is only read after mounting (hydration-safe). The theme is applied by a tiny inline script before first paint, so there's no flash of the wrong theme.

### Data model (`src/types/index.ts`)

```ts
Task      { id, title, description, categoryId, priority, status, startDate, dueDate, completedAt, createdAt, updatedAt }
Category  { id, name, color, icon, description, createdAt, updatedAt }
UserPreferences { displayName, email, avatar, theme, notificationsEnabled, notifications, memberSince }
```

`completedAt`, `icon`, `description` and `email` extend the suggested structure to power the charts and the reference designs.

## Architecture

- Only React built-ins: `useState`, `useMemo`, `useCallback`, `useSyncExternalStore`, context for toasts and the shared task dialogs. No Redux, Zustand or other state library.
- Custom hooks: `useTasks`, `useCategories`, `useDashboardStats`, `useTheme`, `useCalendar`, `useLocalStorage`, `useDebounce` (+ `usePreferences`, `useUiPreferences`).
- Every `page.tsx` is a Server Component that exports metadata and renders one client view. Recharts is lazy-loaded with `next/dynamic`.
- Animations use Framer Motion with `MotionConfig reducedMotion="user"`, plus a CSS reduced-motion fallback.

## Folder structure

```
src/
  app/            dashboard, tasks, kanban, calendar, categories, settings, layout.tsx, page.tsx, globals.css
  components/     layout, common, dashboard, tasks, kanban, calendar, categories, settings
  hooks/          useTasks, useCategories, useDashboardStats, useTheme, useCalendar, useLocalStorage, useDebounce …
  lib/storage/    Local Storage utilities, validators, repository
  lib/validations.ts  Zod schemas
  types/  utils/  constants/  data/ (sample data)
```

## Notes

- Data is per browser and per device. Use **Export** to back up or move data, then **Import** on the other browser.
- Browsers allow roughly 5 MB of Local Storage per site; the Settings screen shows how much TaskFlow uses.
- Native HTML drag and drop does not work on touch screens; use the card menu’s “Move to…” options on phones and tablets.
