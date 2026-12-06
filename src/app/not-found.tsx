import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">404 · Page not found</p>
        <h1 className="mt-4 text-3xl font-bold text-foreground">This page does not exist</h1>
        <p className="mt-3 text-muted-foreground">
          The link may be outdated, or the page may have moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground hover:bg-primary/90">
            Go home
          </Link>
          <Link href="/learn" className="rounded-lg border border-border px-5 py-2.5 font-medium text-foreground hover:bg-muted">
            Browse lessons
          </Link>
        </div>
      </div>
    </main>
  );
}
