'use client';

import React, { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { DEFAULT_CODE, type LanguageId } from '@/lib/languages';
import { EditorToolbar, CodeEditor, OutputPanel } from '@/components/Editor/CodeEditor';
import { YaarChat } from '@/components/Yaar/YaarChat';
import { useYaarStore } from '@/lib/yaar/store';

export default function PlaygroundPage() {
  const [language, setLanguage] = useState<LanguageId>('python');
  const [code, setCode] = useState(DEFAULT_CODE.python);
  const [output, setOutput] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [running, setRunning] = useState(false);
  const { setCodeContext } = useYaarStore();

  useEffect(() => {
    setCodeContext((prev) => ({
      ...(prev ?? { code: '', language }),
      pageType: 'playground',
      pageTitle: 'Code Playground',
      pageDescription: 'A general-purpose coding workspace where the user can write and run code.',
      route: '/playground',
      language,
      code,
    }));
    return () => setCodeContext(null);
  }, [setCodeContext, language]);

  const handleCodeChange = useCallback((newCode: string) => {
    setCode(newCode);
  }, []);

  const handleSelectionChange = useCallback((selection: string | null) => {
    // Selection is handled by CodeEditor's internal listener which updates Yaar store
  }, []);

  const handleRun = useCallback(async () => {
    if (running) return;
    setRunning(true);
    setOutput('');
    setError('');

    try {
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
    // Monaco auto-formats on Shift+Alt+F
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
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="bg-muted/30 border-b py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Code <span className="text-primary">Playground</span>
              </h1>
              <p className="mt-2 text-muted-foreground">
                Write, run, and learn with Code Yaar by your side
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/learn"
                className="px-4 py-2 rounded-lg border text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                Browse Lessons
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Playground */}
      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
            <div className="flex flex-col md:flex-row h-auto md:h-[calc(100vh-320px)] min-h-[900px] md:min-h-[500px]">
              {/* Code Editor */}
              <div className="flex-1 min-w-0 min-h-[420px] md:min-h-0 border-b md:border-b-0 md:border-r">
                <CodeEditor
                  language={language}
                  initialCode={code}
                  onCodeChange={handleCodeChange}
                  onSelectionChange={handleSelectionChange}
                  height="100%"
                />
              </div>

              {/* Code Yaar Chat Sidebar */}
              <div className="w-full h-[420px] md:h-auto md:w-96 flex-shrink-0 border-t md:border-t-0 md:border-l bg-muted/20">
                <YaarChat />
              </div>
            </div>

            {/* Output Panel */}
            <OutputPanel output={output} error={error} className="border-t h-48" />
          </div>
        </div>
      </section>
    </div>
  );
}