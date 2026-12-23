# HopeNet (`hopenet`) — Project Analysis & Next-Edit Guide

> Updated from codebase inspection on 2026-12-23. Use this file as a fast context map before making the next edit.

## 1. Overview

**HopeNet** (package name: `hopenet`) is a community and professional networking web app built with the **Next.js App Router**. It includes:
- A responsive 3-column **Home Feed (`/`)** with URL-driven search, sidebar tabs, community filters, and `localStorage`-persisted post bookmarks.
- An interactive **Top Toolbar** (`Header.tsx`) with live search dropdown, Home link, Network connect popover, Opportunities save popover, Messages thread/reply popover, Notifications read/unread popover, and dynamic user avatar.
- A **Login / Sign Up page (`/login`)** with browser demo email/password accounts (`localStorage` + Web Crypto `SHA-256`) and a zero-dependency **Google OAuth 2.0 (Authorization Code + PKCE)** backend flow.
- A **Profile page (`/profile`)** with cover banner, editable profile modal, Posts/About/Saved tabs, communities sidebar, and server/local session sync.

### Git State
Recent commits:
- `d74abb7` — `readme file update`
- `6bdce94` — `first commit`
- `de99742` — `Initial commit from Create Next App`

Uncommitted working tree changes (sidebar functionality, post bookmarking, shared post data, and Google OAuth flow):
- Modified: `src/app/login/page.tsx`, `src/app/page.tsx`, `src/components/AuthForm.tsx`, `src/components/Feed.tsx`, `src/components/Header.tsx`, `src/components/Post.tsx`, `src/components/ProfileView.tsx`, `src/components/Sidebar.tsx`
- Untracked: `src/app/api/`, `src/data/`, `src/lib/`
- Note: `.env.example` exists at repo root but is ignored by `.gitignore` (`.env*`).

---

## 2. Tech Stack & Dependencies

| Layer | Package / Tool | Version | Notes |
| --- | --- | --- | --- |
| Framework | `next` | `16.1.6` | App Router, Route Handlers, `next/font/google` |
| UI Runtime | `react`, `react-dom` | `19.2.3` | Uses `useSyncExternalStore` for hydration-safe `localStorage` sync |
| Language | `typescript` | `^5` | `strict: true`, path alias `@/*` → `./src/*` |
| Styling | `tailwindcss` | `^3.4.19` | Custom colors: `brand-blue` (`#1d4ed8`), `brand-pink` (`#ec4899`) |
| CSS Tooling | `postcss`, `autoprefixer` | `^8.5.8`, `^10.4.27` | Duplicate config issue still present — see Section 6 |
| Icons | `lucide-react` | `^0.577.0` | Used across components (inline SVGs only for Google logo & `Suggestions` `+`) |
| Auth (OAuth) | Native `crypto` + `fetch` | Node built-in | Zero-dependency Google OAuth 2.0 + PKCE + HMAC-SHA256 `HttpOnly` cookie |
| Linting | `eslint`, `eslint-config-next` | `^9`, `16.1.6` | `npm run lint` is still broken — see Section 6 |

---

## 3. Directory & File Structure

```text
e:\anti_gravity\
├── .env.example                # Google OAuth env template (gitignored via .env*)
├── public/                     # Default Next.js SVGs (currently unused)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── auth/
│   │   │       ├── google/
│   │   │       │   ├── route.ts          # GET: initiate Google OAuth 2.0 + PKCE
│   │   │       │   └── callback/route.ts # GET: verify state, exchange code, set cookie
│   │   │       ├── logout/route.ts       # POST: clear hopenet_session cookie
│   │   │       └── session/route.ts      # GET: verify & return active session user
│   │   ├── login/page.tsx      # Sign in / Create account route (Suspense wrapper)
│   │   ├── profile/page.tsx    # User profile route
│   │   ├── favicon.ico
│   │   ├── globals.css         # Tailwind v3 directives + basic CSS vars
│   │   ├── layout.tsx          # Root layout (Geist fonts, boilerplate metadata)
│   │   └── page.tsx            # Home feed route (responsive 3-column layout)
│   ├── components/
│   │   ├── AuthForm.tsx        # Sign In / Sign Up tabs, demo creds, Google OAuth trigger
│   │   ├── Feed.tsx            # URL-filtered feed (tab, community, q, saved posts)
│   │   ├── Header.tsx          # Interactive toolbar (search + 4 popovers + avatar)
│   │   ├── Post.tsx            # Post card (like, connect, save/bookmark, comments)
│   │   ├── ProfileView.tsx     # Banner, tabs, edit modal, OAuth + local session sync
│   │   ├── Sidebar.tsx         # Desktop sticky rail + mobile pill nav + saved badge
│   │   └── Suggestions.tsx     # Right panel "People you may know" (static)
│   ├── data/
│   │   └── posts.ts            # Shared FEED_POSTS, COMMUNITIES, saved-posts helpers
│   └── lib/
│       └── auth.ts             # OAuth config, PKCE, state, HMAC session cookie helpers
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.js           # Active Tailwind v3 PostCSS config
├── postcss.config.mjs          # Leftover Tailwind v4 config (CONFLICT!)
├── PROJECT_ANALYSIS.md         # This file
├── README.md                   # Updated in d74abb7 (missing latest sidebar/OAuth notes)
├── tailwind.config.js
└── tsconfig.json
```

