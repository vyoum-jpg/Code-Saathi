# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Code Sathi** — A Next.js 14 application for learning to code with an AI tutor ("Code Yaar"). Features a Monaco-based code editor, real-time chat with mode-specific AI assistance (Explain, Debug, Hint, Review), and persistent progress tracking.

**Current Status**: ✅ **Fully functional** — All 4 routes working, Editor + CodeYaarChat integration, Groq API with qwen/qwen3.8-27b model, natural Hinglish personality, code execution API.

## Tech Stack

- **Framework**: Next.js 14.2.5 (App Router)
- **Language**: TypeScript 5.5.3 (strict mode)
- **Styling**: Tailwind CSS 3.4.6 with custom design system
- **State**: Zustand 4.5.4 with persist middleware (localStorage)
- **Editor**: @monaco-editor/react 4.6.0
- **AI**: Groq API (qwen/qwen3.8-27b) — no silent fallback to mocks
- **Data Fetching**: @tanstack/react-query 5.x
- **Icons**: lucide-react 0.395.0
- **Utilities**: clsx, tailwind-merge, marked, highlight.js

## Commands

```bash
# Development
npm run dev          # Start dev server (http://localhost:3000)

# Build & Production
npm run build        # Production build
npm run start        # Start production server

# Linting
npm run lint         # Run ESLint

# Type checking (via IDE or)
npx tsc --noEmit     # Check types without emitting
```

## Project Structure

```
codeyaar/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── yaar/chat/route.ts   # AI chat endpoint (Groq)
│   │   │   └── execute/route.ts     # Code execution endpoint (Python)
│   │   ├── learn/page.tsx           # Learning section with categories
│   │   ├── playground/page.tsx      # Full-screen coding playground
│   │   ├── progress/page.tsx        # Progress dashboard with XP/badges
│   │   ├── globals.css              # Tailwind + custom CSS
│   │   ├── layout.tsx               # Root layout with providers
│   │   ├── page.tsx                 # Homepage with live playground
│   │   └── providers.tsx            # React Query + theme provider
│   ├── components/
│   │   ├── Editor/
│   │   │   └── CodeEditor.tsx       # Monaco editor + toolbar + output
│   │   ├── Layout/
│   │   │   ├── Header.tsx           # Navigation, theme toggle, Yaar toggle
│   │   │   └── Footer.tsx           # Site footer
│   │   └── Yaar/
│   │       └── YaarChat.tsx         # Chat UI + floating widget
│   └── lib/
│       ├── utils.ts                 # cn(), formatting, languages, default code
│       └── yaar/
│           ├── store.ts             # Zustand store (chat, progress, settings)
│           ├── types.ts             # TypeScript interfaces
│           └── prompt.ts            # Legacy Hinglish prompt (reference)
├── .env.local                       # GROQ_API_KEY (gitignored)
├── .gitignore
├── .eslintrc.json                   # ESLint config
├── next.config.js                   # Next.js config (Groq domain, webpack fallback)
├── tailwind.config.ts               # Design system (colors, fonts, animations)
├── tsconfig.json                    # TypeScript config (paths, strict)
└── package.json
```

## Key Architectural Patterns

### 1. Zustand Store (`src/lib/yaar/store.ts`)
Single source of truth for:
- **Chat state**: messages, loading, current mode, code context
- **Progress tracking**: lessons, user progress, XP, completions
- **UI state**: sidebar open/closed
- **Settings**: Hinglish level (low/medium/high), voice enabled
- **Persistence**: progress, sidebar, settings saved to localStorage

Selectors exported for performance (e.g., `useMessages`, `useCurrentMode`).

### 2. Code Yaar AI Modes (5 modes)
| Mode | Purpose | Trigger |
|------|---------|---------|
| `chat` | General coding help | Default |
| `explain` | Explain selected code | User highlights code |
| `debug` | Fix errors | Error occurs / user pastes error |
| `hint` | Progressive hints | User stuck, wants guidance |
| `review` | Code improvement | User wants review |

Mode-specific instructions in API route's `MODE_PROMPTS`.

### 3. Code Context Flow
1. User selects code in Monaco editor → `onDidChangeCursorSelection`
2. Selection + full code + language sent to `setCodeContext` (Zustand)
3. Chat API receives context → builds system message with code
4. Code Yaar responds with mode-appropriate explanation

