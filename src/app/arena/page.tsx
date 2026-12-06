'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { arenaProblems, arenaTopics, ProblemSummary } from '@/lib/arena/problems';
import { useYaarStore } from '@/lib/yaar/store';

export default function ArenaPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const [selectedTopic, setSelectedTopic] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'title' | 'difficulty' | 'topic'>('title');

  const { arenaProgress } = useYaarStore();

  // Get solved problem IDs from progress
  const solvedProblemIds = useMemo(() => {
    return new Set(
      Object.entries(arenaProgress)
        .filter(([, value]) => value.solved)
        .map(([problemId]) => problemId)
    );
  }, [arenaProgress]);

  const filteredProblems = useMemo(() => {
    return arenaProblems
      .filter((problem) => {
        // Search filter
        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          if (!problem.title.toLowerCase().includes(query) &&
              !problem.topic.toLowerCase().includes(query)) {
            return false;
          }
        }

        // Difficulty filter
        if (selectedDifficulty !== 'all' && problem.difficulty !== selectedDifficulty) {
          return false;
        }

        // Topic filter
        if (selectedTopic !== 'all' && problem.topic !== selectedTopic) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        if (sortBy === 'difficulty') {
          const diffOrder = { easy: 0, medium: 1, hard: 2 };
          return diffOrder[a.difficulty] - diffOrder[b.difficulty];
        }
        if (sortBy === 'topic') return a.topic.localeCompare(b.topic);
        return 0;
      });
  }, [searchQuery, selectedDifficulty, selectedTopic, sortBy]);

  const solvedCount = filteredProblems.filter(p => solvedProblemIds.has(p.id)).length;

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

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              Code Arena — Competitive Programming
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-balance">
              Code <span className="text-primary">Arena</span>
            </h1>
            <p className="mx-auto max-w-2xl text-lg sm:text-xl text-muted-foreground">
              Practice coding problems, compete with yourself, and master algorithms with Code Yaar by your side.
              <span className="hidden sm:inline"> {arenaProblems.length} problems across {arenaTopics.length} topics.</span>
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                <span>{arenaProblems.filter(p => p.difficulty === 'easy').length} Easy</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-yellow-500" />
                <span>{arenaProblems.filter(p => p.difficulty === 'medium').length} Medium</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                <span>{arenaProblems.filter(p => p.difficulty === 'hard').length} Hard</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-6 bg-muted/30 border-y">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-card border rounded-xl p-4">
              <p className="text-sm text-muted-foreground">Total Problems</p>
              <p className="text-3xl font-bold">{arenaProblems.length}</p>
            </div>
            <div className="bg-card border rounded-xl p-4">
              <p className="text-sm text-muted-foreground">Solved</p>
              <p className="text-3xl font-bold text-green-500">{solvedCount}</p>
            </div>
            <div className="bg-card border rounded-xl p-4">
              <p className="text-sm text-muted-foreground">Topics</p>
              <p className="text-3xl font-bold">{arenaTopics.length}</p>
            </div>
            <div className="bg-card border rounded-xl p-4">
              <p className="text-sm text-muted-foreground">Your Progress</p>
              <p className="text-3xl font-bold text-primary">
                {arenaProblems.length > 0 ? Math.round((solvedCount / arenaProblems.length) * 100) : 0}%
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Search */}
          <div className="mb-6">
            <label htmlFor="search" className="sr-only">Search problems</label>
            <div className="relative max-w-md">
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                id="search"
                type="text"
                placeholder="Search by title or topic..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-background border rounded-xl text-foreground placeholder:text-muted-foreground focus-visible-ring focus:border-primary/50"
              />
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-4 mb-6">
            {/* Difficulty Filters */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-muted-foreground">Difficulty:</span>
              {(['all', 'easy', 'medium', 'hard'] as const).map((diff) => (
                <button
                  key={diff}
                  onClick={() => setSelectedDifficulty(diff)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                    selectedDifficulty === diff
                      ? 'bg-primary text-primary-foreground shadow-lg'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  )}
                >
                  {diff === 'all' ? 'All' : difficultyLabels[diff]}
                </button>
              ))}
            </div>

            {/* Topic Filter */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-muted-foreground">Topic:</span>
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="px-3 py-1.5 bg-muted border rounded-lg text-sm focus-visible-ring dark:bg-gray-800"
              >
                <option value="all">All Topics</option>
                {arenaTopics.map((topic) => (
                  <option key={topic} value={topic}>{topic}</option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-sm text-muted-foreground">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'title' | 'difficulty' | 'topic')}
                className="px-3 py-1.5 bg-muted border rounded-lg text-sm focus-visible-ring dark:bg-gray-800"
              >
                <option value="title">Title</option>
                <option value="difficulty">Difficulty</option>
                <option value="topic">Topic</option>
              </select>
            </div>
          </div>

          {/* Problem List */}
          <div className="space-y-3">
            {filteredProblems.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <svg className="w-16 h-16 mx-auto mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-lg">No problems found</p>
                <p className="text-sm mt-1">Try adjusting your filters or search query</p>
              </div>
            ) : (
              filteredProblems.map((problem) => {
                const isSolved = solvedProblemIds.has(problem.id);
                return (
                  <Link
                    key={problem.id}
                    href={`/arena/problem/${problem.id}`}
                    className={cn(
                      'group flex items-center gap-4 p-4 bg-card border rounded-xl transition-all hover:border-primary/50 hover:shadow-xl',
                      isSolved && 'border-primary/30 bg-primary/5'
                    )}
                  >
                    {/* Solved Indicator */}
                    <div className={cn(
                      'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
                      isSolved
                        ? 'bg-green-500/20 text-green-500'
                        : 'bg-muted text-muted-foreground'
                    )}>
                      {isSolved ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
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
                      <p className="text-sm text-muted-foreground truncate">{problem.topic}</p>
                    </div>

                    {/* Arrow */}
                    <svg className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary/5 border-y">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold tracking-tight mb-4">
            Ready to Code?
          </h2>
          <p className="text-muted-foreground mb-8">
            Pick a problem, open the workspace, and start coding. Code Yaar is there to help with hints, debugging, and explanations.
          </p>
          <Link
            href="/arena/problem/sum-of-two-numbers"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-8 py-3 text-base font-semibold text-primary-foreground hover:bg-primary/90 transition-colors focus-visible-ring"
          >
            Start with an Easy Problem
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </section>
    </div>
  );
}