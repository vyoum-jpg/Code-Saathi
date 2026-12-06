import { NextRequest, NextResponse } from 'next/server';
import { getLanguageById } from '@/lib/languages';
import { getProblemById as getServerProblemById } from '@/lib/arena/problems.server';

// OnlineCompiler.io API configuration
// Get your API key from: https://onlinecompiler.io/
const ONLINE_COMPILER_API_URL = (process.env.ONLINE_COMPILER_API_URL || 'https://api.onlinecompiler.io').replace(/\/+$/, '');
const ONLINE_COMPILER_API_KEY = process.env.ONLINE_COMPILER_API_KEY;

interface ExecuteRequest {
  code: string;
  language: string;
  input?: string;
  problemId?: string;
  mode?: 'run' | 'submit';
}

interface RunCodeRequest {
  compiler: string;
  code: string;
  stdin?: string;
  time_limit?: number;
  memory_limit?: number;
}

interface RunTestsRequest {
  compiler: string;
  code: string;
  tests: Array<{
    input: string;
    expected_output: string;
    hidden?: boolean;
    weight?: number;
  }>;
  checker?: string;
  tolerance?: number;
  scoring?: string;
  time_limit?: number;
  memory_limit?: number;
  stop_on_failure?: boolean;
  async?: boolean;
  input?: string;
}

interface RunCodeResponse {
  output: string;
  error?: string;
  status: 'success' | 'error';
  exit_code: number;
  signal?: number;
  truncated?: boolean;
  time: number;
  total: number;
  memory: number;
  files?: any[];
  files_truncated?: boolean;
  time_limit: number;
  memory_limit: number;
}

interface RunTestsResponse {
  verdict: string;
  score: number;
  passed: number;
  total: number;
  compile_error?: string | null;
  tests: Array<{
    verdict: string;
    hidden?: boolean;
    time?: number | string;
    memory?: number | string;
    exit_code?: number;
    signal?: number;
    output?: string;
    error?: string;
    truncated?: boolean;
  }>;
  summary: string;
  submission: any;
  receipt?: string;
}

interface ExecutionResult {
  output?: string;
  error?: string;
  time?: number | null;
  memory?: number | null;
  status?: string;
}

async function executeWithOnlineCompiler(
  code: string,
  language: string,
  input?: string
): Promise<ExecutionResult> {
  const langConfig = getLanguageById(language);
  if (!langConfig) {
    return { error: `Language ${language} not supported` };
  }

  const apiKey = process.env.ONLINE_COMPILER_API_KEY;
  if (!apiKey) {
    return { error: 'OnlineCompiler API key not configured. Please add ONLINE_COMPILER_API_KEY to environment variables.' };
  }

  const endpoint = `${ONLINE_COMPILER_API_URL}/api/run-code-sync/`;

  const requestBody: RunCodeRequest = {
    compiler: langConfig.compilerId,
    code,
    stdin: input || '',
    time_limit: 30,
    memory_limit: 256,
  };

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(requestBody),
      signal: AbortSignal.timeout(45000),
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        return { error: 'OnlineCompiler API authentication failed. Please check your API key.' };
      } else if (response.status === 429) {
        return { error: 'OnlineCompiler API rate limit exceeded. Please wait and retry.' };
      }
      const errorText = await response.text();
      return { error: `OnlineCompiler API error (${response.status}): ${errorText}` };
    }

    const result: RunCodeResponse = await response.json();

    if (result.status === 'error' || result.exit_code !== 0) {
      const isCompilationError = result.exit_code !== 0 && (result.output?.includes('error:') || result.error?.includes('error:'));
      return {
        output: result.output,
        error: result.error || result.output,
        status: isCompilationError ? 'Compilation Error' : 'Runtime Error',
        time: result.time,
        memory: result.memory,
      };
    }

    return {
      output: result.output,
      status: 'Accepted',
      time: result.time,
      memory: result.memory,
    };
  } catch (err) {
    console.error('OnlineCompiler execution error:', err);
    return { error: `Execution failed: ${err instanceof Error ? err.message : 'Unknown error'}` };
  }
}

