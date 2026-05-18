---
applyTo: '**'
---

# Progress — Kanban Board App

## Overall Status: ~85% Complete — Core features working

## ✅ Done

### Infrastructure
- [x] Next.js 16 project scaffolded (TypeScript, Tailwind v4, App Router)
- [x] Dependencies: `@clerk/nextjs` v7, `@supabase/supabase-js`, `zustand`, `@dnd-kit/*`, `next-themes`, `sonner`, `lucide-react`, `shadcn/ui`
- [x] `types/index.ts` — Board, Card, Comment, HistoryEntry, ColumnType
- [x] `lib/supabase.ts` — browser anon client
- [x] `lib/supabase-server.ts` — service role client for server components
- [x] `lib/utils.ts` — `cn`, `formatTimestamp`, `nextOrder`
- [x] `store/boardStore.ts` — Zustand store (setCards, addCard, updateCard, deleteCard, moveCard)
- [x] `proxy.ts` — Clerk middleware protecting `/my-board`
- [x] Database migration applied (Supabase MCP): boards, cards, comments, history tables + indexes + triggers + realtime

### Auth & Layout
- [x] `app/layout.tsx` — ClerkProvider + ThemeProvider + Toaster + Clerk auth loading overlay
- [x] `components/ui/LoadingOverlay.tsx` — full-screen auth loading via `<ClerkLoading>`
- [x] `app/loading.tsx` + `app/my-board/loading.tsx` — board skeleton during route transitions
- [x] `components/layout/Header.tsx` — board switcher, user avatar, login/logout, theme toggle, online count, history button, navigation spinner
- [x] `app/page.tsx` — shared board server page (auto-creates shared board)
- [x] `app/my-board/page.tsx` — private board server page (auto-creates private board per user)

### Board Features
- [x] `hooks/useBoard.ts` — fetch cards + Supabase Realtime subscription (INSERT/UPDATE/DELETE)
- [x] `hooks/useHistory.ts` — paginated history fetch with infinite scroll
- [x] `hooks/useOnlineUsers.ts` — Supabase Realtime presence (shared board)
- [x] `components/board/BoardView.tsx` — DnD context, drag-end handler, history on move
- [x] `components/board/Column.tsx` — droppable column with empty state
- [x] `components/board/SortableCard.tsx` — dnd-kit sortable wrapper
- [x] `components/board/Card.tsx` — card preview (color, title, avatar, comment count)
- [x] `components/board/AddCardInput.tsx` — inline card creation (Enter/Escape)
- [x] `components/board/CancelledColumn.tsx` — collapsible strip (default collapsed)
- [x] `components/board/CardModal.tsx` — title/description/color edit, delete with confirm, comments
- [x] `components/board/HistoryModal.tsx` — infinite scroll history list

### DB Schema
- [x] `boards` table — shared + private
- [x] `cards` table — with denormalized creator_name/creator_avatar
- [x] `comments` table — with denormalized user_name/user_avatar
- [x] `history` table — with denormalized user_name/user_avatar
- [x] RLS: open policies (all USING true) — Clerk handles app-level auth
- [x] Trigger: `trg_comment_count` keeps `cards.comment_count` in sync
- [x] Realtime: enabled for `cards` and `comments` tables

## 🔲 Not Yet Done / Known Gaps

- [ ] **Realtime for history** — history modal doesn't auto-refresh when another user acts; requires manual open/close
- [ ] **Comment count realtime** — comment_count on card preview updates via DB trigger but Zustand store may be stale until next realtime event
- [ ] **Private board RLS isolation** — currently open RLS means anyone with anon key can read any board's cards; acceptable for training but not production-ready
- [ ] **Vercel deployment** — not yet deployed
- [ ] **`.env.local.example`** — not created
- [ ] **ADRs** — architecture decision records not written
- [ ] **Tests** — no unit/integration/e2e tests
- [ ] **Guest view on shared board** — unauthenticated users can view but AddCardInput already hides for non-signed-in users ✅; drag-drop for guests not blocked at UI level yet

## Known Issues Fixed
| Issue | Fix |
|---|---|
| 401 on card insert | RLS policies changed from `auth.uid() is not null` to `true` |
| History shows "Unknown" for moves | Added `user_name`/`user_avatar` to BoardView history insert |
| `/my-board` redirect loop | proxy.ts checks `userId` before calling `redirectToSignIn` |
| Times New Roman font | Fixed circular CSS var + added direct `body { font-family }` rule |
| `column` SQL syntax error | Quoted as `"column"` in migration |
| `asChild` not in shadcn v4 | Removed `asChild` from DropdownMenuTrigger in Header |

## Tech Notes
- Next.js **16.2.6** (not 14 — latest at time of scaffold)
- shadcn uses `@base-ui/react` (not Radix UI) in v4 — no `asChild`, different component API
- Tailwind **v4** — config via `@theme inline` in CSS, no `tailwind.config.js`
- Middleware file is `proxy.ts` (Next.js 16 convention, `middleware.ts` deprecated)
- Clerk **v7.3.5** — `await auth()` returns auth object; `clerkMiddleware` async
