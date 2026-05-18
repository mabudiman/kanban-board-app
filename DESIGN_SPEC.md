# Kanban Board App — Design Specification

---

## 1. Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js 14 (App Router) | |
| Hosting | Vercel | Free tier |
| Auth | Clerk | Multi-provider login |
| Database | Supabase | Postgres + Realtime |
| Styling | Tailwind CSS | |
| UI Components | shadcn/ui | |
| State Management | Zustand | Client-side state |
| Drag & Drop | dnd-kit | |
| Realtime | Supabase Realtime | Live sync between users |

---

## 2. Pages & Routing

```
/           → Shared board (publicly visible, homepage)
/my-board   → Private board (requires login, redirects if not authenticated)
```

---

## 3. Authentication & Access

- **Auth provider**: Clerk — supports Google, GitHub, email/password
- **Shared board** (`/`): visible to everyone without login. Any interaction (drag, add, edit, comment) triggers a login prompt
- **Private board** (`/my-board`): requires login — redirects to login if unauthenticated
- On first login: Supabase automatically creates a private board for that user
- User info used: `user_id`, `display_name`, `avatar_url`

---

## 4. Header Layout

### Left side
- Board switcher dropdown (only visible when logged in)
  - Shows currently active board
  - Options: "Shared Board" → `/`, "My Board" → `/my-board`

### Right side
- **Not logged in**: "Log In" button
- **Logged in**: profile photo + display name + "Log Out" button

---

## 5. Database Schema (Supabase)

### Table `boards`
```
id          uuid, primary key
type        enum: 'shared' | 'private'
owner_id    text, nullable (null if shared)
created_at  timestamptz
```

### Table `cards`
```
id           uuid, primary key
board_id     uuid, foreign key → boards.id
column       enum: 'backlog' | 'todo' | 'in_progress' | 'review' | 'done' | 'cancelled'
title        text
description  text, nullable
color        text (hex, default '#ffffff')
created_by   text (clerk user_id)
created_at   timestamptz
order        integer (card order within column)
```

### Table `comments`
```
id          uuid, primary key
card_id     uuid, foreign key → cards.id
user_id     text (clerk user_id)
content     text
created_at  timestamptz
```

### Table `history`
```
id          uuid, primary key
board_id    uuid, foreign key → boards.id
user_id     text (clerk user_id)
action      text
entity_name text (card title involved)
from_column text, nullable
to_column   text, nullable
created_at  timestamptz
```

---

## 6. Board Features

### 6.1 Shared Board (`/`)
- All logged-in users can view and edit
- Changes sync in realtime to all users currently viewing the board
- Header shows "N people online" indicator
- Unauthenticated users can view but not interact

### 6.2 Private Board (`/my-board`)
- Only accessible by the owner
- No online indicator (single user only)
- Identical functionality to shared board

---

## 7. Columns

Order is fixed, left to right:

| # | Column | Notes |
|---|---|---|
| 1 | Backlog | |
| 2 | To Do | |
| 3 | In Progress | |
| 4 | Review | |
| 5 | Done | |
| 6 | Cancelled | Collapsible, default collapsed, rightmost |

### Cancelled column behavior
- Default state: collapsed — shows as a vertical strip with label "Cancelled" + card count
- Expanded: shows cards normally like other columns
- Cards here can be dragged to any other column (restore)
- Dragging any card to Cancelled = delete action (recorded in history)

---

## 8. Cards

### 8.1 Movement
- **Drag & drop is the only way to move cards** — between columns and within a column (reorder)
- During drag: other cards shift to indicate drop position
- Drop to Cancelled = delete (recorded in history)
- Drag from Cancelled to any column = restore (recorded in history)

