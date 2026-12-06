import { NextRequest, NextResponse } from 'next/server';
import { YAAR_SYSTEM_PROMPT } from '@/lib/yaar/prompt';
import type { ChatMessage, CodeContext, YaarMode } from '@/lib/yaar/types';

// Free tier: Groq API
// Get free key at: https://console.groq.com/keys
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'qwen/qwen3.8-27b';

const MODE_PROMPTS: Record<YaarMode, string> = {
  chat: 'Answer the user\'s programming question directly. Be helpful and encouraging.',
  explain: 'Explain the selected code. Reference specific lines, variables, and logic. If no code is selected, ask what they want explained.',
  debug: 'Debug the error. 1) Identify root cause. 2) Explain why it happens. 3) Show fixed code with comments. 4) Give prevention tip.',
  hint: 'Give progressive hints. Hint 1: vague direction. Hint 2: more specific. Hint 3: almost the answer. Never give full solution.',
  review: 'Review the code. 1) Acknowledge what works. 2) Identify issues. 3) Suggest improvements with reasons. 4) Show better version if helpful.',
  complexity: 'Explain the time and space complexity of the user\'s solution. 1) Analyze the algorithm. 2) Give Big-O notation for time complexity. 3) Give Big-O notation for space complexity. 4) Suggest optimizations if applicable.',
};

function getHinglishInstruction(level: string | undefined): string {
  if (level === 'high') {
    return '\n\n**Language: High Hinglish** — Respond primarily in natural Hinglish. Use phrases like "arre yaar", "samjha na?", "chal theek hai", "tension mat le". Keep technical terms in English (variables, functions, arrays, recursion, API). Use Indian analogies (trains, tiffin, chai, cricket) when helpful.';
  }
  if (level === 'low') {
    return '\n\n**Language: Mostly English** — Respond primarily in English with minimal Hinglish. Use Hinglish only for conversational fillers. Technical terms in English.';
  }
  // medium (default)
  return '\n\n**Language: Balanced Hinglish** — Mix natural Hinglish with English. Use conversational Hinglish phrases ("arre yaar", "samjha?", "chal theek hai", "tension mat le") but keep technical explanations clear in English. Use Indian analogies when they genuinely help. Adapt to the user\'s language if they explicitly request English or Hindi.';
}

function buildMessages(
  mode: YaarMode,
  history: ChatMessage[],
  codeContext: CodeContext | null,
  userMessage: string,
  hinglishLevel?: string
) {
  type MessageRole = 'system' | 'user' | 'assistant';
  const messages: { role: MessageRole; content: string }[] = [
    { role: 'system', content: YAAR_SYSTEM_PROMPT + getHinglishInstruction(hinglishLevel) },
    { role: 'system', content: MODE_PROMPTS[mode] },
  ];

  // Add code context if available
  if (codeContext) {
    messages.push({
      role: 'system' as const,
      content: `Current editor context:
Language: ${codeContext.language}
File: ${codeContext.fileName || 'untitled'}
${codeContext.selectedText ? `Selected code:\n\`\`\`${codeContext.language}\n${codeContext.selectedText}\n\`\`\`` : ''}
${codeContext.errorMessage ? `Error message: ${codeContext.errorMessage}` : ''}
${!codeContext.selectedText && codeContext.code ? `Full file:\n\`\`\`${codeContext.language}\n${codeContext.code}\n\`\`\`` : ''}`,
    });
  }

  // Add recent history (last 10 messages, excluding system)
  const recentHistory = history.slice(-10);
  for (const msg of recentHistory) {
    if (msg.role !== 'system') {
      messages.push({ role: msg.role, content: msg.content });
    }
  }

  // Add current user message
  messages.push({ role: 'user' as const, content: userMessage });

  return messages;
}

export async function POST(request: NextRequest) {
  try {
    const { message, mode, history, codeContext, hinglishLevel } = await request.json();

    if (!message || !mode) {
      return NextResponse.json(
        { error: 'Message and mode are required' },
        { status: 400 }
      );
    }

    if (!GROQ_API_KEY) {
      return NextResponse.json(
        { error: 'AI service not configured. Please add GROQ_API_KEY to environment variables.' },
        { status: 503 }
      );
    }

    const messages = buildMessages(mode, history || [], codeContext || null, message, hinglishLevel);

    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature: 0.6,
        max_tokens: 2000,
        stream: false,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Groq API error:', response.status, errorText);

      // Return actual error to frontend - NO silent fallback
      return NextResponse.json(
        {
          error: `AI service error (${response.status}): ${errorText}`,
          details: 'Check server logs for details. The AI provider may be unavailable or the API key may be invalid.'
        },
        { status: 502 }
      );
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      return NextResponse.json(
        { error: 'Empty response from AI provider' },
        { status: 502 }
      );
    }

    return NextResponse.json({ content });
  } catch (error) {
    console.error('Yaar API error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    return NextResponse.json(
      {
        error: `Failed to get AI response: ${errorMessage}`,
        details: 'Check server logs. Network or configuration issue.'
      },
      { status: 500 }
    );
  }
}