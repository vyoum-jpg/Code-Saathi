import Link from 'next/link';

export const metadata = {
  title: 'Privacy | Code Sathi',
  description: 'How Code Sathi handles account information and content submitted through the learning tools.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Link href="/" className="text-sm text-primary hover:underline">← Back to Code Sathi</Link>
        <h1 className="mt-6 text-4xl font-bold">Privacy information</h1>
        <p className="mt-3 text-sm text-muted-foreground">Last updated: December 6, 2026</p>
        <p className="mt-8 text-muted-foreground">
          This page explains the information the current Code Sathi application may process when you use its features.
          It is a project privacy notice and should be reviewed by the project owner before public launch.
        </p>

        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Account information</h2>
          <p className="text-muted-foreground">
            If you sign in, authentication is handled by Supabase. The application can receive account identifiers
            and basic profile information needed to maintain your session.
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Learning progress and preferences</h2>
          <p className="text-muted-foreground">
            The current client stores selected learning progress, chat preferences and interface settings in browser
            storage on the device you use. Clearing browser storage can remove this locally stored information.
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Code and AI requests</h2>
          <p className="text-muted-foreground">
            Messages sent to Code Yaar are forwarded to the configured AI provider to generate a response. Code
            submitted through the editor is sent to the configured code-execution provider. Do not submit passwords,
            private keys, personal records or other sensitive information in prompts or code.
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Third-party services</h2>
          <p className="text-muted-foreground">
            Supabase, the configured AI provider and the code-execution provider process information under their own
            terms and privacy policies. Their retention and processing practices are not controlled by this project.
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Questions and updates</h2>
          <p className="text-muted-foreground">
            This notice may need to change as features and providers change. Before production launch, add a project
            contact address and confirm the actual data flows, retention periods and deletion process.
          </p>
        </section>
      </article>
    </div>
  );
}
