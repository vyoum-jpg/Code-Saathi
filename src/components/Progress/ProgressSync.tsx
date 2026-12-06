'use client';

import { useEffect } from 'react';
import { useAuth } from '@/lib/auth/AuthContext';
import { getSupabaseClient } from '@/lib/supabase/client';
import { useYaarStore } from '@/lib/yaar/store';
import type { ArenaProblemProgress, CodeSubmission, UserProgress } from '@/lib/yaar/types';

/** Loads progress using the same browser Supabase session used by the authenticated UI. */
export function ProgressSync() {
  const { user, loading } = useAuth();
  const userId = user?.id;
  const clearUserProgress = useYaarStore((state) => state.clearUserProgress);
  const replaceArenaProgress = useYaarStore((state) => state.replaceArenaProgress);
  const replaceLessonProgress = useYaarStore((state) => state.replaceLessonProgress);
  const setProgressSyncStatus = useYaarStore((state) => state.setProgressSyncStatus);

  useEffect(() => {
    if (loading) return;

    let active = true;
    clearUserProgress();

    if (!userId) {
      setProgressSyncStatus('idle');
      return () => { active = false; };
    }

    setProgressSyncStatus('loading');

    const loadProgress = async () => {
      const supabase = getSupabaseClient();
      const { data: { user: sessionUser }, error: sessionError } = await supabase.auth.getUser();
      if (sessionError) throw new Error(sessionError.message);
      if (!sessionUser || sessionUser.id !== userId) {
        throw new Error('The active Supabase session does not match the signed-in account. Please sign in again.');
      }

      const [arenaResult, lessonResult] = await Promise.all([
        supabase.from('user_arena_progress').select('*').eq('user_id', userId),
        supabase.from('user_lesson_progress').select('*').eq('user_id', userId),
      ]);

      if (!active) return;

      const errors: string[] = [];
      if (arenaResult.error) {
        errors.push(`Arena progress: ${arenaResult.error.message}`);
        console.error('Could not load Arena progress:', arenaResult.error);
      } else {
        const arenaProgress: Record<string, ArenaProblemProgress> = {};
        for (const row of arenaResult.data || []) {
          arenaProgress[row.problem_id] = {
            problemId: row.problem_id,
            attempted: Boolean(row.attempted),
            solved: Boolean(row.solved),
            bestLanguage: row.best_language || undefined,
            attempts: Number(row.attempts || 0),
            firstSolvedAt: row.first_solved_at ? new Date(row.first_solved_at) : undefined,
            lastAttemptAt: row.last_attempt_at ? new Date(row.last_attempt_at) : undefined,
            submissions: (Array.isArray(row.submissions) ? row.submissions : []).map((submission: any, index: number) => ({
              id: submission.id || `${row.problem_id}-${index}`,
              code: submission.code || '',
              language: submission.language || '',
              passed: Boolean(submission.passed),
              output: submission.output,
              error: submission.error,
              submittedAt: new Date(submission.submitted_at || submission.submittedAt || Date.now()),
            })) as CodeSubmission[],
          };
        }
        replaceArenaProgress(arenaProgress);
      }

      if (lessonResult.error) {
        errors.push(`Lesson progress: ${lessonResult.error.message}`);
        console.error('Could not load lesson progress:', lessonResult.error);
      } else {
        const lessonProgress: Record<string, UserProgress> = {};
        for (const row of lessonResult.data || []) {
          lessonProgress[row.lesson_id] = {
            userId,
            lessonId: row.lesson_id,
            completed: Boolean(row.completed),
            completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
            codeSubmissions: Array.isArray(row.code_submissions) ? row.code_submissions : [],
          };
        }
        replaceLessonProgress(lessonProgress);
      }

      setProgressSyncStatus(errors.length ? 'error' : 'ready', errors.length ? errors.join(' | ') : null);
    };

    loadProgress().catch((error) => {
      if (!active) return;
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.error('Progress sync failed:', error);
      setProgressSyncStatus('error', message);
    });

    return () => { active = false; };
  }, [userId, loading, clearUserProgress, replaceArenaProgress, replaceLessonProgress, setProgressSyncStatus]);

  return null;
}
