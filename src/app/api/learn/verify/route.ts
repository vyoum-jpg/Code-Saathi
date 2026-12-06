import { NextRequest, NextResponse } from 'next/server';
import { getLanguageById } from '@/lib/languages';
import { learnPracticeTestCases } from '@/lib/learn/practice-tests.server';

const ONLINE_COMPILER_API_URL = (process.env.ONLINE_COMPILER_API_URL || 'https://api.onlinecompiler.io').replace(/\/+$/, '');

interface OnlineCompilerTestResult {
  verdict?: string;
  output?: string;
  error?: string;
}

interface OnlineCompilerResponse {
  verdict?: string;
  passed?: number;
  total?: number;
  compile_error?: string | null;
  tests?: OnlineCompilerTestResult[];
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const code = typeof body?.code === 'string' ? body.code : '';
    const language = typeof body?.language === 'string' ? body.language : '';
    const exerciseId = typeof body?.exerciseId === 'string' ? body.exerciseId : '';

    if (!code.trim() || !language || !exerciseId) {
      return NextResponse.json({ error: 'Code, language and exercise ID are required.' }, { status: 400 });
    }
    if (code.length > 50000) {
      return NextResponse.json({ error: 'Code exceeds the 50 KB limit.' }, { status: 413 });
    }

    const testCases = learnPracticeTestCases[exerciseId];
    if (!testCases || testCases.length !== 3) {
      return NextResponse.json({ error: 'This Learn exercise does not have a configured verifier.' }, { status: 404 });
    }

    const languageConfig = getLanguageById(language);
    if (!languageConfig) {
      return NextResponse.json({ error: `Language ${language} is not supported.` }, { status: 400 });
    }

    const apiKey = process.env.ONLINE_COMPILER_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'OnlineCompiler is not configured. Ask the site administrator to set ONLINE_COMPILER_API_KEY.' }, { status: 503 });
    }

    const upstream = await fetch(`${ONLINE_COMPILER_API_URL}/api/run-tests/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        compiler: languageConfig.compilerId,
        code,
        tests: testCases.map((test) => ({
          input: test.input,
          expected_output: test.expectedOutput,
          hidden: false,
          weight: 1,
        })),
        checker: 'float',
        tolerance: 0.000001,
        scoring: 'all_or_nothing',
        time_limit: 10,
        memory_limit: 256,
        stop_on_failure: false,
      }),
      signal: AbortSignal.timeout(90000),
    });

    if (!upstream.ok) {
      const details = await upstream.text();
      const status = upstream.status === 429 ? 429 : 502;
      const message = upstream.status === 429
        ? 'The code judge is rate-limited. Wait a moment and retry.'
        : `The code judge returned an error (${upstream.status}).`;
      return NextResponse.json({ error: message, details: details.slice(0, 500) }, { status });
    }

    const result = await upstream.json() as OnlineCompilerResponse;
    const rawTests = Array.isArray(result.tests) ? result.tests : [];

    // Always produce one visible result row per configured test, even when the
    // upstream judge reports a compile error, skips a test, or returns incomplete.
    const results = testCases.map((testCase, index) => {
      const test = rawTests[index];
      const status = typeof test?.verdict === 'string'
        ? test.verdict.toLowerCase()
        : result.compile_error || result.verdict?.toLowerCase() === 'compilation_error'
          ? 'compilation_error'
          : 'not_run';
      return {
        input: testCase.input,
        expected: testCase.expectedOutput,
        actual: test?.output || test?.error || (status === 'compilation_error' ? result.compile_error || '' : ''),
        passed: status === 'accepted',
        status,
        description: testCase.description,
      };
    });

    const complete = rawTests.length === testCases.length && result.total === testCases.length;
    const overallVerdict = result.verdict?.toLowerCase() || 'unknown';
    const allPassed = complete &&
      overallVerdict === 'accepted' &&
      Number(result.passed) === testCases.length &&
      results.length === 3 &&
      results.every((test) => test.passed && test.status === 'accepted');
    const hasCompileError = Boolean(result.compile_error) || results.some((test) => test.status === 'compilation_error');
    const hasExecutionError = !complete || results.some((test) => [
      'runtime_error', 'time_limit_exceeded', 'memory_limit_exceeded',
      'output_limit_exceeded', 'internal_error', 'skipped', 'unknown', 'not_run',
    ].includes(test.status));

    const verdict = allPassed
      ? 'Accepted'
      : hasCompileError
        ? 'Compilation Error'
        : hasExecutionError || overallVerdict === 'incomplete'
          ? 'Execution Error'
          : 'Wrong Answer';

    // Deliberately no Supabase or Zustand progress writes in this endpoint.
    return NextResponse.json({
      verdict,
      compileError: hasCompileError ? result.compile_error || 'Your code could not be compiled.' : undefined,
      error: complete ? undefined : `The judge completed ${rawTests.length} of ${testCases.length} tests. Please retry.`,
      results,
      total: testCases.length,
      passed: results.filter((test) => test.passed).length,
    });
  } catch (error) {
    console.error('Learn practice verification error:', error);
    return NextResponse.json({
      verdict: 'Execution Error',
      error: error instanceof Error && error.name === 'TimeoutError'
        ? 'The code judge timed out. Please retry.'
        : 'Could not verify this exercise. Please retry.',
      results: [],
      total: 3,
      passed: 0,
    }, { status: 500 });
  }
}
