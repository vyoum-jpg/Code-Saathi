'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { getProblemById, type Problem, type LanguageId as ArenaLanguageId } from '@/lib/arena/problems';
type LanguageId = ArenaLanguageId;
import { CodeEditor, EditorToolbar, OutputPanel } from '@/components/Editor/CodeEditor';
import { YaarChat } from '@/components/Yaar/YaarChat';
import { useYaarStore } from '@/lib/yaar/store';
import { useAuth } from '@/lib/auth/AuthContext';
import { saveArenaSubmission } from '@/lib/supabase/actions';

interface ProblemWorkspaceProps {
  problem: Problem;
}

function ProblemWorkspace({ problem }: ProblemWorkspaceProps) {
  const { setCodeContext, setMode, addMessage, recordArenaAttempt } = useYaarStore();
  const { user } = useAuth();

  const [language, setLanguage] = useState<LanguageId>('python');
  const [code, setCode] = useState('');
  const [output, setOutput] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'description' | 'test-results' | 'chat'>('description');
  const [testResults, setTestResults] = useState<Array<{
    input: string;
    expected: string;
    actual: string;
    passed: boolean;
    hidden: boolean;
    status?: string;
  }> | null>(null);
  const [lastRunTime, setLastRunTime] = useState<number | null>(null);
  const [lastMemory, setLastMemory] = useState<number | null>(null);
  const [customInput, setCustomInput] = useState<string>(problem.sampleInput || '');
  const [useCustomInput, setUseCustomInput] = useState(false);

  // Load starter code template for reference (but start with blank editor)
  const starterCodeTemplate = problem.starterCode[language] || '';

  // Reset code when language changes - clear editor but keep template available
  useEffect(() => {
    setCode('');
    setOutput(undefined);
    setError(undefined);
    setTestResults(null);
    setLastRunTime(null);
    setLastMemory(null);
  }, [language]);

  const handleCodeChange = useCallback((newCode: string) => {
    setCode(newCode);
  }, []);

  const handleRun = useCallback(async () => {
    if (running) return;
    setRunning(true);
    setOutput('');
    setError('');

    const inputToUse = useCustomInput ? customInput : problem.sampleInput;

    try {
      // Run with sample input or custom input
      const response = await fetch('/api/arena/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language, input: inputToUse, mode: 'run' }),
      });

      const data = await response.json();
      if (data.output) setOutput(data.output);
      if (data.error) setError(data.error);
      if (data.time) setLastRunTime(data.time);
      if (data.memory) setLastMemory(data.memory);
    } catch (err) {
      setError('Execution failed: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setRunning(false);
    }
  }, [code, language, running, customInput, useCustomInput, problem.sampleInput]);

  const handleSubmit = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    setOutput('');
    setError('');
    setTestResults(null);
    setActiveTab('test-results');

    try {
      // The server loads the trusted visible and hidden tests by problem ID.
      const response = await fetch('/api/arena/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language, problemId: problem.id, mode: 'submit' }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.compileError || 'Submission failed.');
      }

      if (data.compileError) {
        if (Array.isArray(data.results) && data.results.length === 3 && data.total === 3) {
          setTestResults(data.results);
        }
        setError(`${data.verdict || 'Execution Error'}: ${data.compileError}`);
        return;
      }

      // Exactly three completed verdicts are required; partial or empty responses
      // are displayed as errors and can never update Arena progress.
      if (!Array.isArray(data.results) || data.results.length !== 3 || data.total !== 3) {
        setError('The judge did not return all 3 test results. No progress was recorded. Please retry.');
        return;
      }

      const results = data.results;
      const allPassed = data.verdict === 'Accepted' && results.every((result: any) => result.passed === true);
      setTestResults(results);
      setActiveTab('test-results');

      const failedCount = results.filter((result: any) => result.passed !== true).length;
      const verdict = allPassed ? 'Accepted' : (data.verdict || 'Wrong Answer');
      const outputText = results.find((result: any) => !result.hidden)?.actual || '';
      const errorText = failedCount > 0 ? `${failedCount} test case(s) failed.` : '';

      // Persist progress under the authenticated Supabase user. Guest attempts
      // remain in memory only and are not shared between signed-in accounts.
      if (user) {
        const saved = await saveArenaSubmission(
          problem.id,
          language,
          code,
          allPassed,
          outputText,
          errorText,
          verdict.toLowerCase().replace(/ /g, '_'),
          lastRunTime || 0,
          lastMemory || 0,
          results
        );

        if (saved.error) {
          setError(`Tests were judged, but your progress could not be saved: ${saved.error}`);
          return;
        }
      }

      recordArenaAttempt(problem.id, language, allPassed, outputText, errorText, code);

      if (allPassed) {
        setOutput('✅ All test cases passed! Accepted.');
        setError('');
      } else {
        setError(`${verdict}: ${errorText || 'One or more test cases did not pass.'}`);
      }
    } catch (err) {
      setActiveTab('test-results');
      setError('Submission failed: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setSubmitting(false);
    }
  }, [code, language, problem, submitting, recordArenaAttempt, user, lastRunTime, lastMemory]);

  const handleFormat = useCallback(() => {
    // Monaco auto-formats on Shift+Alt+F
  }, []);

  const handleClear = useCallback(() => {
    const starterCode = problem.starterCode[language] || '';
    setCode(starterCode);
    setOutput(undefined);
    setError(undefined);
    setTestResults(null);
    setLastRunTime(null);
    setLastMemory(null);
    setCodeContext(null);
  }, [language, problem.starterCode, setCodeContext]);

  const handleLanguageChange = useCallback((newLang: LanguageId) => {
    setLanguage(newLang);
  }, []);

  // Sample I/O display
  const sampleInput = problem.sampleInput;
  const sampleOutput = problem.sampleOutput;

  return (
    <div className="min-h-screen bg-background">
      {/* Header with problem title */}
      <header className="border-b bg-background/95 backdrop-blur-sm sticky top-0 z-30">
        <div className="mx-auto max-w-full px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Link
                href="/arena"
                className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                aria-label="Back to Arena"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Problem</p>
                <h1 className="font-bold text-lg truncate max-w-md">{problem.title}</h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className={cn(
                'px-2 py-0.5 rounded text-xs font-medium border',
                problem.difficulty === 'easy' && 'bg-green-500/20 text-green-400 border-green-500/30',
                problem.difficulty === 'medium' && 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
                problem.difficulty === 'hard' && 'bg-red-500/20 text-red-400 border-red-500/30',
              )}>
                {problem.difficulty.charAt(0).toUpperCase() + problem.difficulty.slice(1)}
              </span>
              <span className="px-2 py-0.5 rounded text-xs text-muted-foreground bg-muted border">
                {problem.topic}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Split View */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Panel - Problem Description */}
        <aside className="w-full lg:w-1/2 border-r bg-background overflow-y-auto hidden lg:block">
          <div className="p-6 space-y-6 max-h-[calc(100vh-3.5rem)]">
            {/* Description */}
            <section>
              <h2 className="text-lg font-semibold mb-3">Description</h2>
              <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground">
                {problem.description.split('\n').map((para, i) => (
                  <p key={i} className="mb-4 whitespace-pre-wrap">{para}</p>
                ))}
              </div>
            </section>

            {/* Input/Output Format */}
            <section className="grid gap-4 md:grid-cols-2">
              <div className="bg-muted/50 rounded-lg p-4">
                <h3 className="font-medium mb-2 text-sm">Input Format</h3>
                <p className="text-sm text-muted-foreground font-mono whitespace-pre-wrap">{problem.inputFormat}</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-4">
                <h3 className="font-medium mb-2 text-sm">Output Format</h3>
                <p className="text-sm text-muted-foreground font-mono whitespace-pre-wrap">{problem.outputFormat}</p>
              </div>
            </section>

            {/* Constraints */}
            <section>
              <h2 className="text-lg font-semibold mb-3">Constraints</h2>
              <p className="text-sm text-muted-foreground font-mono whitespace-pre-wrap">{problem.constraints}</p>
            </section>

            {/* Sample I/O */}
            <section className="grid gap-4 md:grid-cols-2">
              <div className="bg-muted/50 rounded-lg p-4">
                <h3 className="font-medium mb-2 text-sm flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  Sample Input
                </h3>
                <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap bg-background/50 rounded p-3">{sampleInput}</pre>
              </div>
              <div className="bg-muted/50 rounded-lg p-4">
                <h3 className="font-medium mb-2 text-sm flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  Sample Output
                </h3>
                <pre className="text-sm text-blue-400 font-mono whitespace-pre-wrap bg-background/50 rounded p-3">{sampleOutput}</pre>
              </div>
            </section>

            {/* Explanation */}
            <section>
              <h2 className="text-lg font-semibold mb-3">Explanation</h2>
              <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground bg-primary/5 rounded-lg p-4">
                {problem.explanation}
              </div>
            </section>

            {/* Code Yaar Assistance */}
            <section>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <span className="text-lg">🤝</span>
                Code Yaar Assistance
              </h2>
              <div className="bg-muted/50 rounded-xl p-4">
                <p className="text-sm text-muted-foreground mb-4">
                  Ask Code Yaar for help with this problem. Select a mode:
                </p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                  {[
                    { id: 'hint', label: '💡 Hint', desc: 'Progressive hints' },
                    { id: 'explain', label: '💡 Explain', desc: 'Problem concepts' },
                    { id: 'debug', label: '🐛 Debug', desc: 'Fix your code' },
                    { id: 'complexity', label: '⚡ Complexity', desc: 'Time & space' },
                    { id: 'review', label: '✨ Review', desc: 'Improve solution' },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      onClick={() => {
                        setMode(mode.id as any);
                        setActiveTab('chat');
                        // Send context message
                        addMessage({
                          role: 'user',
                          content: `[Switched to ${mode.label} mode]`,
                          mode: mode.id as any,
                          codeContext: {
                            code,
                            language,
                            selectedText: undefined,
                            fileName: `${problem.id}.${language}`,
                            errorMessage: error,
                          },
                        });
                      }}
                      className="text-left p-3 rounded-lg bg-background border hover:border-primary/50 transition-colors"
                    >
                      <div className="font-medium text-sm">{mode.label}</div>
                      <div className="text-xs text-muted-foreground">{mode.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </aside>

        {/* Right Panel - Editor + Chat */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Editor Toolbar */}
          <EditorToolbar
            language={language}
            onLanguageChange={handleLanguageChange}
            onRun={handleRun}
            onSubmit={handleSubmit}
            submitLabel="Submit · 3 Tests"
            onFormat={handleFormat}
            onClear={handleClear}
            onLoadTemplate={() => setCode(starterCodeTemplate)}
            running={running}
            submitting={submitting}
            customInput={customInput}
            onCustomInputChange={setCustomInput}
            onToggleCustomInput={() => setUseCustomInput(!useCustomInput)}
            useCustomInput={useCustomInput}
          />

          {/* Editor + Output Split */}
          <div className="flex-1 flex flex-col min-h-0">
            {/* Tabs */}
            <div className="flex border-b bg-muted/30">
              <button
                onClick={() => setActiveTab('description')}
                className={cn(
                  'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
                  activeTab === 'description'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                )}
              >
                Problem
              </button>
              <button
                onClick={() => setActiveTab('test-results')}
                className={cn(
                  'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
                  activeTab === 'test-results'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                )}
              >
                Test Results
              </button>
              <button
                onClick={() => setActiveTab('chat')}
                className={cn(
                  'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
                  activeTab === 'chat'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                )}
              >
                Code Yaar
              </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 flex min-h-0">
              {activeTab === 'description' && (
                <div className="flex-1 flex flex-col min-w-0">
                  {/* Code Editor */}
                  <div className="flex-1 min-w-0 border-b">
                    <CodeEditor
                      language={language}
                      initialCode={code}
                      onCodeChange={handleCodeChange}
                      height="100%"
                    />
                  </div>

                  {/* Output Panel */}
                  <OutputPanel output={output} error={error} className="border-t h-48 flex-shrink-0" />
                </div>
              )}

              {activeTab === 'test-results' && (
                <div className="flex-1 overflow-y-auto p-4">
                  {testResults === null ? (
                    <div className="text-center py-12 text-muted-foreground">
                      {error && <div className="mx-auto mb-4 max-w-xl rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</div>}
                      <svg className="w-12 h-12 mx-auto mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <p className="text-lg">No test results yet</p>
                      <p className="text-sm mt-1">Submit your solution to run exactly 3 test cases.</p>
                      <button type="button" onClick={handleSubmit} disabled={submitting || running} className="mt-4 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50">
                        {submitting ? 'Checking 3 tests…' : 'Run 3 test cases'}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {error && <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</div>}
                      {testResults.map((result, index) => (
                        <div
                          key={index}
                          className={cn(
                            'p-4 rounded-lg border font-mono text-sm',
                            result.passed
                              ? 'bg-green-500/10 border-green-500/30'
                              : 'bg-red-500/10 border-red-500/30'
                          )}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className={cn(
                              'px-2 py-0.5 rounded text-xs font-medium',
                              result.passed
                                ? 'bg-green-500/20 text-green-400'
                                : 'bg-red-500/20 text-red-400'
                            )}>
                              {result.passed ? '✅ Passed' : `❌ ${result.status || 'Failed'}`}
                            </span>
                            {result.hidden && (
                              <span className="px-2 py-0.5 rounded text-xs font-medium bg-purple-500/20 text-purple-400">
                                Hidden
                              </span>
                            )}
                          </div>
                          {result.hidden ? (
                            <p className="text-xs text-muted-foreground">
                              Hidden test details are withheld. The verdict above shows whether your solution passed.
                            </p>
                          ) : (
                            <div className="grid gap-2 text-xs">
                              <div>
                                <span className="text-muted-foreground">Input:</span>
                                <pre className="whitespace-pre-wrap break-words mt-1">{result.input}</pre>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Expected:</span>
                                <pre className="whitespace-pre-wrap break-words mt-1 text-green-400">{result.expected}</pre>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Actual:</span>
                                <pre className="whitespace-pre-wrap break-words mt-1">{result.actual}</pre>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}

                      {/* Summary */}
                      <div className="mt-4 p-4 rounded-lg bg-muted/50">
                        {(() => {
                          const passedCount = testResults.filter(r => r.passed).length;
                          const totalCount = testResults.length;
                          return (
                            <>
                              <div className="flex items-center justify-between">
                                <span className="font-medium">Test Cases: {passedCount}/{totalCount} passed</span>
                                <span className={cn(
                                  'px-3 py-1 rounded text-sm font-medium',
                                  totalCount === 3 && passedCount === 3
                                    ? 'bg-green-500/20 text-green-400'
                                    : 'bg-red-500/20 text-red-400'
                                )}>
                                  {totalCount === 3 && passedCount === 3 ? 'Accepted' : 'Failed'}
                                </span>
                              </div>
                              {lastRunTime && (
                                <div className="mt-2 text-xs text-muted-foreground">
                                  Time: {lastRunTime}ms | Memory: {lastMemory}KB
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'chat' && (
                <div className="flex-1 min-w-0 border-l bg-muted/20">
                  <YaarChat />
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function ArenaProblemPage() {
  const params = useParams();
  const problemId = params.id as string;
  const problem = getProblemById(problemId);

  if (!problem) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">Problem Not Found</h1>
          <p className="text-muted-foreground mb-4">The problem "{problemId}" does not exist.</p>
          <Link href="/arena" className="text-primary hover:underline">Back to Arena</Link>
        </div>
      </div>
    );
  }

  return <ProblemWorkspace problem={problem} />;
}