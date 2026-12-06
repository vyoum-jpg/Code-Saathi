import { NextRequest, NextResponse } from 'next/server';
import { getLanguageById } from '@/lib/languages';

// OnlineCompiler.io API configuration
// Get your API key from: https://onlinecompiler.io/
const ONLINE_COMPILER_API_URL = process.env.ONLINE_COMPILER_API_URL || 'https://api.onlinecompiler.io';
const ONLINE_COMPILER_API_KEY = process.env.ONLINE_COMPILER_API_KEY;

interface ExecuteRequest {
  code: string;
  language: string;
  input?: string;
}

interface RunCodeRequest {
  compiler: string;
  code: string;
  stdin?: string;
  time_limit?: number;
  memory_limit?: number;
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

async function executeWithOnlineCompiler(
  code: string,
  language: string,
  input?: string
): Promise<{ output?: string; error?: string; time?: number; memory?: number; status?: string }> {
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
      return {
        output: result.output,
        error: result.error || 'Program exited with non-zero code',
        status: result.exit_code !== 0 ? 'Runtime Error' : 'Compilation Error',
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const code = typeof body?.code === 'string' ? body.code : '';
    const language = typeof body?.language === 'string' ? body.language : '';
    const input = typeof body?.input === 'string' ? body.input : '';

    if (!code.trim() || !language) {
      return NextResponse.json(
        { error: 'Code and language are required' },
        { status: 400 }
      );
    }

    if (code.length > 50000 || input.length > 10000) {
      return NextResponse.json({ error: 'Code or input exceeds the allowed size.' }, { status: 413 });
    }

    const result = await executeWithOnlineCompiler(code, language, input);

    return NextResponse.json({
      output: result.output,
      error: result.error,
      time: result.time,
      memory: result.memory,
      status: result.status,
    });
  } catch (error) {
    console.error('Execution error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}