async function runTestsWithOnlineCompiler(
  code: string,
  language: string,
  testCases: Array<{ input: string; expectedOutput: string; hidden?: boolean }>
): Promise<{
  results: Array<{
    input: string;
    expected: string;
    actual: string;
    passed: boolean;
    hidden: boolean;
    time?: number;
    memory?: number;
    status?: string;
  }>;
  verdict: string;
  compileError?: string;
}> {
  const langConfig = getLanguageById(language);
  if (!langConfig) {
    return { results: [], verdict: 'Error', compileError: `Language ${language} not supported` };
  }

  const apiKey = process.env.ONLINE_COMPILER_API_KEY;
  if (!apiKey) {
    return { results: [], verdict: 'Error', compileError: 'OnlineCompiler API key not configured' };
  }

  const endpoint = `${ONLINE_COMPILER_API_URL}/api/run-tests/`;

  const requestBody: RunTestsRequest = {
    compiler: langConfig.compilerId,
    code,
    tests: testCases.map((tc) => ({
      input: tc.input,
      expected_output: tc.expectedOutput,
      hidden: tc.hidden || false,
      weight: 1,
    })),
    // Float checker compares numeric tokens with tolerance and ignores harmless whitespace.
    checker: 'float',
    tolerance: 0.000001,
    scoring: 'all_or_nothing',
    time_limit: 30,
    memory_limit: 256,
    stop_on_failure: false,
  };

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(requestBody),
      signal: AbortSignal.timeout(90000),
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        return { results: [], verdict: 'Error', compileError: 'OnlineCompiler API authentication failed. Please check your API key.' };
      } else if (response.status === 429) {
        return { results: [], verdict: 'Error', compileError: 'OnlineCompiler API rate limit exceeded. Please wait and retry.' };
      }
      const errorText = await response.text();
      return { results: [], verdict: 'Error', compileError: `OnlineCompiler API error (${response.status}): ${errorText}` };
    }

    const result: RunTestsResponse = await response.json();
    const rawTests = Array.isArray(result.tests) ? result.tests : [];

    const toFiniteNumber = (value: number | string | undefined): number | undefined => {
      if (typeof value === 'number') return Number.isFinite(value) ? value : undefined;
      if (typeof value !== 'string') return undefined;
      const parsed = Number.parseFloat(value);
      return Number.isFinite(parsed) ? parsed : undefined;
    };

    // Always return exactly three rows, including explicit not-run rows when the
    // upstream judge is incomplete. A missing/skipped test can never be Accepted.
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
        hidden: false,
        time: toFiniteNumber(test?.time),
        memory: toFiniteNumber(test?.memory),
        status,
      };
    });

    const hasCompleteResponse = rawTests.length === testCases.length && result.total === testCases.length;
    const overallVerdict = typeof result.verdict === 'string' ? result.verdict.toLowerCase() : 'unknown';
    const allPassed = hasCompleteResponse &&
      Number(result.passed) === testCases.length &&
      overallVerdict === 'accepted' &&
      results.length === 3 &&
      results.every((test) => test.passed && test.status === 'accepted');
    const hasCompileError = Boolean(result.compile_error) || results.some((test) => test.status === 'compilation_error');
    const hasExecutionError = !hasCompleteResponse || results.some((test) => [
      'runtime_error', 'time_limit_exceeded', 'memory_limit_exceeded',
      'output_limit_exceeded', 'internal_error', 'skipped', 'unknown', 'not_run',
    ].includes(test.status));

    return {
      results,
      verdict: allPassed
        ? 'Accepted'
        : hasCompileError
          ? 'Compilation Error'
          : hasExecutionError || overallVerdict === 'incomplete'
            ? 'Execution Error'
            : 'Wrong Answer',
      compileError: result.compile_error || (hasCompleteResponse ? undefined : `The judge completed ${rawTests.length} of ${testCases.length} tests. Please retry.`),
    };

  } catch (err) {
    console.error('OnlineCompiler test execution error:', err);
    return { results: [], verdict: 'Error', compileError: `Test execution failed: ${err instanceof Error ? err.message : 'Unknown error'}` };
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const code = typeof body?.code === 'string' ? body.code : '';
    const language = typeof body?.language === 'string' ? body.language : '';
    const input = typeof body?.input === 'string' ? body.input : '';
    const problemId = typeof body?.problemId === 'string' ? body.problemId : '';
    const mode = body?.mode === 'submit' ? 'submit' : 'run';

    if (!code.trim() || !language) {
      return NextResponse.json(
        { error: 'Code and language are required' },
        { status: 400 }
      );
    }

    if (code.length > 50000 || input.length > 10000) {
      return NextResponse.json({ error: 'Code or input exceeds the allowed size.' }, { status: 413 });
    }

    // Validate compiler ID exists
    const langConfig = getLanguageById(language);
    if (!langConfig) {
      return NextResponse.json(
        { error: `Language ${language} not supported` },
        { status: 400 }
      );
    }

    // Submit mode loads test cases on the server. Hidden cases are never sent
    // to the browser or accepted from a client-supplied request body.
    if (mode === 'submit') {
      if (!problemId) {
        return NextResponse.json({ error: 'Problem ID is required for submissions.' }, { status: 400 });
      }

      const problem = getServerProblemById(problemId);
      if (!problem) {
        return NextResponse.json({ error: 'Problem not found.' }, { status: 404 });
      }

      // Arena has exactly three configured, visible test cases for every problem.
      const testCases = problem.testCases.map((test) => ({ ...test, hidden: false }));

      if (testCases.length !== 3 || problem.hiddenTestCases.length !== 0) {
        return NextResponse.json({ error: 'This problem must have exactly three configured test cases.' }, { status: 500 });
      }

      const { results, verdict, compileError } = await runTestsWithOnlineCompiler(
        code,
        language,
        testCases
      );

      if (compileError) {
        return NextResponse.json({
          results,
          verdict,
          compileError,
          total: testCases.length,
          passed: results.filter((result) => result.passed).length,
        });
      }

      return NextResponse.json({
        results,
        verdict,
        total: testCases.length,
        passed: results.filter((result) => result.passed).length,
      });
    }

    // Single execution (for Run) - use sample input
    const result = await executeWithOnlineCompiler(code, language, input);

    return NextResponse.json({
      output: result.output,
      error: result.error,
      time: result.time,
      memory: result.memory,
      status: result.status,
    });
  } catch (error) {
    console.error('Arena execution error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}