# EVALORA — AI Evaluation Platform (Frontend Prototype)

A **client-side UI prototype** for an AI model evaluation platform: a dashboard for
browsing models, datasets, evaluation runs, a model "arena", analytics, and settings.

> **Honest status:** This is a **simulated frontend**. All data is mock/seeded and
> persisted in the browser via `localStorage`. There is **no backend, no database, and
> no real model execution** — the app never calls an LLM provider. "Runs" and "arena"
> results are generated locally from seeded fixtures. Treat it as a UI/UX prototype,
> not a working evaluation service.

---

## Repository layout

The repository root is a standard Next.js application:

```
EVALORA-AI-Evaluation-Platform/
├── README.md
├── package.json
├── package-lock.json
├── next.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── .gitignore
├── AGENTS.md
├── public/          # static SVG assets
└── src/             # application source
```

All commands below are run from the repository root.

---

## What it does

The prototype presents a complete evaluation-workflow UI:

- **Dashboard** (`/`) — summary stat cards and charts over the seeded data.
- **Models** (`/models`) — list of models with per-metric scores; add/edit/remove models.
- **Datasets** (`/datasets`, `/datasets/[id]`) — dataset list and detail view; create
  user-defined datasets (stored locally).
- **Runs** (`/runs`, `/runs/new`, `/runs/[id]`) — seeded run history, a "new run" form,
  and a per-run detail drawer with per-sample results.
- **Arena** (`/arena`) — a model-arena comparison view (simulated).
- **Analytics** (`/analytics`) — charts (bar / line / radar) over the seeded data.
- **Settings** (`/settings`) — workspace name, theme, default metrics, default date range.

All state is held in a React context (`src/lib/app-store.tsx`) backed by
`src/lib/store.ts`, which seeds and persists to `localStorage` under `evalora:*` keys.
"Reset demo data" restores the original seed.

## Technology stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** for styling
- **Recharts** for charts (bar, line, radar)
- **react-hook-form** + **Zod** for forms and validation
- **lucide-react** icons, **date-fns** date formatting, **sonner** toasts
- **class-variance-authority**, **clsx**, **tailwind-merge** for component styling
- **ESLint 9** (`eslint-config-next`)

No environment variables are required — there is no backend to configure.

## Project structure

```
src/
  app/            # App Router pages: /, /models, /datasets, /runs, /arena, /analytics, /settings
  components/
    charts/       # bar-chart, line-chart, radar-chart (Recharts)
    dashboard/    # stat-card
    layout/       # sidebar, top-nav
    runs/         # run-detail-drawer
    ui/           # button, card, dialog, drawer, input, select, table, badge, avatar, ...
  lib/            # app-store.tsx (context), store.ts (seed + localStorage), utils.ts
  types/          # TypeScript domain types (Model, Dataset, EvaluationRun, Settings, ...)
public/           # static SVG assets
```

## Local setup

Requires Node.js 20+ (Next.js 16).

```bash
# from the repository root:
npm install
npm run dev
```

Open http://localhost:3000.

## Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Testing & verification status

- **No automated test suite** is included.
- **Not verified in this review:** `npm run build` / `npm run lint` were not executed
  (dependencies were not installed for this documentation pass). Run them locally to
  confirm the build.
- The UI and data layer were verified by source inspection: the app is fully client-side
  with mock data and `localStorage` persistence.

## Known limitations

- **Mock data only.** No backend, database, authentication, or real model inference.
- "Evaluation runs" and "arena" comparisons are simulated from seeded fixtures, not real
  executions.
- State is per-browser (`localStorage`); it is not shared or durable across devices.
- No tests, no CI, and no deployment configuration are present.

## Project status

**Prototype / UI demo.** Useful as a front-end and interaction-design sample for an AI
evaluation dashboard. It is not a functional evaluation platform.

---

*This project was developed with AI-assisted coding tools. The description above reflects
the actual source in this repository; no backend, model execution, or metrics beyond the
seeded mock data are claimed.*