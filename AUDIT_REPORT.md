# Code Sathi — Repair and Audit Notes

## Changes made in this repair

### Build and routing
- Corrected the invalid `useCallback` dependency arrays in the home, playground and arena problem pages. The callback argument `newLang` is not a dependency from the component scope.
- Removed `useSearchParams()` from the global scroll-reset component. The login page remains the only route using it, and its content is already wrapped in `Suspense`.
- Added a custom `not-found.tsx` page.
- Corrected the forgot-password link so it uses the mode value accepted by the login page.
- Added Terms and Privacy routes because the login page linked to routes that did not exist.

### Learning section
- Added lesson content for the DSA, Web Development and Projects lesson links. All 19 lesson links now have a matching lesson definition.
- Corrected the lesson lookup so the existing Python lesson IDs resolve.
- Added a mobile lesson-content view; previously the lesson article was hidden on small screens while the Learn tab only showed a placeholder.
- Added a local completion action and completion indicators on the Learn page.
- Removed XP/badge language from the home-page progress feature description.

### Code Arena
- Corrected the Arena list so solved status reads from arena progress rather than lesson progress.
- Moved hidden test cases into `problems.server.ts`, which is only imported by the server-side Arena execution route.
- The browser-facing problem data now has empty hidden-test arrays.
- Arena submissions now send only a problem ID; the API retrieves the tests server-side.
- Hidden test inputs, expected outputs and actual outputs are withheld from the API response.
- Aligned the Arena run request with the `stdin` field used by the Playground execution endpoint.

### Code Yaar and editor
- Fixed recursive rendering in the floating Yaar widget. The compact wrapper previously rendered a compact Yaar component which returned the wrapper again.
- Connected the header's Yaar toggle to the same Zustand state used by the floating widget.
- Made the floating chat fit narrow screens.
- Reworked chat auto-scroll so it scrolls only the chat panel when the reader is already near the bottom, rather than forcing the whole page to scroll.
- Fixed the empty assistant placeholder left behind when an AI request fails.
- Escaped raw HTML in model-generated Markdown before inserting rendered content.
- Removed the editor's focus listener that blurred Monaco every time it received focus; that could prevent normal editor interaction.
- Disposed Monaco subscriptions on unmount and initialize Code Yaar's code context when an editor mounts.

### Authentication and API handling
- Avoided re-subscribing to Supabase auth state whenever the initialization state changed.
- Restricted auth callback redirects to same-origin relative paths.
- Added request-size validation and request timeouts to the code-execution and Code Yaar API routes.
- Added `.env.example` and strengthened `.gitignore` so environment files are ignored except the example file.

## Checks performed

- Parsed every `.ts` and `.tsx` source file with the installed TypeScript parser: no syntax diagnostics.
- Checked that all 19 lesson slugs have corresponding lesson content.
- Checked static in-app links against the app routes: no missing static route targets found.
- Checked that hidden test data is absent from the client-side problem module.
- Checked that the invalid `[newLang]` dependency arrays and recursive compact Yaar call are gone.

## Not verified in this environment

A production build, ESLint run, browser interaction test and live provider test were **not** completed. The uploaded archive did not provide an installable dependency tree in the working copy, and package installation could not use the npm cache (`ENOTCACHED`). The source-level syntax checks are not a substitute for `npm run build`.

After extracting this project, run:

```bash
npm ci
npx tsc --noEmit
npm run lint
npm run build
```

Then manually test sign-in, sign-out, password reset, Google OAuth, code execution, Arena Run/Submit, mobile layouts and Vercel deployment with the real environment variables.

## Remaining issues requiring owner-side action

1. **Next.js version:** the project still declares Next.js `14.2.5`. Next.js 14 is unsupported. Upgrade to a supported Next.js release and compatible React/ESLint versions, then regenerate `package-lock.json` and run the full build. Do not deploy this old framework version as-is.
2. **Progress storage:** lesson and Arena progress currently persist in browser-local Zustand storage. They are not yet synchronized to Supabase accounts or across devices. The existing Supabase progress actions and migration are not wired into the UI flow.
3. **External services:** live Supabase, Groq and OnlineCompiler behaviour could not be verified without valid environment variables and provider accounts.
4. **Rate limiting:** code-execution and AI routes have input limits and timeouts, but no distributed rate limiter. Add provider-aware rate limiting before opening the APIs to unrestricted public traffic.
5. **Database migration:** confirm `supabase/migrations/001_create_user_tables.sql` has been applied to the target Supabase project before relying on database-backed features.
6. **Legal text:** Terms and Privacy pages are project-level drafts. Review and adapt them to the actual data retention, provider contracts and contact details before public launch.

## Environment variables

Copy `.env.example` to `.env.local` and fill in the values locally. Add the same required values to Vercel Project Settings → Environment Variables. Never commit `.env.local` or expose server-only keys with a `NEXT_PUBLIC_` prefix.

The uploaded archive contained `.env.local`; it was deliberately excluded from the repaired ZIP. If it contained real credentials, rotate those credentials.
