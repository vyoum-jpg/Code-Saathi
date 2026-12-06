import Link from 'next/link';

export const metadata = {
  title: 'Terms | Code Sathi',
  description: 'Terms for using Code Sathi learning, AI assistance and code execution features.',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background">
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Link href="/" className="text-sm text-primary hover:underline">← Back to Code Sathi</Link>
        <h1 className="mt-6 text-4xl font-bold">Terms of use</h1>
        <p className="mt-3 text-sm text-muted-foreground">Last updated: December 6, 2026</p>
        <p className="mt-8 text-muted-foreground">
          These project terms describe the expected use of Code Sathi. They should be reviewed and adapted by the
          project owner before the application is made publicly available.
        </p>

        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Educational use</h2>
          <p className="text-muted-foreground">
            Code Sathi is an educational tool. AI explanations, generated code and automated execution results can
            be incomplete or incorrect. Review outputs and test code before relying on them.
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Accounts</h2>
          <p className="text-muted-foreground">
            Keep your sign-in credentials secure and use only accounts you are authorized to access. You are
            responsible for activity performed through your account.
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Code execution and acceptable use</h2>
          <p className="text-muted-foreground">
            Submitted programs are processed by a third-party execution service. Do not submit malicious code,
            secrets, unlawful content or code intended to harm systems or other people. Execution may be limited,
            unavailable or subject to provider quotas.
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Third-party services</h2>
          <p className="text-muted-foreground">
            Authentication, AI responses and code execution depend on third-party services. Their availability and
            terms are separate from Code Sathi.
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Changes</h2>
          <p className="text-muted-foreground">
            Features and these terms may change as the project develops. The project owner should provide a contact
            method and final terms before production release.
          </p>
        </section>
      </article>
    </div>
  );
}
