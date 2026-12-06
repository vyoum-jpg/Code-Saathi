import { NextRequest, NextResponse } from 'next/server';
import { getLanguageById } from '@/lib/languages';
import { learnPracticeTestCases } from '@/lib/learn/practice-tests.server';

const ONLINE_COMPILER_API_URL = process.env.ONLINE_COMPILER_API_URL || 'https://api.onlinecompiler.io';

interface OnlineCompilerTestResult {
  verdict?: string;
  output?: string;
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
    if (result.compile_error || result.verdict?.toLowerCase() === 'compilation_error') {
      return NextResponse.json({
        verdict: 'Compilation Error',
        compileError: result.compile_error || 'Your code could not be compiled.',
        results: [],
        total: testCases.length,
        passed: 0,
      });
    }

    if (!Array.isArray(result.tests) || result.tests.length !== testCases.length || result.total !== testCases.length) {
      return NextResponse.json({
        verdict: 'Execution Error',
        error: `The judge returned an incomplete result (${Array.isArray(result.tests) ? result.tests.length : 0}/${testCases.length} tests). Retry the check.`,
        results: [],
        total: testCases.length,
        passed: 0,
      }, { status: 502 });
    }

    const results = result.tests.map((test, index) => ({
      input: testCases[index].input,
      expected: testCases[index].expectedOutput,
      actual: typeof test.output === 'string' ? test.output : '',
      passed: typeof test.verdict === 'string' && test.verdict.toLowerCase() === 'accepted',
      status: typeof test.verdict === 'string' ? test.verdict.toLowerCase() : 'unknown',
    }));

    const allPassed = result.verdict?.toLowerCase() === 'accepted' &&
      result.total === testCases.length &&
      Number(result.passed) === testCases.length &&
      results.length === testCases.length &&
      results.every((test) => test.passed && test.status === 'accepted');
    const hasCompileError = results.some((test) => test.status === 'compilation_error');
    const hasExecutionError = results.some((test) => [
      'runtime_error', 'time_limit_exceeded', 'memory_limit_exceeded',
      'output_limit_exceeded', 'internal_error', 'skipped', 'unknown',
    ].includes(test.status));

    const verdict = allPassed
      ? 'Accepted'
      : hasCompileError
        ? 'Compilation Error'
        : hasExecutionError || result.verdict?.toLowerCase() === 'incomplete'
          ? 'Execution Error'
          : 'Wrong Answer';

    // Deliberately no Supabase or Zustand progress writes in this endpoint.
    return NextResponse.json({
      verdict,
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
