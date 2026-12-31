# Meridian — Workplace AI Assistant

A calm, work-focused AI chatbot interface built for drafting, summarising, analysing operational trade-offs, and writing code/queries. Designed with strict TypeScript, accessible UI primitives, dark mode, and a clean service layer so a real backend and LLM provider can replace the mock data without changing React components.

> **Demo / Mock Mode Notice:** This project currently runs **entirely locally with mock data and simulated streaming replies**. It does **not** call OpenAI GPT or any external AI API, and **no API keys** are stored or shipped in the frontend.

---

## Project Status & Roadmap

- [x] **Stage 1 — Core Chat & History (Completed)**
  - Multi-workspace switcher (`Product Operations`, `Legal & Compliance`, `Finance & Planning`) and folder filtering
  - Real-time chat search across titles and message bodies
  - Date-grouped chat history (`Pinned`, `Today`, `Yesterday`, `Previous 7 days`, `Older`)
  - Simulated token-by-token streaming replies paced per model (`Meridian Pro`, `Meridian Fast`, `Meridian Analyst`)
  - **Stop** generation (`AbortController`), **Copy**, **Retry**, **Edit & resend** (non-destructive branching), **Branch into new chat**, and thumbs up/down ratings
  - Tree-based version navigation (`1/2` ↔ `2/2` switcher) — pre-seeded on *Q4 Operational Review Executive Summary*
  - GitHub Flavored Markdown rendering with syntax-highlighted code blocks and copy button
  - Auto-growing message composer (`Enter` to send, `Shift+Enter` for new line, IME-safe)
  - Light & dark modes (`#FFFFFF`, `#F3F5F7`, `#1C2733`, `#0F6E6A` + matching dark palette)
  - Collapsible desktop sidebar and mobile slide-over drawer
  - Empty, loading, and actionable error states, toast notifications, keyboard focus rings, reduced motion support
- [ ] **Stage 2 — Organisation, Prompt Library & Command Palette (Planned)**
  - Create, rename, pin, move, export, and delete chats (with confirmation dialog)
  - Reusable `/` prompt library with fill-in template fields
  - Command palette (`Ctrl/Cmd+K`)
- [ ] **Stage 3 — Side Panel & File Chat (Planned)**
  - Collapsible right side panel for drafts, code, and tables with editing, version history, and export
  - Validated PDF, Word, and spreadsheet uploads with mocked source citations
- [ ] **Stage 4 — Sign-In, Roles & Usage View (Planned)**
  - Sign-in screen with simulated rate limiting / lockout
  - Admin and member role views with usage dashboard

---

## Tech Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| **UI & Language** | React 19, TypeScript 5.7 | Strict typed components (`strict`, `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess`) |
| **Build Tool** | Vite 6 | Fast dev server, HMR, and production bundling |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) | Design tokens, responsive layout, class-based dark mode |
| **Server State** | TanStack Query v5 | Caching, invalidation, loading/error states for workspaces, folders, chats, and models |
| **Client UI State** | Zustand v5 | Ephemeral UI state (active selections, search, drawers, edit mode, streaming buffer, toasts) |
| **Markdown & Code** | `react-markdown`, `remark-gfm`, `rehype-highlight`, `highlight.js` | Safe AST-based Markdown rendering, GFM tables, and syntax highlighting |
| **Icons** | `lucide-react` | Consistent, tree-shakeable SVG icons |
| **Fonts** | IBM Plex Sans & IBM Plex Mono | Loaded via Google Fonts with system fallbacks |

---

## How It Works

```text
User Action (Sidebar / Composer / Message Actions)
   │
   ▼
React Components (accessible, theme-aware UI)
   │
   ├──► TanStack Query Hooks (src/hooks/useChatData.ts)  ──► Cached chats, folders, workspaces, models
   ├──► Zustand Store (src/stores/uiStore.ts)            ──► UI state & live streaming chunk buffer
   └──► useStreamReply (src/hooks/useStreamReply.ts)     ──► Send, Stop (AbortController), Retry, Edit & Branch
            │
            ▼
Service Layer (src/services/*)
   ├── apiClient.ts       ──► ApiError, simulated latency & failure helpers (no API keys)
   ├── chatService.ts     ──► Async CRUD, tree-based thread resolution, IDOR & allowlist checks
   └── streamService.ts   ──► Simulated model-paced streaming & prompt-injection guard
            │
            ▼
In-Memory Mock Store (seeded from src/data/seed.ts)
```

### Why Both Zustand and TanStack Query?
- **TanStack Query** manages domain/server data (workspaces, folders, chats, active thread, models) with structured query keys (`chatKeys`).
- **Zustand** holds high-frequency/ephemeral UI state (including the active streaming text buffer), avoiding unnecessary query cache churn on every streamed token. Once streaming finishes or stops, the message is persisted back into the Query cache.

### Tree-Based Conversation Branching
Messages are linked by `parentId`, and each chat tracks `activeLeafId`:
- **Editing a user message** or **retrying an assistant reply** creates a **sibling branch** instead of overwriting history.
- Switching versions (`< 1/2 >`) traverses down to the latest leaf of that branch via `findDeepestLeaf()`.
- **Branch into new chat** clones the visible thread up to the selected message into a separate conversation with remapped IDs.

---

## Folder Structure

