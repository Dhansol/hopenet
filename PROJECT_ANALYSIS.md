# HopeNet (`anti_gravity`) — Project Analysis & Next-Edit Guide

> Generated from codebase inspection on 2026-12-23. Use this file as a fast context map before making the next edit.

## 1. Overview

**HopeNet** (package name: `anti_gravity`) is an early-stage, static-data social/community feed UI prototype built with the **Next.js App Router**. It renders a LinkedIn/social-style 3-column layout: sticky top header, left navigation sidebar, central post feed with basic client-side interactions, and right "People you may know" suggestions panel.

- **Current state:** UI prototype only (no backend, API routes, database, authentication, or state persistence).
- **Git state:** All HopeNet work and the Tailwind v3 downgrade are **uncommitted** on top of `de99742` (`Initial commit from Create Next App`).
  - Modified: `package.json`, `package-lock.json`, `src/app/globals.css`, `src/app/page.tsx`
  - Untracked: `postcss.config.js`, `tailwind.config.js`, `src/components/`

---

## 2. Tech Stack & Dependencies

| Layer | Package / Tool | Version | Notes |
| --- | --- | --- | --- |
| Framework | `next` | `16.1.6` | App Router, `next/font/google` |
| UI Runtime | `react`, `react-dom` | `19.2.3` | Only `Post.tsx` uses `'use client'` |
| Language | `typescript` | `^5` | `strict: true`, path alias `@/*` → `./src/*` |
| Styling | `tailwindcss` | `^3.4.19` | Downgraded from template v4; custom colors `brand-blue` (`#1d4ed8`), `brand-pink` (`#ec4899`) |
| CSS Tooling | `postcss`, `autoprefixer` | `^8.5.8`, `^10.4.27` | Duplicate config issue — see Section 6 |
| Icons | `lucide-react` | `^0.577.0` | Used in `Header`, `Sidebar`, `Post` (`Suggestions` still has 1 inline SVG) |
| Linting | `eslint`, `eslint-config-next` | `^9`, `16.1.6` | `npm run lint` is currently broken — see Section 6 |

---

## 3. Directory & File Structure

```text
e:\anti_gravity\
├── public/                     # Default Next.js SVGs only (currently unused)
│   ├── file.svg
│   ├── globe.svg
│   ├── next.svg
│   ├── vercel.svg
│   └── window.svg
├── src/
│   ├── app/
│   │   ├── favicon.ico
│   │   ├── globals.css         # Tailwind v3 directives + basic CSS vars
│   │   ├── layout.tsx          # Root layout (Geist fonts, boilerplate metadata)
│   │   └── page.tsx            # Home page assembling 3-column layout
│   └── components/
│       ├── Feed.tsx            # Composer stub + hardcoded posts list
│       ├── Header.tsx          # Sticky top bar, search input, icon actions
│       ├── Post.tsx            # Interactive post card ('use client')
│       ├── Sidebar.tsx         # Left nav menu + static communities
│       └── Suggestions.tsx     # Right panel "People you may know"
├── eslint.config.mjs           # ESLint flat config (next core-web-vitals + ts)
├── next.config.ts              # Empty NextConfig
├── package.json
├── postcss.config.js           # Tailwind v3 PostCSS config (active target)
├── postcss.config.mjs          # Leftover Tailwind v4 config (CONFLICT!)
├── tailwind.config.js          # Tailwind v3 config + brand colors
├── tsconfig.json               # Strict TS config with @/* alias
└── README.md                   # Default Create Next App README
```

---

## 4. Architecture & Data Flow

```text
src/app/layout.tsx (Server)
└── src/app/page.tsx (Server) — max-w-[1400px] flex layout
    ├── Header.tsx (Server)        — Sticky top-0, brand "HopeNet", search, 5 icon buttons, avatar "U"
    ├── Sidebar.tsx (Server)       — Hidden < lg; sticky top-[5rem]; 6 nav items + 2 communities
    ├── Feed.tsx (Server)          — Composer stub + hardcoded array of 2 posts
    │   └── Post.tsx (Client)      — Local useState for like/connected/showComments
    └── Suggestions.tsx (Server)   — Hidden < xl; sticky top-[5rem]; 3 hardcoded people
```

