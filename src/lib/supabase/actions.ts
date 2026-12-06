'use server';

import { createClient } from '@/lib/supabase/server';
import { getLanguageById } from '@/lib/languages';

interface UserStats {
  totalXP: number;
  level: number;
  xpToNext: number;
  streak: number;
  lessonsCompleted: number;
  timeSpent: string;
  badges: Array<{ id: string; name: string; earned: boolean }>;
  recentActivity: Array<{ type: string; title: string; desc: string; time: string }>;
}

interface LessonProgress {
  lessonId: string;
  completed: boolean;
  xpEarned: number;
  completedAt: string | null;
  codeSubmissions: any[];
}

interface ArenaProgress {
  problemId: string;
  attempted: boolean;
  solved: boolean;
  bestLanguage: string | null;
  attempts: number;
  firstSolvedAt: string | null;
  lastAttemptAt: string | null;
  submissions: any[];
}

export async function getUserProgress(): Promise<{ data: UserStats | null; error: string | null }> {
  const supabase = createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { data: null, error: 'Not authenticated' };
  }

  try {
    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError && profileError.code !== 'PGRST116') {
      console.error('Profile fetch error:', profileError);
      return { data: null, error: `Profile error: ${profileError.message}` };
    }

    // Get lesson progress
    const { data: lessonProgress, error: lessonError } = await supabase
      .from('user_lesson_progress')
      .select('*')
      .eq('user_id', user.id);

    if (lessonError) {
      console.error('Lesson progress fetch error:', lessonError);
      return { data: null, error: `Lesson progress error: ${lessonError.message}` };
    }

    // Get arena progress
    const { data: arenaProgress, error: arenaError } = await supabase
      .from('user_arena_progress')
      .select('*')
      .eq('user_id', user.id);

    if (arenaError) {
      console.error('Arena progress fetch error:', arenaError);
      return { data: null, error: `Arena progress error: ${arenaError.message}` };
    }

    // Get recent activity
    const { data: activity, error: activityError } = await supabase
      .from('user_activity')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);

    if (activityError) {
      console.error('Activity fetch error:', activityError);
      return { data: null, error: `Activity error: ${activityError.message}` };
    }

    // Calculate stats
    const completedLessons = lessonProgress?.filter(l => l.completed) || [];
    const totalXP = profile?.total_xp || completedLessons.reduce((sum, l) => sum + l.xp_earned, 0);
    const lessonsCompleted = completedLessons.length;

    // Calculate level (1000 XP per level)
    const level = Math.floor(totalXP / 1000) + 1;
    const xpToNext = (level * 1000) - totalXP;

    // Calculate streak from profile
    const streak = profile?.current_streak || 0;

    // Format time spent (placeholder - would need actual tracking)
    const timeSpent = '0h 0m';

    // Badges based on achievements
    const badges = [
      { id: 'first-code', name: 'First Code', earned: lessonsCompleted > 0 || (arenaProgress?.some(p => p.attempted) || false) },
      { id: 'python-basics', name: 'Python Beginner', earned: lessonProgress?.some(l => l.lesson_id === 'python-basics' && l.completed) || false },
      { id: 'debugger', name: 'Bug Hunter', earned: activity?.some(a => a.activity_type === 'debug') || false },
      { id: 'streak-7', name: 'Week Warrior', earned: streak >= 7 },
      { id: 'dsa-start', name: 'DSA Explorer', earned: arenaProgress?.some(p => p.problem_id?.includes('search') || p.problem_id?.includes('sort')) || false },
      { id: 'project-1', name: 'Builder', earned: lessonProgress?.some(l => l.lesson_id?.includes('project') && l.completed) || false },
    ];

    // Recent activity
    const recentActivity = activity?.slice(0, 10).map(a => ({
      type: a.activity_type,
      title: formatActivityTitle(a.activity_type, a.metadata),
      desc: `${formatActivityDesc(a.activity_type, a.metadata)} • ${a.xp_earned} XP`,
      time: formatTimeAgo(a.created_at),
    })) || [];

    return {
      data: {
        totalXP,
        level,
        xpToNext: Math.max(0, xpToNext),
        streak,
        lessonsCompleted,
        timeSpent,
        badges,
        recentActivity,
      },
      error: null,
    };
  } catch (err) {
    console.error('Unexpected error in getUserProgress:', err);
    return { data: null, error: `Unexpected error: ${err instanceof Error ? err.message : 'Unknown error'}` };
  }
}

export async function getLessonProgress(): Promise<{ data: LessonProgress[] | null; error: string | null }> {
  const supabase = createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { data: null, error: 'Not authenticated' };
  }

  const { data, error } = await supabase
    .from('user_lesson_progress')
    .select('*')
    .eq('user_id', user.id);

  if (error) {
    return { data: null, error: error.message };
  }

  return {
    data: (data || []).map((row) => ({
      lessonId: row.lesson_id,
      completed: Boolean(row.completed),
      xpEarned: Number(row.xp_earned || 0),
      completedAt: row.completed_at,
      codeSubmissions: Array.isArray(row.code_submissions) ? row.code_submissions : [],
    })),
    error: null,
  };
}

export async function getArenaProgress(): Promise<{ data: ArenaProgress[] | null; error: string | null }> {
  const supabase = createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { data: null, error: 'Not authenticated' };
  }

  const { data, error } = await supabase
    .from('user_arena_progress')
    .select('*')
    .eq('user_id', user.id);

  if (error) {
    return { data: null, error: error.message };
  }

  return {
    data: (data || []).map((row) => ({
      problemId: row.problem_id,
      attempted: Boolean(row.attempted),
      solved: Boolean(row.solved),
      bestLanguage: row.best_language || null,
      attempts: Number(row.attempts || 0),
      firstSolvedAt: row.first_solved_at,
      lastAttemptAt: row.last_attempt_at,
      submissions: Array.isArray(row.submissions) ? row.submissions : [],
    })),
    error: null,
  };
}

