---
applyTo: '**'
---

# Project Brief — Kanban Board App

## Project Name
Kanban Board App

## Core Purpose
A collaborative, real-time Kanban board web application with both a shared public board and private per-user boards, inspired by Trello.

## Key Requirements
- **Shared board** (`/`): publicly visible, any logged-in user can create/edit/move cards; unauthenticated users can view only
- **Private board** (`/my-board`): per-user, requires login, auto-created on first login
- **6 fixed columns**: Backlog → To Do → In Progress → Review → Done → Cancelled (collapsible)
- **Cards**: create via inline input, move only by drag & drop, full card detail in modal
- **Comments**: per card, deletable by owner
- **History**: full activity log per board, newest-first, infinite scroll (20 per page)
- **Realtime sync**: all card and comment changes instantly reflected to all viewers of the same board
- **Authentication**: Clerk (Google, GitHub, email/password)
- **Online presence**: shared board shows "N people online" indicator

## Non-Goals / Out of Scope
- No multiple boards per user (only one shared + one private)
- No board settings or column customisation
- No card assignments or due dates
- No notifications or email
- No mobile-specific native app (web only)
- UI text is English only — no i18n

