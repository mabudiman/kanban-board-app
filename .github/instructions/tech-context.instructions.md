---
applyTo: '**'
---

# Tech Context — Kanban Board App

## Stack
| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Hosting | Vercel (free tier) |
| Auth | Clerk (Google, GitHub, email/password) |
| Database | Supabase (Postgres + Realtime) |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Client State | Zustand |
| Drag & Drop | dnd-kit |
| Language | TypeScript |

## Key Dependencies / Services
- **Clerk** — handles all authentication; provides `user_id`, `display_name`, `avatar_url`
- **Supabase** — Postgres database + Realtime subscriptions; one project for both shared and private boards
- **dnd-kit** — accessible drag-and-drop for card movement and reordering
- **shadcn/ui** — pre-built accessible UI primitives (modals, dropdowns, inputs, etc.)
- **Zustand** — lightweight client state for board data (no Redux/Context boilerplate)

## Database Schema Summary
- `boards`: `id`, `type` (shared|private), `owner_id` (null for shared), `created_at`
- `cards`: `id`, `board_id`, `column` (enum), `title`, `description`, `color` (hex), `created_by`, `created_at`, `order`
- `comments`: `id`, `card_id`, `user_id`, `content`, `created_at`
- `history`: `id`, `board_id`, `user_id`, `action`, `entity_name`, `from_column`, `to_column`, `created_at`

## Folder Structure
```
app/
  page.tsx                  ← Shared board
  my-board/page.tsx         ← Private board
components/
  board/                    ← BoardView, Column, Card, CardModal, CancelledColumn, HistoryModal, AddCardInput
  ui/                       ← shadcn/ui components
  layout/Header.tsx
lib/
  supabase.ts               ← Supabase client
  clerk.ts                  ← Clerk config
  utils.ts
hooks/
  useBoard.ts               ← Fetch + realtime board data
  useHistory.ts             ← Paginated history fetch
  useOnlineUsers.ts         ← Presence tracking (shared board)
store/
  boardStore.ts             ← Zustand store
types/
  index.ts                  ← Shared TypeScript types
middleware.ts               ← Clerk auth middleware
```

## Local Setup
1. Clone repo and run `npm install`
2. Copy `.env.local.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` + `CLERK_SECRET_KEY`
   - `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Run Supabase migrations to create the 4 tables
4. Run `npm run dev` — app available at `http://localhost:3000`

## Technical Constraints
- Vercel free tier — no long-running background processes
- Supabase free tier — connection limits apply; use connection pooling
- All timestamps stored as `timestamptz`; displayed in user's local browser time
- Card colors stored as hex strings (e.g. `#ffffff`)
- History entries are append-only — no updates or deletes

