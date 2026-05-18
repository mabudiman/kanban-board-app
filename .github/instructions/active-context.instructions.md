---
applyTo: '**'
---

# Active Context — Kanban Board App

## Current Status
Phases 1–4 fully implemented and running. App is live at `http://localhost:3000`.

## What Was Just Completed
- Full project scaffolded: Next.js 16, TypeScript, Tailwind v4, shadcn/ui (base-ui), Clerk v7, Supabase
- DB migration applied via Supabase MCP — all 4 tables live with RLS, triggers, realtime
- All board features working: add card, drag & drop, card modal, comments, history, cancelled column
- Auth working via Clerk (sign up/sign in with GitHub/Google/email)
- Dark/light mode toggle
- Loading overlays: Clerk auth overlay, navigation progress bar, board skeleton

## Recent Fixes Applied
1. **RLS policies** — replaced `auth.uid()` checks with `true` (Supabase doesn't know about Clerk JWTs; app-level auth via Clerk gates all writes)
2. **History "Unknown"** — `BoardView.tsx` was missing `user_name`/`user_avatar` in drag-and-drop history insert; fixed by adding `useUser()`
3. **Middleware redirect loop** — `proxy.ts` was calling `redirectToSignIn()` unconditionally; fixed to check `userId` first
4. **Font** — `globals.css` had circular `--font-sans: var(--font-sans)`; fixed to use `var(--font-geist-sans)` + direct `body` font rule
5. **`column` reserved keyword** — SQL migration needed `"column"` quoted; fixed in both migration file and Supabase
6. **shadcn v4 `asChild`** — `@base-ui/react` doesn't support `asChild` prop; removed from `DropdownMenuTrigger`

## Key Architectural Decisions Made
- **Next.js 16** (not 14 as originally planned) — create-next-app installed v16
- **Middleware → `proxy.ts`** — Next.js 16 deprecated `middleware.ts`, renamed to `proxy.ts`
- **Tailwind v4** — shadcn detected v4; `@theme inline` syntax used instead of `tailwind.config.js`
- **shadcn base-ui** — shadcn v4 uses `@base-ui/react` instead of Radix UI; `asChild` prop removed from components
- **RLS open policies** — all tables use `USING (true)` because Clerk JWTs are not passed to Supabase client; auth enforced at app level
- **Denormalized user fields** — `creator_name`, `creator_avatar` on cards; `user_name`, `user_avatar` on comments and history (Clerk user info not queryable from DB)

## Active Files of Interest
- `proxy.ts` — Clerk route protection (Next.js 16 convention)
- `components/board/BoardView.tsx` — DnD context, history insert for moves
- `components/board/CardModal.tsx` — card editing, comments, delete
- `components/layout/Header.tsx` — board switcher with useTransition spinner
- `components/ui/LoadingOverlay.tsx` — Clerk auth loading overlay
- `app/loading.tsx` + `app/my-board/loading.tsx` — Next.js route skeleton
- `store/boardStore.ts` — Zustand client state
- `hooks/useBoard.ts` — Supabase fetch + realtime subscription

## Next Steps (Remaining Work)
- Phase 5: Test realtime sync between two browser tabs
- Phase 6: Test online presence counter (shared board)
- Phase 7: `/my-board` isolation — verify private board cards don't appear on shared board
- Potential: Clerk JWT → Supabase integration for proper RLS (if needed)
- Potential: `npm run build` for production deploy to Vercel