### 4. API Routes
- **`/api/yaar/chat`** — Uses Groq API (qwen/qwen3.8-27b) with `GROQ_API_KEY` env var. **No silent fallback to mocks**. Returns actual errors to frontend. Builds messages: system prompt + mode prompt + code context + history (last 10) + user message. Returns `{ content: string }` or error.
- **`/api/execute`** — Code execution endpoint. Currently simulates Python execution (placeholder for Pyodide integration). Returns `{ output?: string, error?: string }`.

### 5. Design System (Tailwind)
- **Primary color**: Orange scale (50-950) — `--primary: 24 95% 53%`
- **Surface**: Light `#ffffff` / Dark `#1a1a2e`
- **Fonts**: Inter (sans), JetBrains Mono (mono)
- **Animations**: slide-up/down, fade-in, pulse-soft, bounce-subtle
- **Dark mode**: Class-based (`darkMode: 'class'`)

## Environment Variables

Create `.env.local`:
```env
GROQ_API_KEY=your_groq_api_key  # Get free key at https://console.groq.com/keys
```

**Required** — without it, API returns 503 with clear error (no silent mock fallback).

## Code Yaar System Prompt (in `src/app/api/yaar/chat/route.ts`)

The system prompt defines:
- **Identity**: Code Yaar on Code Sathi platform
- **Personality**: Friendly, patient, knowledgeable tutor
- **Language**: Adapts to user (Hindi, English, or Hinglish) — NOT forced Hinglish
- **Uses `hinglishLevel` setting**: low/medium/high controls Hinglish intensity
- **Response format**: Concise, bold key terms, code blocks, natural emojis
- **5 operating modes** with specific behaviors
- **Context usage**: References provided code/errors directly
- **Conversation behavior**: Maintains history (last 10), handles follow-ups, no repeated intros
- **Supported topics**: Python, JS/TS, C++, Java, DSA, Web, React, Next.js, Git, APIs, DBs

### Hinglish Personality Guidelines
Code Yaar speaks **natural Hinglish by default** (medium level):
- Uses phrases: "arre yaar", "samjha na?", "chal theek hai", "tension mat le", "bas", "ek minute"
- Keeps technical terms in English (variables, functions, arrays, recursion, API)
- Uses Indian analogies when helpful: tiffin dabba (arrays), train bogies (linked lists), chai (stacks), dadi ki kahani (recursion)
- Never repeatedly introduces itself or announces it speaks Hinglish
- Adapts to user's language if they explicitly request English or Hindi
- Structured explanations for beginner/intermediate students

## Completed Features

| Feature | Status |
|---------|--------|
| Project setup (Next.js 14, TypeScript, Tailwind) | ✅ Complete |
| Monaco Editor component with toolbar, language selector, output panel | ✅ Complete |
| CodeYaarChat component (full chat UI + floating widget) | ✅ Complete |
| Header with navigation, theme toggle, Yaar sidebar toggle | ✅ Complete |
| Footer with links | ✅ Complete |
| Zustand store (chat, progress, settings, persistence) | ✅ Complete |
| API route `/api/yaar/chat` with Groq (no silent mock fallback) | ✅ Complete |
| API route `/api/execute` for code execution | ✅ Complete (simulated) |
| TypeScript types for all domain models | ✅ Complete |
| System prompt rewritten for Code Sathi / Code Yaar | ✅ Complete |
| Design system (colors, fonts, animations, dark mode) | ✅ Complete |
| **Homepage (`/`)** with live playground preview | ✅ Complete |
| **`/learn`** — Category tabs, lesson cards, XP rewards | ✅ Complete |
| **`/playground`** — Full-screen editor + Code Yaar sidebar | ✅ Complete |
| **`/progress`** — XP, level, streak, badges, activity | ✅ Complete |
| **Branding**: Code Sathi (website) / Code Yaar (assistant) | ✅ Complete |
| **Groq API key configured with working model (qwen/qwen3.8-27b)** | ✅ Complete |
| **Conversation memory (last 10 messages)** | ✅ Complete |
| **hinglishLevel setting implemented** | ✅ Complete |
| **All 5 modes tested and working** | ✅ Complete |

## Verified Test Scenarios

All tested and working with real AI responses:

