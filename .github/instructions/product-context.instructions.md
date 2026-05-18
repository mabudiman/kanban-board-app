---
applyTo: '**'
---

# Product Context — Kanban Board App

## Problem It Solves
Teams and individuals need a lightweight, real-time task management board. This app provides a zero-config shared workspace (no invite needed) and a personal private board, removing friction of setup or permissions management.

## How It Works (User Perspective)
1. Visit `/` — see the shared Kanban board with all columns and cards (no login required to view)
2. Try to interact (add/move/edit) → prompted to log in via Clerk
3. Once logged in: full edit access on shared board + access to personal `/my-board`
4. Cards are moved exclusively by drag & drop between columns
5. Click a card to open a detail modal: edit title, description, color; read comments; delete card
6. Drag any card to the Cancelled column to soft-delete it (recorded in history); drag back to restore
7. Click History in header to view full activity log for the current board
8. Shared board shows live presence ("N people online")

## User Experience Goals
- **Familiar**: Trello-inspired layout — users feel at home immediately
- **Fast**: real-time updates via Supabase Realtime, optimistic UI where possible
- **Clean**: functional, uncluttered UI — no decorative chrome
- **Accessible**: light/dark mode toggle; clear visual hierarchy
- **Low friction**: inline card creation (Enter to save, Escape to cancel), no extra modals for simple actions
- **Transparent**: all board activity visible in history with clear, human-readable entries

