import { create } from 'zustand';
import { arenaProblems } from '@/lib/arena/problems';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  YaarMode,
  ChatMessage,
  CodeContext,
  YaarState,
  Lesson,
  UserProgress,
  ArenaProblemProgress,
  ArenaStats,
  CodeSubmission,
} from './types';

interface YaarStore extends YaarState {
  // Actions
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => string;
  updateMessage: (id: string, content: string, done?: boolean) => void;
  removeMessage: (id: string) => void;
  clearMessages: () => void;
  setLoading: (loading: boolean) => void;
  setMode: (mode: YaarMode) => void;
  setCodeContext: (context: CodeContext | null | ((prev: CodeContext | null) => CodeContext | null)) => void;
  setError: (error: string | null) => void;

  // Lesson progress
  lessons: Lesson[];
  progress: Record<string, UserProgress>;
  setLessons: (lessons: Lesson[]) => void;
  updateProgress: (lessonId: string, progress: Partial<UserProgress>) => void;
  completeLesson: (lessonId: string, userId: string) => void;
  replaceLessonProgress: (progress: Record<string, UserProgress>) => void;
  clearUserProgress: () => void;
  progressSyncStatus: 'idle' | 'loading' | 'ready' | 'error';
  progressSyncError: string | null;
  setProgressSyncStatus: (status: 'idle' | 'loading' | 'ready' | 'error', error?: string | null) => void;

  // Arena progress
  arenaProgress: Record<string, ArenaProblemProgress>;
  arenaStats: ArenaStats;
  recordArenaAttempt: (problemId: string, language: string, passed: boolean, output?: string, error?: string, code?: string) => void;
  getArenaProgress: (problemId: string) => ArenaProblemProgress | undefined;
  replaceArenaProgress: (progress: Record<string, ArenaProblemProgress>) => void;
  getArenaStats: () => ArenaStats;