1. ✅ **Chat**: "What is a variable in Python?" → Natural Hinglish explanation with tiffin box analogy
2. ✅ **Chat**: "Explain recursion with an example." → Dadi ki kahani + factorial code
3. ✅ **Explain**: Selected Fibonacci recursive line → Explains logic, notes missing base case
4. ✅ **Debug**: IndexError with off-by-one loop → Root cause, fixed code, tiffin analogy
5. ✅ **Hint**: Reverse list problem → Progressive hints (3 levels)
6. ✅ **Hint follow-up**: "Give me another hint" → Continues hint progression
7. ✅ **Review**: Inefficient sum_even function → Identifies issues, suggests improvements
8. ✅ **Follow-up**: "Can you show another example?" → Context-aware tiffin example
9. ✅ **Fresh conversation**: No history leak between sessions
10. ✅ **hinglishLevel=low**: English response with minimal Hinglish
11. ✅ **hinglishLevel=high**: Heavy natural Hinglish

## Routes

| Route | Description |
|-------|-------------|
| `/` | Homepage with hero, features, live playground preview, CTA |
| `/learn` | Category tabs (Python, DSA, Web, Projects), lesson cards with XP/difficulty |
| `/playground` | Full-screen Monaco editor + Code Yaar sidebar, run code |
| `/progress` | XP/streak/level, badges, recent activity, quick actions |

## In Progress / Next Priorities

| Priority | Task | Description |
|----------|------|-------------|
| **P1** | Real code execution | Replace simulated execution with Pyodide (WASM Python) in browser |
| **P2** | Voice input polish | Connect SpeechRecognition to chat input fully |
| **P3** | Error boundaries | Add React error boundaries and loading skeletons |
| **P3** | Keyboard shortcuts | Format (Shift+Alt+F), Run (Ctrl+Enter), etc. |
| **P3** | Lesson detail pages | `/learn/[category]/[lesson]` with content + practice |

## Development Notes

### Adding New Yaar Modes
1. Add to `YaarMode` type in `src/lib/yaar/types.ts`
2. Add label in `YAAR_MODE_LABELS` (same file)
3. Add mode prompt in `MODE_PROMPTS` in `src/app/api/yaar/chat/route.ts`
4. Update UI in `YaarChat.tsx` (mode selector, quick actions)

### Adding Languages
1. Add to `LANGUAGES` array in `src/lib/utils.ts`
2. Add default code in `DEFAULT_CODE` (same file)
3. Update `LanguageSelector` in `CodeEditor.tsx`
4. Monaco language ID must match

### Styling Conventions
- Use `cn()` from `@/lib/utils` for class merging
- Prefer Tailwind utilities over custom CSS
- Custom CSS only in `globals.css` @layer utilities
- Dark mode: use `dark:` prefix, CSS variables for colors

### Type Safety
- Strict TypeScript enabled
- Path alias `@/*` → `./src/*`
- All components typed with interfaces
- API responses typed

### Groq Model Management
- Current: `qwen/qwen3.8-27b` (active as of Dec 2026)
- Models decommission frequently — check `https://api.groq.com/openai/v1/models` with your key
- Update `MODEL` constant in `src/app/api/yaar/chat/route.ts` when needed

## Common Tasks

### Run Single Test
No test framework configured yet. Add Vitest/Jest if needed.

### Debug API Calls
Check browser Network tab → `/api/yaar/chat` or server console for Groq errors.

### Modify Code Yaar Personality
Edit `SYSTEM_PROMPT` constant in `src/app/api/yaar/chat/route.ts` — this is the core personality definition.

### Add New Lesson/Progress Feature
1. Define types in `src/lib/yaar/types.ts` (Lesson, TestCase, UserProgress)
2. Add actions in `src/lib/yaar/store.ts` (setLessons, completeLesson, etc.)
3. Create lesson pages in `src/app/learn/`

## Deployment

- **Vercel** (recommended): Connect repo, add `GROQ_API_KEY` in env vars
- **Docker**: Use `next.config.js` output: 'standalone' for containerization
- Build output: `.next/` directory

## Git Workflow

- Main branch: `master` (configured as default)
- Commit messages: End with `Co-Authored-By: Claude Code <noreply@anthropic.com>`
- No PR automation configured — manual push/merge