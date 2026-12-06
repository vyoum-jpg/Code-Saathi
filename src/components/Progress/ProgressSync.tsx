'use client';

import { useEffect } from 'react';
import { useAuth } from '@/lib/auth/AuthContext';
import { getArenaProgress, getLessonProgress } from '@/lib/supabase/actions';
import { useYaarStore } from '@/lib/yaar/store';
import type { ArenaProblemProgress, CodeSubmission, UserProgress } from '@/lib/yaar/types';

/** Loads progress for the currently signed-in Supabase user and clears it on account changes. */
export function ProgressSync() {
  const { user, loading } = useAuth();
  const userId = user?.id;
  const clearUserProgress = useYaarStore((state) => state.clearUserProgress);
  const replaceArenaProgress = useYaarStore((state) => state.replaceArenaProgress);
  const replaceLessonProgress = useYaarStore((state) => state.replaceLessonProgress);

  useEffect(() => {
    if (loading) return;

    let active = true;
    clearUserProgress();

    if (!userId) return () => { active = false; };

    const loadProgress = async () => {
      const [arenaResult, lessonResult] = await Promise.all([
        getArenaProgress(),
        getLessonProgress(),
      ]);

      if (!active) return;

      if (arenaResult.error) {
        console.error('Could not load Arena progress:', arenaResult.error);
      } else {
        const arenaProgress: Record<string, ArenaProblemProgress> = {};
        for (const row of arenaResult.data || []) {
          arenaProgress[row.problemId] = {
            problemId: row.problemId,
            attempted: row.attempted,
            solved: row.solved,
            bestLanguage: row.bestLanguage || undefined,
            attempts: row.attempts,
            firstSolvedAt: row.firstSolvedAt ? new Date(row.firstSolvedAt) : undefined,
            lastAttemptAt: row.lastAttemptAt ? new Date(row.lastAttemptAt) : undefined,
            submissions: (row.submissions || []).map((submission: any, index: number) => ({
              id: submission.id || `${row.problemId}-${index}`,
              code: submission.code || '',
              language: submission.language || '',
              passed: Boolean(submission.passed),
              output: submission.output,
              error: submission.error,
              submittedAt: new Date(submission.submittedAt || submission.submitted_at || Date.now()),
            })) as CodeSubmission[],
          };
        }
        replaceArenaProgress(arenaProgress);
      }

      if (lessonResult.error) {
        console.error('Could not load lesson progress:', lessonResult.error);
      } else {
        const lessonProgress: Record<string, UserProgress> = {};
        for (const row of lessonResult.data || []) {
          lessonProgress[row.lessonId] = {
            userId,
            lessonId: row.lessonId,
            completed: row.completed,
            completedAt: row.completedAt ? new Date(row.completedAt) : undefined,
            codeSubmissions: row.codeSubmissions || [],
          };
        }
        replaceLessonProgress(lessonProgress);
      }
    };

    loadProgress().catch((error) => {
      if (active) console.error('Progress sync failed:', error);
    });

    return () => { active = false; };
  }, [userId, loading, clearUserProgress, replaceArenaProgress, replaceLessonProgress]);

  return null;
}