### Component Inventory & Interactivity Matrix

| File | Render Mode | Data Source | Working Interactions | Non-Functional / Stubbed UI |
| --- | --- | --- | --- | --- |
| `src/app/layout.tsx` | Server | Static | Loads `Geist` & `Geist_Mono` | Metadata still says `"Create Next App"` |
| `src/app/page.tsx` | Server | None | Layout shell | — |
| `src/components/Header.tsx` | Server | Static | `<Link href="/">HopeNet</Link>` | Search input, Home/Users/Briefcase/MessageSquare/Bell buttons, avatar `U` |
| `src/components/Sidebar.tsx` | Server | Inline `MENU_ITEMS` | Hover styles only | Nav items (`Feed` hardcoded active) & communities (`React Devs`, `UI/UX Designers`) are non-link `<div>`s |
| `src/components/Feed.tsx` | Server | Inline `posts` (2 items) | Renders `<Post>` list | `"Start a post, share a hope..."` input is `readOnly` |
| `src/components/Post.tsx` | **Client** | Props from `Feed.tsx` | Toggle **Like** (+ count), toggle **Comments** visibility, **Connect** → `Pending` | Comment `<input>` cannot submit; **Share** button; **More (`...`)** button; author name click |
| `src/components/Suggestions.tsx` | Server | Inline `suggestions` (3 items) | Hover styles only | `"See all"` link, `+` connect buttons, name click; uses inline `<svg>` instead of Lucide `Plus` |

---

## 5. Verification Status (Baseline)

Checks run during analysis:

| Command | Result | Details |
| --- | --- | --- |
| `npx tsc --noEmit` | PASS (exit `0`) | Zero TypeScript errors |
| `npx eslint src` | PASS (exit `0`) | Zero ESLint errors or warnings |
| `npm run lint` | **FAIL (exit `1`)** | Runs `next lint` → `Invalid project directory provided, no such directory: E:\anti_gravity\lint` |
| `npm run build` | Not run | Verify after resolving the duplicate PostCSS config conflict |

---

## 6. Issues & Technical Debt Found

### High Priority (Fix First)
1. **Broken `lint` script in `package.json`:**
   - The initial commit had `"lint": "eslint"`, which was changed to `"lint": "next lint"`. Next.js 16 removed `next lint`, so `npm run lint` fails immediately.
   - **Fix:** Change `scripts.lint` in `package.json` back to `"eslint"`.
2. **Conflicting PostCSS config files:**
   - Both `postcss.config.js` (Tailwind v3: `tailwindcss`, `autoprefixer`) and leftover `postcss.config.mjs` (Tailwind v4: `@tailwindcss/postcss`) exist at the repo root.
   - `@tailwindcss/postcss` is **not** installed in `package.json`.
   - **Fix:** Delete `postcss.config.mjs` (keep `postcss.config.js` for Tailwind v3).

### Medium Priority (Polish & Consistency)
3. **Geist fonts loaded but unused:**
   - `src/app/layout.tsx` attaches `--font-geist-sans` and `--font-geist-mono` to `<body>`, but `src/app/globals.css` hardcodes `font-family: Arial, Helvetica, sans-serif;` and `tailwind.config.js` does not map `fontFamily.sans` / `fontFamily.mono`.
   - **Fix:** Add `fontFamily` mappings in `tailwind.config.js` (`sans: ['var(--font-geist-sans)', 'sans-serif']`, `mono: ['var(--font-geist-mono)', 'monospace']`) and remove the hardcoded `Arial` override in `globals.css`.
4. **Unbranded metadata & README:**
   - `src/app/layout.tsx` still uses `"Create Next App"` / `"Generated by create next app"`.
   - `README.md` is still default Create Next App boilerplate.
5. **Inline SVG instead of `lucide-react`:**
   - `src/components/Suggestions.tsx` draws a raw `+` `<svg>` even though `lucide-react` is installed (use `Plus`).