export async function saveLessonProgress(
  lessonId: string,
  completed: boolean,
  xpEarned: number,
  codeSubmissions: any[]
): Promise<{ error: string | null }> {
  const supabase = createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  const { error } = await supabase
    .from('user_lesson_progress')
    .upsert({
      user_id: user.id,
      lesson_id: lessonId,
      completed,
      xp_earned: completed ? xpEarned : 0,
      completed_at: completed ? new Date().toISOString() : null,
      code_submissions: codeSubmissions,
    }, {
      onConflict: 'user_id,lesson_id',
    });

  if (error) {
    return { error: error.message };
  }

  // Record activity
  if (completed) {
    await supabase
      .from('user_activity')
      .insert({
        user_id: user.id,
        activity_type: 'lesson_complete',
        xp_earned: xpEarned,
        metadata: { lesson_id: lessonId },
      });
  }

  return { error: null };
}

export async function saveArenaSubmission(
  problemId: string,
  language: string,
  code: string,
  passed: boolean,
  output: string,
  error: string,
  verdict: string,
  timeMs: number,
  memoryKb: number,
  testResults: any[]
): Promise<{ error: string | null }> {
  const supabase = createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  // Save detailed submission
  const { error: submissionError } = await supabase
    .from('submissions')
    .insert({
      user_id: user.id,
      problem_id: problemId,
      language,
      code,
      passed,
      output,
      error,
      verdict,
      time_ms: timeMs,
      memory_kb: memoryKb,
      test_results: testResults,
    });

  if (submissionError) {
    return { error: submissionError.message };
  }

  // Update arena progress
  const { data: existingProgress } = await supabase
    .from('user_arena_progress')
    .select('*')
    .eq('user_id', user.id)
    .eq('problem_id', problemId)
    .single();

  const newSubmission = {
    id: crypto.randomUUID(),
    code,
    language,
    passed,
    output,
    error,
    submitted_at: new Date().toISOString(),
  };

  const submissions = existingProgress ? [...(existingProgress.submissions || []), newSubmission] : [newSubmission];
  const solved = passed || existingProgress?.solved || false;
  const attempts = (existingProgress?.attempts || 0) + 1;

  const { error: progressError } = await supabase
    .from('user_arena_progress')
    .upsert({
      user_id: user.id,
      problem_id: problemId,
      attempted: true,
      solved,
      best_language: passed ? language : existingProgress?.best_language,
      attempts,
      first_solved_at: passed && !existingProgress?.solved ? new Date().toISOString() : existingProgress?.first_solved_at,
      last_attempt_at: new Date().toISOString(),
      submissions,
    }, {
      onConflict: 'user_id,problem_id',
    });

  if (progressError) {
    return { error: progressError.message };
  }

  // Record activity
  if (passed) {
    await supabase
      .from('user_activity')
      .insert({
        user_id: user.id,
        activity_type: 'problem_solve',
        xp_earned: 50,
        metadata: { problem_id: problemId, language },
      });
  }

  return { error: null };
}

export async function getConversations(): Promise<{ data: any[] | null; error: string | null }> {
  const supabase = createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { data: null, error: 'Not authenticated' };
  }

  const { data, error } = await supabase
    .from('conversations')
    .select('*, conversation_messages(*)')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data || [], error: null };
}

export async function createConversation(title: string, mode: string): Promise<{ data: any | null; error: string | null }> {
  const supabase = createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { data: null, error: 'Not authenticated' };
  }

  const { data, error } = await supabase
    .from('conversations')
    .insert({
      user_id: user.id,
      title,
      mode,
    })
    .select()
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data, error: null };
}

export async function saveConversationMessage(
  conversationId: string,
  role: 'user' | 'assistant' | 'system',
  content: string,
  mode?: string,
  codeContext?: any
): Promise<{ error: string | null }> {
  const supabase = createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  // Verify conversation belongs to user
  const { data: conversation } = await supabase
    .from('conversations')
    .select('id')
    .eq('id', conversationId)
    .eq('user_id', user.id)
    .single();

  if (!conversation) {
    return { error: 'Conversation not found' };
  }

  const { error } = await supabase
    .from('conversation_messages')
    .insert({
      conversation_id: conversationId,
      role,
      content,
      mode,
      code_context: codeContext,
    });

  if (error) {
    return { error: error.message };
  }

  // Update conversation updated_at
  await supabase
    .from('conversations')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', conversationId);

  return { error: null };
}

function formatActivityTitle(type: string, metadata: any): string {
  switch (type) {
    case 'lesson_complete':
      return `Completed: ${metadata?.lesson_id || 'Lesson'}`;
    case 'problem_solve':
      return `Solved: ${metadata?.problem_id || 'Problem'}`;
    case 'code_run':
      return `Ran code in ${metadata?.language || 'Playground'}`;
    case 'debug':
      return `Debugged with Code Yaar`;
    default:
      return 'Activity';
  }
}

function formatActivityDesc(type: string, metadata: any): string {
  switch (type) {
    case 'lesson_complete':
      return `Lesson completed`;
    case 'problem_solve':
      return `${metadata?.language || 'Code'} solution`;
    case 'code_run':
      return `${metadata?.language || 'Code'} execution`;
    case 'debug':
      return `Fixed error`;
    default:
      return 'Activity';
  }
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
}