'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { arenaProblems, arenaTopics, getProblemsByDifficulty, getProblemsByTopic } from '@/lib/arena/problems';
import { useYaarStore } from '@/lib/yaar/store';

export default function ArenaProgressPage() {
  const { arenaProgress, arenaStats } = useYaarStore();

  const difficultyColors: Record<string, string> = {
    easy: 'bg-green-500/20 text-green-400 border-green-500/30',
    medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    hard: 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  const difficultyLabels: Record<string, string> = {
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
  };

  const solvedProblemIds = React.useMemo(() =>
    new Set(Object.entries(arenaProgress).filter(([, v]) => v.solved).map(([k]) => k))
  , [arenaProgress]);

  const attemptedProblemIds = React.useMemo(() =>
    new Set(Object.keys(arenaProgress))
  , [arenaProgress]);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="bg-gradient-to-b from-primary/5 via-background to-background py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              Arena Progress Tracking
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-balance">
              Your <span className="text-primary">Arena</span> Progress
            </h1>
            <p className="mx-auto max-w-2xl text-lg sm:text-xl text-muted-foreground">
              Track your competitive programming journey. Monitor problems solved, topics mastered, and acceptance rates.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Overview */}
      <section className="py-8 bg-muted/30 border-y">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-card border rounded-2xl p-6">
              <p className="text-sm text-muted-foreground">Problems Attempted</p>
              <p className="text-3xl font-bold mt-1">{arenaStats.totalAttempted}</p>
            </div>
            <div className="bg-card border rounded-2xl p-6">
              <p className="text-sm text-muted-foreground">Problems Solved</p>
              <p className="text-3xl font-bold text-green-500 mt-1">{arenaStats.totalSolved}</p>
            </div>
            <div className="bg-card border rounded-2xl p-6">
              <p className="text-sm text-muted-foreground">Acceptance Rate</p>
              <p className="text-3xl font-bold text-primary mt-1">
                {arenaStats.totalAttempted > 0 ? Math.round(arenaStats.acceptanceRate * 100) : 0}%
              </p>
            </div>
            <div className="bg-card border rounded-2xl p-6">
              <p className="text-sm text-muted-foreground">Last Activity</p>
              <p className="text-3xl font-bold mt-1">
                {arenaStats.lastActivity
                  ? new Date(arenaStats.lastActivity).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
                  : '—'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Difficulty Breakdown */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold mb-6">By Difficulty</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {(['easy', 'medium', 'hard'] as const).map((diff) => {
              const problems = getProblemsByDifficulty(diff);
              const solved = problems.filter(p => solvedProblemIds.has(p.id)).length;
              const total = problems.length;
              return (
                <div key={diff} className={cn('p-6 rounded-2xl bg-card border', difficultyColors[diff])}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">{difficultyLabels[diff]}</span>
                    <span className="text-2xl font-bold">{solved}/{total}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${total > 0 ? (solved / total) * 100 : 0}%`,
                        backgroundColor: diff === 'easy' ? 'rgb(34 197 94)' : diff === 'medium' ? 'rgb(234 179 8)' : 'rgb(239 68 68)'
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {arenaStats.solvedByDifficulty[diff] || 0} solved
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Topic Breakdown */}
      <section className="py-16 bg-muted/30 border-y">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold mb-6">By Topic</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {arenaTopics.map((topic) => {
              const problems = getProblemsByTopic(topic);
              const solved = problems.filter(p => solvedProblemIds.has(p.id)).length;
              const total = problems.length;
              const solvedCount = arenaStats.solvedByTopic[topic] || 0;
              return (
                <div key={topic} className="bg-card border rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">{topic}</h3>
                    <span className="text-sm font-medium text-primary">{solved}/{total}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-500"
                      style={{ width: `${total > 0 ? (solved / total) * 100 : 0}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">{solvedCount} solved</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Problem List with Status */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">All Problems</h2>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-green-500" />
                Solved
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-yellow-500" />
                Attempted
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-muted-foreground/50" />
                Not Started
              </span>
            </div>
          </div>

          <div className="space-y-2">
            {arenaProblems.map((problem) => {
              const isSolved = solvedProblemIds.has(problem.id);
              const isAttempted = attemptedProblemIds.has(problem.id);
              const progress = arenaProgress[problem.id];
              const attempts = progress?.attempts || 0;
              return (
                <Link
                  key={problem.id}
                  href={`/arena/problem/${problem.id}`}
                  className={cn(
                    'group flex items-center gap-4 p-4 bg-card border rounded-xl transition-all hover:border-primary/50 hover:shadow-xl',
                    isSolved && 'border-green-500/30 bg-green-500/5',
                    isAttempted && !isSolved && 'border-yellow-500/30 bg-yellow-500/5'
                  )}
                >
                  {/* Status Indicator */}
                  <div className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
                    isSolved
                      ? 'bg-green-500/20 text-green-500'
                      : isAttempted
                      ? 'bg-yellow-500/20 text-yellow-500'
                      : 'bg-muted text-muted-foreground'
                  )}>
                    {isSolved ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : isAttempted ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    ) : (
                      <span className="text-lg font-bold">{problem.difficulty[0].toUpperCase()}</span>
                    )}
                  </div>

                  {/* Problem Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-semibold group-hover:text-primary transition-colors truncate">
                        {problem.title}
                      </h3>
                      <span className={cn(
                        'px-2 py-0.5 rounded text-xs font-medium border',
                        difficultyColors[problem.difficulty]
                      )}>
                        {difficultyLabels[problem.difficulty]}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{problem.topic}</span>
                      {isAttempted && (
                        <span className="flex items-center gap-1">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                          </svg>
                          {attempts} attempt{attempts !== 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Arrow */}
                  <svg className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="py-16 bg-primary/5 border-y">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold tracking-tight mb-4">
            Keep Coding!
          </h2>
          <p className="text-muted-foreground mb-8">
            {arenaStats.totalSolved === 0
              ? 'Start your competitive programming journey with an easy problem.'
              : `You've solved ${arenaStats.totalSolved} problems. Ready for the next challenge?`}
          </p>
          <Link
            href="/arena"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-8 py-3 text-base font-semibold text-primary-foreground hover:bg-primary/90 transition-colors focus-visible-ring"
          >
            {arenaStats.totalSolved === 0 ? 'Start First Problem' : 'Continue in Arena'}
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </section>
    </div>
  );
}