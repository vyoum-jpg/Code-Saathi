export type YaarMode = 'chat' | 'explain' | 'debug' | 'hint' | 'review' | 'complexity';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  mode?: YaarMode;
  codeContext?: CodeContext;
  isStreaming?: boolean;
}

export interface CodeContext {
  code: string;
  language: string;
  selectedText?: string;
  fileName?: string;
  cursorPosition?: { line: number; column: number };
  errorMessage?: string;
  pageType?: 'playground' | 'learn' | 'arena' | 'other';
  pageTitle?: string;
  pageDescription?: string;
  lessonTitle?: string;
  exerciseTitle?: string;
  problemTitle?: string;
  problemStatement?: string;
  route?: string;
}

export interface YaarResponse {
  message: string;
  codeSuggestion?: string;
  explanation?: string;
  hints?: string[];
  encouragement?: string;
}

export interface StreamChunk {
  content: string;
  done: boolean;
  metadata?: {
    mode?: YaarMode;
    tokensUsed?: number;
  };
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  category: string;
  content: string; // MDX content
  starterCode: Record<string, string>;
  solutionCode?: Record<string, string>;
  testCases?: TestCase[];
  order: number;
}

export interface TestCase {
  input: string;
  expectedOutput: string;
  description: string;
}

export interface UserProgress {
  userId: string;
  lessonId: string;
  completed: boolean;
  completedAt?: Date;
  codeSubmissions: CodeSubmission[];
}

export interface CodeSubmission {
  id: string;
  code: string;
  language: string;
  passed: boolean;
  output?: string;
  error?: string;
  submittedAt: Date;
}

export interface ArenaProblemProgress {
  problemId: string;
  attempted: boolean;
  solved: boolean;
  bestLanguage?: string;
  attempts: number;
  firstSolvedAt?: Date;
  lastAttemptAt?: Date;
  submissions: CodeSubmission[];
}

export interface ArenaStats {
  totalAttempted: number;
  totalSolved: number;
  solvedByDifficulty: {
    easy: number;
    medium: number;
    hard: number;
  };
  solvedByTopic: Record<string, number>;
  acceptanceRate: number;
  lastActivity?: Date;
}

export interface YaarState {
  messages: ChatMessage[];
  isLoading: boolean;
  currentMode: YaarMode;
  codeContext: CodeContext | null;
  error: string | null;
}

export const YAAR_MODE_LABELS: Record<YaarMode, { label: string; icon: string; description: string }> = {
  chat: { label: 'Chat', icon: '💬', description: 'General coding help' },
  explain: { label: 'Explain', icon: '💡', description: 'Explain selected code' },
  debug: { label: 'Debug', icon: '🐛', description: 'Fix errors in code' },
  hint: { label: 'Hint', icon: '🔍', description: 'Get a hint without answer' },
  review: { label: 'Review', icon: '✨', description: 'Code review & improvements' },
  complexity: { label: 'Complexity', icon: '⚡', description: 'Time & space complexity' },
};