6. **Non-semantic interactive elements & missing `aria-label`s:**
   - `Sidebar.tsx` menu items and communities use `<div>` instead of `<Link>` / `<button>`.
   - `Post.tsx` clickable comment counter uses `<span>` instead of `<button>`.
   - Icon-only buttons in `Header.tsx`, `Post.tsx`, and `Suggestions.tsx` lack `aria-label` attributes.
   - `Post.tsx` has an unused `group` class on `<h3>`.
7. **Array index keys:**
   - `Feed.tsx`, `Sidebar.tsx`, `Post.tsx` (comments), and `Suggestions.tsx` use `key={idx}`. Add stable `id` fields once data becomes dynamic (creating/deleting/sorting items).

### Low Priority / Design Considerations
8. **Mobile responsiveness:**
   - `Sidebar` is hidden below `lg`, `Suggestions` is hidden below `xl`, and there is no mobile navigation bar or drawer.
   - `Header.tsx` keeps the full search bar (`px-8`) and all 6 right-side controls visible on narrow screens, which will crowd/overflow mobile viewports.
9. **No shared types or mock-data layer:**
   - Types (`PostProps`, comment type) and mock arrays are embedded directly inside components. Extract to `src/types/` and `src/data/` before adding interactivity or API routes.
10. **Clean Git baseline:**
    - Consider committing the current working state (after fixing `lint` and `postcss.config.mjs`) so future feature edits have a clean diff.

---

## 7. Quick Reference: Where to Edit What

| Goal | Target File(s) |
| --- | --- |
| Fix `npm run lint` | `package.json` (`"lint": "eslint"`) |
| Remove PostCSS v4 leftover | Delete `postcss.config.mjs` |
| Update brand title, description, fonts | `src/app/layout.tsx`, `src/app/globals.css`, `tailwind.config.js` |
| Customize brand colors (`brand-blue`, `brand-pink`) | `tailwind.config.js` |
| Change page layout / column widths | `src/app/page.tsx` |
| Edit top nav, search bar, notifications | `src/components/Header.tsx` |
| Edit left nav links or communities | `src/components/Sidebar.tsx` |
| Create new post composer / feed state | `src/components/Feed.tsx` (convert to `'use client'` or split a `PostComposer` client component) |
| Implement comment submission, Share, Connect toggle | `src/components/Post.tsx` |
| Implement suggestion connect / "See all" | `src/components/Suggestions.tsx` (add `'use client'`) |
| Add backend endpoints | Create `src/app/api/<route>/route.ts` |
| Add subpages (e.g., groups, saved, messages, profile) | Create `src/app/<route>/page.tsx` |
| Extract types & mock data | Create `src/types/index.ts` and `src/data/mock.ts` |

---

## 8. Suggested Plan for the Next Edit

1. **Stabilize config & tooling**
   - Delete `postcss.config.mjs`.
   - Restore `"lint": "eslint"` in `package.json`.
   - Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` to confirm a green baseline.
2. **Finish brand & typography basics**
   - Update `metadata` in `src/app/layout.tsx` for HopeNet.
   - Wire `Geist` font variables in `tailwind.config.js` and `src/app/globals.css`.
   - Replace the inline SVG in `Suggestions.tsx` with `Plus` from `lucide-react`.
3. **Structure data for real interactivity**
   - Add `src/types/index.ts` (`Post`, `Comment`, `UserSummary`, `Community`) and `src/data/mock.ts` with stable `id`s.
4. **Implement core client interactions**
   - Make the post composer in `Feed.tsx` functional (create new posts at the top of the feed).
   - Wire comment submission in `Post.tsx` and allow toggling `Pending` back to `Connect`.
   - Make search filtering, sidebar active tab switching, and suggestion connect buttons interactive.
5. **Accessibility & mobile layout**
   - Add `aria-label`s to icon buttons, convert clickable `<div>`/`<span>` elements to `<button>`/`<Link>`, and add a responsive header/mobile bottom nav.
6. **Commit a clean checkpoint** before moving on to backend/API routes, auth, or database integration.
