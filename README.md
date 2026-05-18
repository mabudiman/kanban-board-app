# Kanban Board App

A collaborative, real-time Kanban board inspired by Trello — built with Next.js, Supabase, and Clerk.

[![Deployed on Vercel](https://img.shields.io/badge/vercel-deployed-brightgreen?logo=vercel&logoColor=white)](https://kanban-board-app-delta.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16.2.6-black?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Clerk](https://img.shields.io/badge/Auth-Clerk-6c47ff?logo=clerk&logoColor=white)](https://clerk.com/)
[![Supabase](https://img.shields.io/badge/Database-Supabase-3ecf8e?logo=supabase&logoColor=white)](https://supabase.com/)

**[Live Demo →](https://kanban-board-app-delta.vercel.app/)**

---

## Features

- **Shared board** — visible to everyone; any logged-in user can create, edit, and move cards
- **Private board** (`/my-board`) — per-user, auto-created on first login
- **6 fixed columns** — Backlog → To Do → In Progress → Review → Done → Cancelled
- **Drag & drop** — move cards between columns with dnd-kit
- **Card detail modal** — edit title, description, color; delete with confirmation
- **Comments** — per-card threaded comments, deletable by author
- **Activity history** — full audit log per board with infinite scroll
- **Real-time sync** — changes from any user instantly reflected via Supabase Realtime
- **Online presence** — shared board shows how many users are currently active
- **Auth** — sign in with Google, GitHub, or email via Clerk
- **Dark / light mode** — system preference detected, manually toggleable

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| UI Components | shadcn/ui (`@base-ui/react`) |
| Auth | Clerk v7 |
| Database | Supabase (Postgres + Realtime) |
| Client State | Zustand |
| Drag & Drop | dnd-kit |
| Hosting | Vercel |

## Local Setup

### Prerequisites

- Node.js 18+
- A [Clerk](https://clerk.com) account
- A [Supabase](https://supabase.com) project

### Steps

1. **Clone & install**

   ```bash
   git clone https://github.com/your-username/kanban-board-app.git
   cd kanban-board-app
   npm install
   ```

2. **Configure environment variables**

   Create `.env.local` at the project root:

   ```env
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
   CLERK_SECRET_KEY=sk_...
   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
   NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   SUPABASE_SERVICE_ROLE_KEY=eyJ...
   ```

3. **Run the database migration**

   Apply `scripts/migrations/001_initial_schema.sql` to your Supabase project via the SQL Editor or Supabase CLI.

4. **Start the dev server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
app/                    # Next.js App Router pages
  page.tsx              # Shared board
  my-board/page.tsx     # Private board (auth required)
components/
  board/                # BoardView, Column, Card, CardModal, etc.
  layout/               # Header
  ui/                   # shadcn/ui primitives
hooks/
  useBoard.ts           # Fetch + Realtime subscription
  useHistory.ts         # Paginated activity log
  useOnlineUsers.ts     # Presence tracking
lib/
  supabase.ts           # Browser Supabase client
  supabase-server.ts    # Server-side service role client
  utils.ts
store/
  boardStore.ts         # Zustand client state
types/
  index.ts              # Shared TypeScript types
proxy.ts                # Clerk auth middleware
scripts/
  migrations/           # SQL migration files
```

## Database Schema

| Table | Purpose |
|---|---|
| `boards` | Shared and private board records |
| `cards` | Cards with column, order, color, and denormalized creator info |
| `comments` | Per-card comments with denormalized user info |
| `history` | Append-only activity log per board |

Row Level Security is enabled on all tables with open read/write policies — authentication is enforced at the application level via Clerk.

## Deployment

The app is deployed on Vercel. To deploy your own instance:

1. Push the repo to GitHub
2. Import the project at [vercel.com/new](https://vercel.com/new)
3. Add all environment variables from `.env.local` to the Vercel project settings
4. Deploy