### 8.2 Card Preview (on board)
- Full background color (user-chosen hex color)
- Title
- Creator avatar + name (truncated)
- Created timestamp (user's local time)
- Comment count (icon + number)
- Grab handle appears on hover

### 8.3 Card Detail (click card → modal)
- Title (inline editable)
- Description (editable textarea)
- Color picker + hex input
- Created by (name + avatar, read-only)
- Created timestamp (read-only, local time)
- Delete button (moves card to Cancelled) — with small inline confirmation
- Comments section

### 8.4 Add Card
- Click "+ Add a card" at the bottom of a column
- Inline title input appears directly in that column
- Press Enter or click "Add" to save
- Press Escape to cancel

---

## 9. Comments

- Input field at the bottom of the card detail modal
- Each comment shows: avatar, display name, content, timestamp (local time)
- Delete button only appears on comments owned by the current user
- Delete: inline confirmation (not a modal), immediately removed
- Recorded in history

---

## 10. History

- "History" button in the board header
- Opens a modal (right side panel or centered modal)
- Shows all activity by all users on that board
- Sorted: newest first
- Paginated with infinite scroll (20 items per batch)
- Timestamps displayed in user's local browser time

### History entry format
```
[Avatar] Display Name  •  [local timestamp]
"Created card 'Card Title' in Backlog"
"Moved card 'Card Title' from In Progress → Review"
"Deleted card 'Card Title' (moved to Cancelled)"
"Restored card 'Card Title' to To Do"
"Added a comment on card 'Card Title'"
"Deleted a comment on card 'Card Title'"
"Changed color of card 'Card Title'"
"Renamed card to 'New Title'"
"Updated description of card 'Card Title'"
```

---

## 11. Realtime Sync

All actions below sync instantly to all users viewing the same board (via Supabase Realtime):

- Card added
- Card moved (drag & drop)
- Card edited (title, description, color)
- Card deleted / restored
- Comment added / deleted

Implementation: listen to changes on `cards` and `comments` tables filtered by `board_id`.

---

## 12. Visual Design

### Direction
Trello-inspired — functional, clean, familiar, not overly decorative.

### Board
- Background: solid, slightly dark color (Trello-style, e.g. deep blue or teal)
- Columns: light/white background, rounded corners, subtle shadow, column title at top

### Cards
- Full background color as chosen by user (hex)
- White/light default if no color chosen (`#ffffff`)
- Rounded corners, thin shadow
- Compact and clean layout

### Typography
- Font: clean sans-serif (Trello-like)
- Functional, not decorative

### Header
- Dark / semi-transparent, consistent with board background

### Color Picker
- In card detail modal
- Visual color picker + manual hex input field

### Light / Dark Mode
- Toggle available

---

## 13. Project Folder Structure

```
/
├── app/
│   ├── page.tsx                ← Shared board (homepage)
│   └── my-board/
│       └── page.tsx            ← Private board
├── components/
│   ├── board/
│   │   ├── BoardView.tsx       ← Column layout
│   │   ├── Column.tsx          ← Single column
│   │   ├── Card.tsx            ← Card preview
│   │   ├── CardModal.tsx       ← Card detail modal
│   │   ├── CancelledColumn.tsx ← Collapsible cancelled column
│   │   ├── HistoryModal.tsx    ← History side panel / modal
│   │   └── AddCardInput.tsx    ← Inline add card input
│   ├── ui/                     ← shadcn/ui components
│   └── layout/
│       └── Header.tsx          ← Board switcher + user info
├── lib/
│   ├── supabase.ts             ← Supabase client
│   ├── clerk.ts                ← Clerk config
│   └── utils.ts
├── hooks/
│   ├── useBoard.ts             ← Fetch & realtime board data
│   ├── useHistory.ts           ← Fetch history (paginated)
│   └── useOnlineUsers.ts       ← Track online users (shared board)
├── store/
│   └── boardStore.ts           ← Zustand store
├── types/
│   └── index.ts                ← TypeScript types
└── middleware.ts               ← Clerk auth middleware
```

---

## 14. Language

All UI text is in **English** — labels, buttons, messages, history entries, placeholders, confirmations.
