# TabSync Web Client

Companion web app and Progressive Web App (PWA) for **TabSync** — view, search, archive, and manage your synced browser tabs, bookmarks, and per-device notes across devices.

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 6 + `vite-plugin-pwa`
- **Styling & UI:** Tailwind CSS, shadcn/ui (Radix UI), Lucide icons, Material UI
- **Routing:** React Router DOM v7
- **Backend:** Supabase (Authentication, PostgreSQL, Realtime)
- **Hosting:** Firebase Hosting

## Getting Started

### Prerequisites

- Node.js 18+
- Yarn (or npm / pnpm)

### Environment Variables

Create a `.env` file in the project root with your Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_KEY=your-supabase-anon-key
```

### Development

```bash
yarn install
yarn dev
```

Starts the Vite development server with hot module replacement.

## Available Scripts

- `yarn dev` — Start the local Vite development server
- `yarn build` — Run TypeScript type-checking (`tsc -b`) and build production assets to `build/`
- `yarn preview` — Preview the production build locally
- `yarn lint` — Run ESLint across the repository
- `yarn deploy` — Build and deploy to Firebase Hosting

## Features

- **Synced Open & Archived Tabs:** Browse tabs grouped by device with real-time Supabase updates, bulk archive/delete, and list or grid views.
- **Deduplicated Favicons:** Resolves `favicon_hash` entries from `public.favicons` in batched queries with client-side caching.
- **Bookmarks & Notes:** View browser bookmark backups and manage per-device notes.
- **Command Palette (`⌘K` / `Ctrl+K`):** Server-side search across open tabs, archived tabs, bookmarks, and notes, plus quick navigation commands.
- **PWA Share Target (`/share`):** Install as a PWA on mobile or desktop and share URLs directly into your synced tabs.