---

## 4. Architecture & Data Flow

### Routes
| Route | Type | Purpose |
| --- | --- | --- |
| `/` | Page (Server + Client children) | Main feed with `<Sidebar />`, `<Feed />` (both in `<Suspense>`), `<Suggestions />` |
| `/login` | Page (Server + Client `<AuthForm />`) | Email/password demo auth + Google OAuth entry point |
| `/profile` | Page (Server + Client `<ProfileView />`) | Profile view, edit modal, Posts / About / Saved tabs, Sign out |
| `/api/auth/google` | Route Handler (`GET`) | Generates `state` + PKCE `S256` challenge, redirects to Google consent screen |
| `/api/auth/google/callback` | Route Handler (`GET`) | Validates `state`, exchanges code, verifies `email_verified`, sets `hopenet_session` cookie, redirects to `/profile` |
| `/api/auth/session` | Route Handler (`GET`) | Verifies HMAC-signed `hopenet_session` cookie, returns `{ authenticated, user }` |
| `/api/auth/logout` | Route Handler (`POST`) | Clears `hopenet_session` cookie |

### Client Storage & Cookie Keys
- **Server `HttpOnly` cookies (Google OAuth):** `hopenet_oauth_state`, `hopenet_oauth_verifier`, `hopenet_oauth_mode` (10m), `hopenet_session` (7d, HMAC-SHA256 signed).
- **Browser `localStorage` (demo mode & UI persistence):**
  - `hopenet_demo_users` — registered demo accounts (SHA-256 hashed password)
  - `hopenet_demo_session` — active demo user (`demo@hopenet.app` / `password123` pre-seeded)
  - `hopenet_demo_profile` — edits made in `/profile` Edit Profile modal
  - `hopenet_saved_posts` — bookmarked post IDs (shared between `Post.tsx`, `Sidebar.tsx`, and `Feed.tsx`)

### Component Inventory & Status Matrix

| File | Mode | Working Features | Remaining Stubs / Gaps |
| --- | --- | --- | --- |
| `src/app/layout.tsx` | Server | Loads `Geist` & `Geist_Mono` | Metadata still `"Create Next App"` |
| `src/components/Header.tsx` | Client | Live search dropdown (`/?q=`), Home link, Network connect toggle, Opportunities bookmark toggle, Messages thread + reply, Notifications mark-read / mark-all-read, dynamic avatar initial (syncs local + `/api/auth/session`), Escape/outside-click close | Toolbar popovers use local mock state (not persisted) |
| `src/components/Sidebar.tsx` | Client | Active URL highlighting, mobile horizontal pill bar, live **Saved Items** count badge, links for all 6 tabs (`feed`, `following`, `groups`, `news`, `saved`, `trending`) and 2 communities (`react-devs`, `ui-ux-designers`) | — |
| `src/components/Feed.tsx` | Client | Filters/sorts by `tab`, `community`, `q`; shows section/community banners, Groups community cards, search result bar, Saved empty state | Post composer (`"Start a post, share a hope..."`) is still `readOnly` |
| `src/components/Post.tsx` | Client | Toggle **Like** (+ count), **Connect / Pending**, **Save / Bookmark** (persisted to `localStorage`), expandable **Comments**, optional badge | Comment `<input>` cannot submit; **Share** & **More (`...`)** buttons are stubs |
| `src/components/AuthForm.tsx` | Client | Tabbed Sign In / Create Account, validation, password visibility toggle, pre-seeded demo credentials (`demo@hopenet.app` / `password123` + Fill button), Google OAuth redirect & `?error=` banners | `Forgot password?` shows info notice only; email/password uses `localStorage` |
| `src/components/ProfileView.tsx` | Client | Banner, Edit Profile modal (`localStorage`), Posts/About/Saved tabs, Sign out (`POST /api/auth/logout` + clears local session), syncs `/api/auth/session` + **Google Account** badge | **Saved** tab shows static empty state instead of reading `hopenet_saved_posts`; user posts are hardcoded |
| `src/components/Suggestions.tsx` | Server | Displays 3 suggested people | `"See all"` and `+` connect buttons are non-functional; inline `<svg>` instead of Lucide `Plus` |

