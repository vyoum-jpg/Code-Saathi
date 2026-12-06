import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/Layout/Header';
import { Footer } from '@/components/Layout/Footer';
import { YaarFloatingWidget } from '@/components/Yaar/YaarChat';
import { Providers } from './providers';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'Code Sathi — Learn to Code with Code Yaar in Hinglish',
  description: 'Learn programming with Code Yaar, your friendly AI tutor on Code Sathi who explains code in natural Hinglish. Python, DSA, Web Dev — all with desi analogies!',
  keywords: ['coding', 'programming', 'learn to code', 'AI tutor', 'Hinglish', 'Python', 'DSA', 'web development', 'Code Sathi', 'Code Yaar'],
  authors: [{ name: 'Code Sathi Team' }],
  creator: 'Code Sathi',
  publisher: 'Code Sathi',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://codesathi-alpha.vercel.app',
    title: 'Code Sathi — Learn to Code with Code Yaar',
    description: 'Learn programming with Code Yaar, your friendly AI tutor who explains code in natural Hinglish.',
    siteName: 'Code Sathi',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Code Sathi — Learn to Code with Code Yaar',
    description: 'Learn programming with Code Yaar, your friendly AI tutor who explains code in natural Hinglish.',
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#1a1a2e' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-IN" suppressHydrationWarning className="dark">
      <head>
        <link rel="preconnect" href="https://api.groq.com" />
        <link rel="dns-prefetch" href="https://api.groq.com" />
        {/* Disable browser scroll restoration */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('scrollRestoration' in history) {
                history.scrollRestoration = 'manual';
              }
            `,
          }}
        />
      </head>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}
      >
        <Providers>
          <div className="relative flex min-h-screen flex-col">
            <Header />
            <main className="flex-1 pt-16">{children}</main>
            <Footer />
          </div>
          <YaarFloatingWidget />
        </Providers>
      </body>
    </html>
  );
}`;`