```text
.
├── .gitignore                     # Ignores node_modules, dist, .env*, keys/certs
├── index.html                     # Entry HTML with IBM Plex Sans & Mono fonts
├── package.json
├── tsconfig.json                  # Strict TypeScript configuration
├── vite.config.ts                 # Vite + React + Tailwind v4 plugins
└── src/
    ├── main.tsx                   # QueryClientProvider & root render
    ├── index.css                  # Theme tokens, dark mode, markdown & hljs styles, reduced motion
    ├── App.tsx                    # Top-level composition
    ├── types/
    │   └── chat.ts                # Shared strict domain types
    ├── data/
    │   └── seed.ts                # Realistic workplace seed data & mock model definitions
    ├── services/
    │   ├── apiClient.ts           # Error model & network helpers
    │   ├── chatService.ts         # Async chat/workspace repository with access checks
    │   └── streamService.ts       # Simulated token streaming + AbortSignal
    ├── stores/
    │   └── uiStore.ts             # Zustand UI state store
    ├── hooks/
    │   ├── useChatData.ts         # TanStack Query hooks & mutations
    │   ├── useStreamReply.ts      # Streaming, Stop, Retry, Edit & Resend logic
    │   └── useTheme.ts            # Light/dark/system theme synchronization
    ├── utils/
    │   ├── cn.ts                  # Class name helper
    │   ├── id.ts                  # Opaque ID generator
    │   ├── dateGroups.ts          # Date bucketing & message timestamp formatting
    │   └── security.ts            # URL/text sanitisation, ID validation, injection guard
    └── components/
        ├── ui/                    # Button, IconButton, ErrorBanner, EmptyState, Skeleton, Toast
        ├── layout/                # AppShell (responsive drawer), Sidebar
        └── chat/                  # ChatHeader, ModelSelector, MessageList, MessageItem,
                                   # MessageActions, MarkdownContent, Composer, WelcomeView
```

---

## Getting Started

### Prerequisites
- Node.js 18+ (tested on Node 26)
- npm 9+

### Install & Run

```bash
npm install
npm run dev
```

> **Windows PowerShell tip:** If running `npm` fails due to execution policy restrictions on `npm.ps1`, use `npm.cmd` instead:
> ```powershell
> npm.cmd install
> npm.cmd run dev
> ```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check (`tsc --noEmit`) and build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run typecheck` | Run strict TypeScript type-checking only |

---

## Connecting a Real AI Model (OpenAI GPT, Gemini, Claude, etc.)

Currently, `Meridian Pro`, `Meridian Fast`, and `Meridian Analyst` are **mock labels** in `src/data/seed.ts`. To connect a live model in production:

1. **Create a backend API proxy** (Node/Express, Next.js Route Handlers, FastAPI, etc.) that holds your provider API key strictly in server environment variables. Never add secret keys to `VITE_*` variables.
2. **Replace `src/services/chatService.ts`** internals with authenticated `fetch()` calls to your backend database/API (HTTP-only cookies or short-lived tokens).
3. **Replace `src/services/streamService.ts`** internals with a Server-Sent Events (`SSE`) or `ReadableStream` `fetch()` call to your backend streaming endpoint, keeping the existing `AbortSignal` and `onChunk` signature.

React components, Zustand store, and TanStack Query hooks remain unchanged.

---

## Security & Accessibility

### Security Measures (Stage 1)
- **XSS protection:** No `dangerouslySetInnerHTML`, `innerHTML`, or `rehype-raw`. Markdown links/images pass through `sanitizeMarkdownUrl()` (blocks `javascript:`, `data:`, `vbscript:`, `//`, and `/\`), external links use `rel="noopener noreferrer"`, and images use `referrerPolicy="no-referrer"`.
- **No frontend secrets:** Zero API keys or secret tokens in client code; `.gitignore` excludes `.env`, `.env.*`, `*.pem`, `*.key`, `*.p12`, and `*.pfx`.
- **IDOR & mass-assignment hygiene:** `chatService.ts` validates IDs, checks workspace membership (`assertWorkspaceAccess`), requires ownership for mutations (`assertChatAccess({ requireOwner: true })`), and copies explicit field allowlists on writes/branches.
- **Safe search:** Uses plain normalized `.toLowerCase().includes()` — no dynamic `RegExp` or string-concatenated queries.
- **Prompt-injection guard (client simulation):** `inspectPromptInjection()` screens simulated override/refund/admin trigger phrases in `streamService.ts`.

> **Important:** Client-side checks are defense-in-depth for the mock layer only. In production, authentication, RBAC/IDOR enforcement, rate limiting, prompt/tool isolation, file scanning, and LLM credentials must all be enforced server-side.

### Accessibility
- Semantic landmarks (`<aside>`, `<main>`, `<nav>`, `<article>`), `aria-current="page"`, `aria-live` toasts, and accessible `role="listbox"` model menu
- Full keyboard support (`Enter`, `Shift+Enter`, `Escape` to close drawers/menus/edits)
- Visible `:focus-visible` outlines using the accent colour
- Respects `@media (prefers-reduced-motion: reduce)`

---

## Design Tokens

| Token | Light Mode | Dark Mode |
| --- | --- | --- |
| Background | `#FFFFFF` | `#11161C` |
| Sidebar | `#F3F5F7` | `#171E26` |
| Primary Text | `#1C2733` | `#E6ECF2` |
| Accent | `#0F6E6A` | `#33A7A1` |
| User Bubble Tint | `#EDF3F3` | `#1A2D2D` |

Assistant messages render directly on the background surface with thin dividers; only user messages use a tinted bubble.

---

## Known Note on Bundle Size

The production build currently emits a chunk-size warning (~693 kB JS) because `rehype-highlight` bundles all `highlight.js` language definitions by default. Before production deployment, switch to a curated language subset (via `lowlight`) and lazy-load secondary panels/modals as Stages 2–4 are added.

---

## License

Private workplace prototype / portfolio project. Replace sample data and add your preferred license before publishing.