---

## 5. Verification Status (Baseline)

| Command | Result | Details |
| --- | --- | --- |
| `npx tsc --noEmit` | PASS (exit `0`) | Zero TypeScript errors |
| `npx eslint <changed files>` | PASS (exit `0`) | Zero ESLint errors or warnings across all new & edited files |
| `npm run lint` | **FAIL (exit `1`)** | `package.json` runs `next lint` → `Invalid project directory provided, no such directory: E:\anti_gravity\lint` |
| `npm run build` | Not re-run | Verify after removing `postcss.config.mjs` |

---

## 6. Issues & Technical Debt Found

### High Priority
1. **Broken `lint` script in `package.json`:** Change `"lint": "next lint"` back to `"lint": "eslint"`.
2. **Conflicting PostCSS config files:** Delete leftover Tailwind v4 `postcss.config.mjs` (keep `postcss.config.js`).
3. **Google OAuth requires `.env.local` to go live:** Populate `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `AUTH_SECRET` from `.env.example` and register `http://localhost:3000/api/auth/google/callback` in Google Cloud Console.

### Medium Priority
4. **Profile **Saved** tab disconnected from bookmarked posts:** `ProfileView.tsx` still displays a static "No saved posts yet" card instead of reading `hopenet_saved_posts` from `src/data/posts.ts`.
5. **Unbranded root metadata & unused Geist fonts:** Update `src/app/layout.tsx` metadata for HopeNet; map `--font-geist-sans` / `--font-geist-mono` in `tailwind.config.js` and remove hardcoded `Arial` override in `src/app/globals.css`.
6. **Non-functional stubs remaining:**
   - Post composer in `Feed.tsx` (`readOnly`)
   - Comment submission, Share, and `...` menu in `Post.tsx`
   - `+` connect buttons and `"See all"` in `Suggestions.tsx` (also replace inline SVG with `Plus` from `lucide-react`)
7. **Database & real backend persistence:** Email/password auth, posts, comments, likes, bookmarks, messages, and notifications still use mock data / `localStorage` instead of a database.

### Low Priority
8. **Refresh `README.md`:** Document the new sidebar navigation/bookmarking and Google OAuth `.env.local` setup steps.
9. **Sync `Feed.tsx` composer avatar & `Post.tsx` comment avatar** with the active user initial (currently hardcoded `"U"`).
10. **Commit current working tree** once `postcss.config.mjs` and `package.json` lint script are cleaned up.

---

## 7. Quick Reference: Where to Edit What

| Goal | Target File(s) |
| --- | --- |
| Fix `npm run lint` | `package.json` (`"lint": "eslint"`) |
| Remove PostCSS v4 leftover | Delete `postcss.config.mjs` |
| Configure Google OAuth credentials | Copy `.env.example` → `.env.local` |
| Customize OAuth / session cookie logic | `src/lib/auth.ts`, `src/app/api/auth/**` |
| Edit Login / Sign Up form or demo creds | `src/components/AuthForm.tsx`, `src/app/login/page.tsx` |
| Edit top toolbar, search, or popovers | `src/components/Header.tsx` |
| Edit sidebar tabs or communities | `src/components/Sidebar.tsx`, `src/data/posts.ts` |
| Edit feed filtering, composer, or posts | `src/components/Feed.tsx`, `src/data/posts.ts` |
| Edit post card actions / comments | `src/components/Post.tsx` |
| Edit profile page / wire Saved tab | `src/components/ProfileView.tsx`, `src/app/profile/page.tsx` |
| Make right suggestions panel interactive | `src/components/Suggestions.tsx` |
| Update brand title, description, fonts | `src/app/layout.tsx`, `src/app/globals.css`, `tailwind.config.js` |

---

## 8. Suggested Plan for the Next Edit

1. **Fix tooling baseline:** Delete `postcss.config.mjs`, restore `"lint": "eslint"` in `package.json`, and run `npm run build` + `npm run lint`.
2. **Finish brand polish:** Update root metadata in `src/app/layout.tsx`, wire `Geist` fonts in `tailwind.config.js` + `src/app/globals.css`, and replace the inline SVG in `Suggestions.tsx`.
3. **Wire remaining UI stubs:**
   - Connect `ProfileView.tsx` **Saved** tab to `FEED_POSTS` + `hopenet_saved_posts`.
   - Make `Feed.tsx` post composer create new posts (persisted in `localStorage`).
   - Make `Post.tsx` comment submission and `Suggestions.tsx` connect buttons interactive.
4. **Update `README.md`** with sidebar tabs, post bookmarking, and Google OAuth setup steps.
5. **Commit a clean checkpoint**, then consider adding a database + real email/password backend (e.g., Supabase, Postgres + Prisma, or Firebase) alongside Google OAuth.
