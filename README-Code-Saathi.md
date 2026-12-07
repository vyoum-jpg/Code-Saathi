# Code Saathi

Code Saathi is a coding-learning platform with an AI coding assistant called **Code Yaar**. It combines structured lessons, a coding playground, programming problems, and per-user learning progress in one web application.

## Features

- **Code Playground** — write and execute code in an editor powered by Monaco.
- **Six programming languages** — Python, C, C++, Java, JavaScript, and TypeScript.
- **Learn** — structured learning sections for Python, Data Structures and Algorithms, Web Development, and Projects.
- **Arena** — programming problems organized by topic and difficulty, with code execution and test-case submissions.
- **Progress tracking** — track lesson completion and Arena attempts/solutions for the signed-in user.
- **Code Yaar** — an AI coding assistant that can chat, explain code, help debug, provide hints, review code, and discuss time and space complexity.
- **Editor and page context** — Code Yaar can receive relevant context from the active Playground, lesson, or Arena problem.
- **Authentication** — Supabase email/password authentication and Google sign-in.

## Technology

| Area | Technology |
|---|---|
| Application framework | Next.js 14 (App Router) |
| UI | React 18 |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Code editor | Monaco Editor (`@monaco-editor/react`) |
| Authentication and database | Supabase (`@supabase/ssr`, `@supabase/supabase-js`) |
| AI assistant | Groq API |
| Code execution and judging | OnlineCompiler.io API |
| Client state | Zustand |
| Data fetching utilities | TanStack Query |
| Icons | Lucide React |

## Requirements

- Node.js 18.17 or later
- npm
- A Supabase project
- A Groq API key for Code Yaar
- An OnlineCompiler.io API key for code execution and Arena judging

## Getting Started

### 1. Get the project

Clone the repository or extract the project archive. Open a terminal in the directory containing `package.json`.

```bash
git clone https://github.com/vyoum-jpg/Code-Saathi.git
cd Code-Saathi
```

Use the actual repository directory if your local folder has a different name.

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

Create a local environment file from the example:

**Windows PowerShell**
```powershell
Copy-Item .env.example .env.local
```

**macOS / Linux**
```bash
cp .env.example .env.local
```

Add your project credentials:

```env
# Supabase — public client configuration
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY

# Server-side secrets
GROQ_API_KEY=YOUR_GROQ_API_KEY
ONLINE_COMPILER_API_KEY=YOUR_ONLINE_COMPILER_API_KEY

# Optional — defaults to https://api.onlinecompiler.io
ONLINE_COMPILER_API_URL=https://api.onlinecompiler.io
```

Do not commit `.env.local`. Keep `GROQ_API_KEY` and `ONLINE_COMPILER_API_KEY` server-side; do not rename them with a `NEXT_PUBLIC_` prefix.

### 4. Set up Supabase

1. Create a Supabase project.
2. Copy the project URL and anon key into `.env.local`.
3. Open the project's **SQL Editor**.
4. Run `supabase/migrations/001_create_user_tables.sql` once to create the main profile, progress, submission, conversation, and activity tables, along with their policies and triggers.
5. If the lesson or Arena progress tables are missing, run `supabase/migrations/002_create_progress_tables.sql`. See `SUPABASE_PROGRESS_SETUP.md` for the recovery procedure.

The application uses Supabase Auth and database Row Level Security for user-specific data.

### 5. Configure authentication

The application includes email/password authentication and Google sign-in.

- Enable the Email provider in **Supabase → Authentication → Sign In / Providers**.
- To use Google sign-in, enable the Google provider and configure its OAuth credentials in Supabase.
- In **Authentication → URL Configuration**, add the local callback URL:
  `http://localhost:3000/auth/callback`
- Add your deployed callback URL in the same format:
  `https://YOUR-DOMAIN/auth/callback`

For public email confirmation delivery, configure a custom SMTP provider in Supabase. The application does not send authentication emails directly. See `AUTH_EMAIL_SETUP.md` for the email setup steps.

### 6. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run the Next.js ESLint command |

## Project Structure

```text
.
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── arena/execute/     # Arena execution and judging endpoint
│   │   │   ├── execute/           # Playground code execution endpoint
│   │   │   └── yaar/chat/         # Code Yaar chat endpoint
│   │   ├── arena/                 # Problem list, problem workspace, progress
│   │   ├── learn/                 # Learning categories and lesson pages
│   │   ├── login/                 # Authentication screen
│   │   └── playground/            # Code editor workspace
│   ├── components/
│   │   ├── Editor/                # Monaco editor and output components
│   │   ├── Layout/                # Shared header and footer
│   │   ├── Progress/              # Progress synchronization
│   │   └── Yaar/                  # Code Yaar chat interface
│   ├── lib/
│   │   ├── arena/                 # Arena problem data and server helpers
│   │   ├── auth/                  # Authentication context
│   │   ├── learn/                 # Lesson practice data
│   │   ├── supabase/              # Supabase browser/server clients
│   │   └── yaar/                  # Assistant prompts, state, and types
│   └── middleware.ts              # Supabase session refresh
├── supabase/
│   └── migrations/                # Database SQL migrations
├── .env.example
├── package.json
└── README.md
```

## External Services

| Service | Purpose | Required for |
|---|---|---|
| Supabase | Authentication and user progress data | Sign-in and synced progress |
| Groq | Generates Code Yaar responses | AI assistant |
| OnlineCompiler.io | Executes code and evaluates Arena submissions | Playground and Arena code execution |

The API keys for Groq and OnlineCompiler.io are read by server-side API routes. Never expose those keys in browser code or commit them to source control.

## Deployment

The application can be deployed to a Next.js-compatible hosting platform such as Vercel.

1. Import the repository into the hosting platform.
2. Add the environment variables from `.env.local` to the project's environment settings.
3. Confirm that the Supabase URL configuration includes the production callback URL.
4. Confirm that the required SQL migrations have been applied to the Supabase project used by production.
5. Deploy the application.

Environment variables added or changed in the hosting dashboard generally require a new deployment before they take effect.

## Troubleshooting

- **Code Yaar says the AI service is not configured:** check `GROQ_API_KEY` in the local or deployment environment.
- **Code execution reports that the API key is not configured:** check `ONLINE_COMPILER_API_KEY` and `ONLINE_COMPILER_API_URL`.
- **Supabase reports missing progress tables:** follow `SUPABASE_PROGRESS_SETUP.md` and verify that the app points to the same Supabase project where the SQL was run.
- **Confirmation emails do not arrive:** check Supabase Auth SMTP settings and provider delivery logs. See `AUTH_EMAIL_SETUP.md`.
- **Authentication redirects fail:** check the Site URL and Redirect URLs in Supabase Auth settings.

## Notes

- The repository does not define a dedicated `npm test` script.
- External services require valid credentials; the application cannot provide AI responses or execute code when the corresponding service is unavailable.
