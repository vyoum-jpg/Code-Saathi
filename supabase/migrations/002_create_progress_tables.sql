-- Code Saathi progress persistence
-- Apply this migration in the Supabase SQL Editor if the progress tables
-- are missing from the public schema. It is safe to run more than once.

BEGIN;

CREATE TABLE IF NOT EXISTS public.user_lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  xp_earned INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ,
  code_submissions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT user_lesson_progress_user_lesson_key UNIQUE (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS public.user_arena_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  problem_id TEXT NOT NULL,
  attempted BOOLEAN NOT NULL DEFAULT FALSE,
  solved BOOLEAN NOT NULL DEFAULT FALSE,
  best_language TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,
  first_solved_at TIMESTAMPTZ,
  last_attempt_at TIMESTAMPTZ,
  submissions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT user_arena_progress_user_problem_key UNIQUE (user_id, problem_id)
);

CREATE INDEX IF NOT EXISTS idx_user_lesson_progress_user_id
  ON public.user_lesson_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_arena_progress_user_id
  ON public.user_arena_progress(user_id);

ALTER TABLE public.user_lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_arena_progress ENABLE ROW LEVEL SECURITY;

-- Recreate policies idempotently so this script can be safely rerun.
DROP POLICY IF EXISTS "Users can view own lesson progress" ON public.user_lesson_progress;
DROP POLICY IF EXISTS "Users can insert own lesson progress" ON public.user_lesson_progress;
DROP POLICY IF EXISTS "Users can update own lesson progress" ON public.user_lesson_progress;
CREATE POLICY "Users can view own lesson progress"
  ON public.user_lesson_progress FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own lesson progress"
  ON public.user_lesson_progress FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own lesson progress"
  ON public.user_lesson_progress FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own arena progress" ON public.user_arena_progress;
DROP POLICY IF EXISTS "Users can insert own arena progress" ON public.user_arena_progress;
DROP POLICY IF EXISTS "Users can update own arena progress" ON public.user_arena_progress;
CREATE POLICY "Users can view own arena progress"
  ON public.user_arena_progress FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own arena progress"
  ON public.user_arena_progress FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own arena progress"
  ON public.user_arena_progress FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

REVOKE ALL ON public.user_lesson_progress FROM anon;
REVOKE ALL ON public.user_arena_progress FROM anon;
GRANT SELECT, INSERT, UPDATE ON public.user_lesson_progress TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.user_arena_progress TO authenticated;

-- Tell PostgREST to refresh its cached view of the public schema.
NOTIFY pgrst, 'reload schema';

COMMIT;