  // UI state
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  // Settings
  hinglishLevel: 'low' | 'medium' | 'high';
  setHinglishLevel: (level: 'low' | 'medium' | 'high') => void;
  voiceEnabled: boolean;
  setVoiceEnabled: (enabled: boolean) => void;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

const emptyArenaStats = (): ArenaStats => ({
  totalAttempted: 0,
  totalSolved: 0,
  solvedByDifficulty: { easy: 0, medium: 0, hard: 0 },
  solvedByTopic: {},
  acceptanceRate: 0,
});

function calculateArenaStats(progress: Record<string, ArenaProblemProgress>): ArenaStats {
  const entries = Object.values(progress);
  const attempted = entries.filter((item) => item.attempted).length;
  const solved = entries.filter((item) => item.solved);
  const solvedByDifficulty = { easy: 0, medium: 0, hard: 0 };
  const solvedByTopic: Record<string, number> = {};

  for (const [problemId, item] of Object.entries(progress)) {
    if (!item.solved) continue;
    const problem = arenaProblems.find((candidate) => candidate.id === problemId);
    if (!problem) continue;
    solvedByDifficulty[problem.difficulty] += 1;
    solvedByTopic[problem.topic] = (solvedByTopic[problem.topic] || 0) + 1;
  }

  const lastActivity = entries
    .map((item) => item.lastAttemptAt ? new Date(item.lastAttemptAt.getTime()) : null)
    .filter((date): date is Date => Boolean(date && !Number.isNaN(date.getTime())))
    .sort((a, b) => b.getTime() - a.getTime())[0];

  return {
    totalAttempted: attempted,
    totalSolved: solved.length,
    solvedByDifficulty,
    solvedByTopic,
    acceptanceRate: attempted > 0 ? solved.length / attempted : 0,
    lastActivity,
  };
}

export const useYaarStore = create<YaarStore>()(
  persist(
    (set, get) => ({
      // Initial state
      messages: [],
      isLoading: false,
      currentMode: 'chat',
      codeContext: null,
      error: null,
      lessons: [],
      progress: {},
      progressSyncStatus: 'idle',
      progressSyncError: null,
      arenaProgress: {},
      arenaStats: emptyArenaStats(),
      sidebarOpen: false,
      hinglishLevel: 'medium',
      voiceEnabled: true,

      // Message actions
      addMessage: (message) => {
        const id = generateId();
        const newMessage: ChatMessage = {
          ...message,
          id,
          timestamp: new Date(),
        };
        set((state) => ({
          messages: [...state.messages, newMessage],
        }));
        return id;
      },

      updateMessage: (id, content, done = false) => {
        set((state) => ({
          messages: state.messages.map((msg) =>
            msg.id === id
              ? { ...msg, content, isStreaming: !done }
              : msg
          ),
        }));
      },

      removeMessage: (id) => {
        set((state) => ({
          messages: state.messages.filter((msg) => msg.id !== id),
        }));
      },

      clearMessages: () => {
        set({ messages: [] });
      },

      setLoading: (loading) => {
        set({ isLoading: loading });
      },

      setMode: (mode) => {
        set({ currentMode: mode });
      },

      setCodeContext: (contextOrFn) => {
        set((state) => ({
          codeContext:
            typeof contextOrFn === 'function'
              ? contextOrFn(state.codeContext)
              : contextOrFn,
        }));
      },

      setError: (error) => {
        set({ error });
      },

      // Lesson progress
      setLessons: (lessons) => {
        set({ lessons });
      },

      updateProgress: (lessonId, progressUpdate) => {
        set((state) => ({
          progress: {
            ...state.progress,
            [lessonId]: {
              ...state.progress[lessonId],
              ...progressUpdate,
            } as UserProgress,
          },
        }));
      },

      completeLesson: (lessonId, userId) => {
        set((state) => ({
          progress: {
            ...state.progress,
            [lessonId]: {
              userId,
              lessonId,
              completed: true,
              completedAt: new Date(),
              codeSubmissions: state.progress[lessonId]?.codeSubmissions || [],
            },
          },
        }));
      },

      replaceLessonProgress: (progress) => set({ progress }),

      setProgressSyncStatus: (status, error = null) => set({ progressSyncStatus: status, progressSyncError: error }),

      clearUserProgress: () => set({ progress: {}, arenaProgress: {}, arenaStats: emptyArenaStats(), progressSyncStatus: 'idle', progressSyncError: null }),

      // Arena progress
      recordArenaAttempt: (problemId, language, passed, output, error, code) => {
        set((state) => {
          const existing = state.arenaProgress[problemId];
          const now = new Date();
          const newSubmission: CodeSubmission = {
            id: generateId(),
            code: code ?? state.codeContext?.code ?? '',
            language,
            passed,
            output,
            error,
            submittedAt: now,
          };

          const updatedProgress: ArenaProblemProgress = {
            problemId,
            attempted: true,
            solved: passed || existing?.solved || false,
            bestLanguage: passed ? language : existing?.bestLanguage,
            attempts: (existing?.attempts || 0) + 1,
            firstSolvedAt: passed && !existing?.solved ? now : existing?.firstSolvedAt,
            lastAttemptAt: now,
            submissions: [...(existing?.submissions || []), newSubmission],
          };

          // Update stats
          const solvedCount = Object.values(state.arenaProgress).filter((p: ArenaProblemProgress) => p.solved).length + (passed && !existing?.solved ? 1 : 0);
          const attemptedCount = Object.keys(state.arenaProgress).length + (!existing ? 1 : 0);

          // Get problem metadata to update difficulty/topic counts.
          const problem = arenaProblems.find((p) => p.id === problemId);

          const newSolvedByDifficulty = {
            easy: state.arenaStats.solvedByDifficulty.easy,
            medium: state.arenaStats.solvedByDifficulty.medium,
            hard: state.arenaStats.solvedByDifficulty.hard
          };
          const newSolvedByTopic = { ...state.arenaStats.solvedByTopic };

          if (passed && !existing?.solved && problem) {
            const diff = problem.difficulty as 'easy' | 'medium' | 'hard';
            const topic = problem.topic as string;
            newSolvedByDifficulty[diff] = (newSolvedByDifficulty[diff] || 0) + 1;
            newSolvedByTopic[topic] = (newSolvedByTopic[topic] || 0) + 1;
          }

          const newArenaStats: ArenaStats = {
            totalAttempted: attemptedCount,
            totalSolved: solvedCount,
            solvedByDifficulty: newSolvedByDifficulty,
            solvedByTopic: newSolvedByTopic,
            acceptanceRate: solvedCount > 0 ? solvedCount / attemptedCount : 0,
            lastActivity: now,
          };

          return {
            arenaProgress: {
              ...state.arenaProgress,
              [problemId]: updatedProgress,
            },
            arenaStats: newArenaStats,
          };
        });
      },

      getArenaProgress: (problemId) => {
        return get().arenaProgress[problemId];
      },

      replaceArenaProgress: (progress) => set({ arenaProgress: progress, arenaStats: calculateArenaStats(progress) }),

      getArenaStats: () => {
        return get().arenaStats;
      },

      // UI
      toggleSidebar: () => {
        set((state) => ({ sidebarOpen: !state.sidebarOpen }));
      },

      setSidebarOpen: (open) => {
        set({ sidebarOpen: open });
      },

      // Settings
      setHinglishLevel: (level) => {
        set({ hinglishLevel: level });
      },

      setVoiceEnabled: (enabled) => {
        set({ voiceEnabled: enabled });
      },
    }),
    {
      name: 'yaar-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        // Progress is loaded from Supabase for the active authenticated user.
        // Never persist progress under a shared browser-wide key.
        sidebarOpen: state.sidebarOpen,
        hinglishLevel: state.hinglishLevel,
        voiceEnabled: state.voiceEnabled,
      }),
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...(persistedState as Partial<YaarStore>),
        progress: {},
        arenaProgress: {},
        arenaStats: emptyArenaStats(),
      }),
    }
  )
);

// Selectors for performance
export const useMessages = () => useYaarStore((state) => state.messages);
export const useIsLoading = () => useYaarStore((state) => state.isLoading);
export const useCurrentMode = () => useYaarStore((state) => state.currentMode);
export const useCodeContext = () => useYaarStore((state) => state.codeContext);
export const useSidebarOpen = () => useYaarStore((state) => state.sidebarOpen);
export const useHinglishLevel = () => useYaarStore((state) => state.hinglishLevel);
export const useVoiceEnabled = () => useYaarStore((state) => state.voiceEnabled);
export const useLessons = () => useYaarStore((state) => state.lessons);
export const useProgress = () => useYaarStore((state) => state.progress);
export const useArenaProgress = () => useYaarStore((state) => state.arenaProgress);
export const useArenaStats = () => useYaarStore((state) => state.arenaStats);
export const useGetArenaProgress = () => useYaarStore((state) => state.getArenaProgress);
export const useGetArenaStats = () => useYaarStore((state) => state.getArenaStats);
export const useRecordArenaAttempt = () => useYaarStore((state) => state.recordArenaAttempt);