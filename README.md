# HopeNet (`anti_gravity`)

HopeNet is a community and professional networking web prototype built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS**.

## Features

- **Home Feed (`/`)**
  - Responsive 3-column layout: left navigation sidebar, center post feed, and right "People you may know" panel.
  - Interactive post cards with **Like**, **Connect / Pending**, and expandable **Comments** states.
  - Feed filtering via URL search queries (`/?q=...`) with a result count banner, clear action, and empty state.
- **Interactive Top Toolbar**
  - **Live Search:** Instant dropdown across people, professionals, communities, and institutions; press `Enter` or select an item to filter the feed.
  - **Home:** Navigates to `/` with active highlighting.
  - **Network:** Popover listing suggested people with **Connect / Pending** toggles.
  - **Opportunities:** Popover with role listings and **Save / Bookmark** toggles.
  - **Messages:** Popover with unread thread indicators, conversation view, and quick reply input.
  - **Notifications:** Popover with unread badge count, click-to-mark-read, and **Mark all read**.
  - **Profile Avatar:** Links to `/profile` and displays the active user's initial synced from browser storage.
- **Login & Sign Up (`/login`)**
  - Tabbed **Sign In** (email ID + password) and **Create Account** (full name, age, email ID, password) flows.
  - Password visibility toggle, inline validation, `Remember me` option, and Google auth button (UI ready for OAuth integration).
  - Runs in browser **demo mode** using `localStorage` with Web Crypto `SHA-256` hashing (no backend connected yet).
- **Profile Page (`/profile`)**
  - Cover banner, avatar initials, name, age badge, headline, bio, location, join date, website, and stats.
  - **Edit Profile** modal (name, age, headline, location, website, bio) persisted in `localStorage`.
  - **Posts**, **About**, and **Saved** tabs plus a communities side panel.
  - **Sign out** action clears the demo session and redirects to `/login`.

### Temporary Test Account (Demo Mode)

Use these credentials on `/login` (or click **Fill** inside the Sign In tab):

- **Email ID:** `demo@hopenet.app`
- **Password:** `password123`

You can also create new accounts from the **Create Account** tab.

---

## Tech Stack

- **Framework:** Next.js `16.1.6` (App Router)
- **UI:** React `19.2.3`, Tailwind CSS `3.4.19`, `lucide-react`
- **Language:** TypeScript `5` (`strict: true`, `@/*` → `./src/*`)
- **Linting:** ESLint `9` (`eslint-config-next` `16.1.6`)

---

## Project Structure

```text
src/
├── app/
│   ├── globals.css          # Tailwind v3 directives and CSS variables
│   ├── layout.tsx           # Root layout and font setup
│   ├── page.tsx             # Home feed page (3-column layout)
│   ├── login/
│   │   └── page.tsx         # Sign in / Create account page
│   └── profile/
│       └── page.tsx         # User profile page
└── components/
    ├── AuthForm.tsx         # Client auth form (localStorage demo mode)
    ├── Feed.tsx             # Search-filtered feed and post list
    ├── Header.tsx           # Interactive sticky top toolbar
    ├── Post.tsx             # Post card with like/comment/connect state
    ├── ProfileView.tsx      # Profile banner, tabs, and edit modal
    ├── Sidebar.tsx          # Left navigation and communities
    └── Suggestions.tsx      # Right "People you may know" panel
```

For a deeper codebase breakdown and roadmap, see [PROJECT_ANALYSIS.md](./PROJECT_ANALYSIS.md).

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Routes

- `/` — Home feed
- `/login` — Sign in and Create account
- `/profile` — User profile

### Useful Commands

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npx tsc --noEmit     # Type-check with TypeScript
npx eslint src       # Run ESLint directly on src/
```

---

## Known Notes (Prototype)

- **No backend yet:** Auth, profile edits, notifications, messages, and feed posts run purely client-side with mock data / `localStorage`. Google OAuth requires connecting a provider (e.g., Auth.js, Supabase, or Firebase).
- **`npm run lint` script:** `package.json` currently uses `next lint`, which was removed in Next.js 16. Run `npx eslint src` until `scripts.lint` is restored to `"eslint"`.
- **Duplicate PostCSS config:** A leftover Tailwind v4 `postcss.config.mjs` exists alongside Tailwind v3's `postcss.config.js` and should be removed before production builds.
