import { create } from 'zustand';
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
  completeLesson: (lessonId: string, xp: number) => void;

  // Arena progress
  arenaProgress: Record<string, ArenaProblemProgress>;
  arenaStats: ArenaStats;
  recordArenaAttempt: (problemId: string, language: string, passed: boolean, output?: string, error?: string) => void;
  getArenaProgress: (problemId: string) => ArenaProblemProgress | undefined;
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
      arenaProgress: {},
      arenaStats: {
        totalAttempted: 0,
        totalSolved: 0,
        solvedByDifficulty: { easy: 0, medium: 0, hard: 0 },
        solvedByTopic: {},
        acceptanceRate: 0,
        lastActivity: undefined,
      },
      sidebarOpen: true,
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

      completeLesson: (lessonId, xp) => {
        set((state) => ({
          progress: {
            ...state.progress,
            [lessonId]: {
              userId: 'local',
              lessonId,
              completed: true,
              xpEarned: xp,
              completedAt: new Date(),
              codeSubmissions: state.progress[lessonId]?.codeSubmissions || [],
            },
          },
        }));
      },

      // Arena progress
      recordArenaAttempt: (problemId, language, passed, output, error) => {
        set((state) => {
          const existing = state.arenaProgress[problemId];
          const now = new Date();
          const newSubmission: CodeSubmission = {
            id: generateId(),
            code: state.codeContext?.code || '',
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

          // Get problem to update difficulty/topic counts
          const { arenaProblems } = require('@/lib/arena/problems');
          const problem = arenaProblems.find((p: { id: string }) => p.id === problemId);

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
        progress: state.progress,
        arenaProgress: state.arenaProgress,
        arenaStats: state.arenaStats,
        sidebarOpen: state.sidebarOpen,
        hinglishLevel: state.hinglishLevel,
        voiceEnabled: state.voiceEnabled,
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