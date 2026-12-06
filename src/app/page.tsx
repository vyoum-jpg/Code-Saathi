'use client';

import React, { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { cn } from '@/lib/utils';
import { DEFAULT_CODE } from '@/lib/languages';
import { SUPPORTED_LANGUAGES } from '@/lib/languages';
import type { LanguageId } from '@/lib/languages';
import { EditorToolbar, CodeEditor, OutputPanel } from '@/components/Editor/CodeEditor';
import { YaarChat } from '@/components/Yaar/YaarChat';
import { useYaarStore } from '@/lib/yaar/store';

// Dynamic import for Monaco to avoid SSR issues
const MonacoEditor = dynamic(
  () => import('@monaco-editor/react').then((mod) => mod.Editor),
  { ssr: false, loading: () => <div className="h-[500px] w-full" /> }
);

export default function HomePage() {
  const [language, setLanguage] = useState<LanguageId>('python');
  const [code, setCode] = useState(DEFAULT_CODE.python);
  const [output, setOutput] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [running, setRunning] = useState(false);
  const { setCodeContext } = useYaarStore();

  const handleCodeChange = useCallback((newCode: string) => {
    setCode(newCode);
  }, []);

  const handleSelectionChange = useCallback((selection: string | null) => {
    // Selection is handled by CodeEditor's internal listener which updates Yaar store
    // This callback is available for any additional logic if needed
  }, []);

  const handleRun = useCallback(async () => {
    if (running) return;
    setRunning(true);
    setOutput('');
    setError('');

    try {
      // For now, use a simple Python execution via API
      // In production, you'd use Pyodide, WebAssembly, or a backend service
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language }),
      });

      const data = await response.json();
      if (data.output) setOutput(data.output);
      if (data.error) setError(data.error);
    } catch (err) {
      setError('Execution failed: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setRunning(false);
    }
  }, [code, language, running]);

  const handleFormat = useCallback(() => {
    // Monaco auto-formats on Shift+Alt+F; this is a placeholder for future custom formatting
  }, []);

  const handleClear = useCallback(() => {
    setCode(DEFAULT_CODE[language] || '');
    setOutput(undefined);
    setError(undefined);
    setCodeContext(null);
  }, [language, setCodeContext]);

  const handleLanguageChange = useCallback((newLang: LanguageId) => {
    setLanguage(newLang);
    setCode(DEFAULT_CODE[newLang] || '');
    setOutput(undefined);
    setError(undefined);
    setCodeContext(null);
  }, [setCodeContext]);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              Beta: Learn to code with Code Yaar in Hinglish
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-balance">
              Code Sathi — Learn with <span className="text-primary">Code Yaar</span>
            </h1>
            <p className="mx-auto max-w-2xl text-lg sm:text-xl text-muted-foreground">
              Write code in the editor, highlight any line, and ask Code Yaar to explain, debug, or review it — all in
              natural Hinglish. Like having a senior bhaiya guide you over chai ☕
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="/playground"
                className="w-full sm:w-auto rounded-xl bg-primary px-8 py-3 text-base font-semibold text-primary-foreground shadow-lg hover:bg-primary/90 transition-colors focus-visible-ring"
              >
                Open Playground →
              </a>
              <a
                href="/learn"
                className="w-full sm:w-auto rounded-xl border border-border bg-background px-8 py-3 text-base font-semibold text-foreground hover:bg-muted transition-colors focus-visible-ring"
              >
                Browse Lessons
              </a>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-orange-500/5 blur-3xl" />
        </div>
      </section>

      {/* Features Preview */}
      <section className="py-16 sm:py-24 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">How Code Yaar Helps</h2>
            <p className="mx-auto max-w-2xl text-muted-foreground">
              Five modes for every coding situation — from learning basics to debugging nasty errors
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: '💡', title: 'Explain Code', desc: 'Highlight any code and get a Hinglish explanation with analogies' },
              { icon: '🐛', title: 'Debug Errors', desc: 'Paste an error message, get the root cause and fixed code' },
              { icon: '🔍', title: 'Get Hints', desc: 'Stuck? Get progressive hints without spoiling the answer' },
              { icon: '✨', title: 'Code Review', desc: 'Learn pythonic patterns and best practices from your code' },
              { icon: '💬', title: 'Chat & Learn', desc: 'Ask anything — concepts, career advice, project ideas' },
              { icon: '📈', title: 'Track Progress', desc: 'Earn XP, unlock badges, see your learning journey' },
            ].map((feature) => (
              <div
                key={feature.title}
                className="group p-6 rounded-2xl bg-card border border-border/50 hover:border-primary/50 hover:shadow-lg transition-all duration-300"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Playground Preview */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Try It Now</h2>
            <p className="mx-auto max-w-2xl text-muted-foreground">
              The playground is ready. Select code, pick a mode, and start learning with Yaar.
            </p>
          </div>

          <div className="rounded-2xl border bg-card shadow-xl overflow-hidden">
            {/* Toolbar */}
            <EditorToolbar
              language={language}
              onLanguageChange={handleLanguageChange}
              onRun={handleRun}
              onFormat={handleFormat}
              onClear={handleClear}
              running={running}
            />

            {/* Editor + Chat Split View */}
            <div className="flex h-[600px]">
              {/* Code Editor */}
              <div className="flex-1 min-w-0 border-r">
                <CodeEditor
                  language={language}
                  initialCode={code}
                  onCodeChange={handleCodeChange}
                  onSelectionChange={handleSelectionChange}
                  height="100%"
                />
              </div>

              {/* Yaar Chat Sidebar */}
              <div className="w-96 flex-shrink-0 border-l bg-muted/20">
                <YaarChat />
              </div>
            </div>

            {/* Output Panel */}
            <OutputPanel output={output} error={error} className="border-t h-48" />
          </div>

          <div className="text-center mt-6">
            <a
              href="/playground"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80"
            >
              Open full playground →
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-24 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Ready to Code with Code Yaar?
          </h2>
          <p className="text-primary-foreground/80 mb-8">
            Join thousands of learners who code in Hinglish on Code Sathi. Free forever, no signup required.
          </p>
          <a
            href="/playground"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-8 py-3 text-base font-semibold text-primary hover:bg-primary-50 transition-colors focus-visible-ring"
          >
            Start Coding Free
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a>
        </div>
      </section>
    </div>
  );
}