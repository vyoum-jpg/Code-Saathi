'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useYaarStore } from '@/lib/yaar/store';

const categories = [
  {
    id: 'python',
    name: 'Python',
    icon: '🐍',
    color: 'from-blue-500 to-blue-600',
    lessons: [
      { id: 'basics', title: 'Python Basics', desc: 'Variables, types, print, input', difficulty: 'Beginner' },
      { id: 'control-flow', title: 'Control Flow', desc: 'If/else, loops, conditionals', difficulty: 'Beginner' },
      { id: 'functions', title: 'Functions', desc: 'Defining, calling, parameters, return', difficulty: 'Beginner' },
      { id: 'data-structures', title: 'Data Structures', desc: 'Lists, tuples, dicts, sets', difficulty: 'Intermediate' },
      { id: 'oop', title: 'OOP in Python', desc: 'Classes, inheritance, magic methods', difficulty: 'Intermediate' },
    ],
  },
  {
    id: 'dsa',
    name: 'Data Structures & Algorithms',
    icon: '📊',
    color: 'from-green-500 to-green-600',
    lessons: [
      { id: 'arrays', title: 'Arrays & Strings', desc: 'Traversal, sliding window, two pointers', difficulty: 'Beginner' },
      { id: 'linked-lists', title: 'Linked Lists', desc: 'Singly, doubly, cycle detection', difficulty: 'Intermediate' },
      { id: 'stacks-queues', title: 'Stacks & Queues', desc: 'Implementation, applications, monotonic stack', difficulty: 'Intermediate' },
      { id: 'trees', title: 'Trees & BST', desc: 'Traversals, BST ops, heap', difficulty: 'Intermediate' },
      { id: 'graphs', title: 'Graphs', desc: 'BFS, DFS, shortest path, MST', difficulty: 'Advanced' },
      { id: 'dynamic-programming', title: 'Dynamic Programming', desc: 'Memoization, tabulation, patterns', difficulty: 'Advanced' },
    ],
  },
  {
    id: 'web',
    name: 'Web Development',
    icon: '🌐',
    color: 'from-purple-500 to-purple-600',
    lessons: [
      { id: 'html-css', title: 'HTML & CSS', desc: 'Semantic HTML, flexbox, grid, responsive', difficulty: 'Beginner' },
      { id: 'javascript', title: 'JavaScript Fundamentals', desc: 'ES6+, DOM, events, async', difficulty: 'Beginner' },
      { id: 'react', title: 'React', desc: 'Components, hooks, state, routing', difficulty: 'Intermediate' },
      { id: 'nextjs', title: 'Next.js', desc: 'App router, SSR, API routes', difficulty: 'Intermediate' },
    ],
  },
  {
    id: 'projects',
    name: 'Projects',
    icon: '🚀',
    color: 'from-orange-500 to-orange-600',
    lessons: [
      { id: 'calculator', title: 'Build a Calculator', desc: 'Python GUI or Web calculator', difficulty: 'Beginner' },
      { id: 'todo', title: 'Todo App', desc: 'Full-stack todo with CRUD', difficulty: 'Intermediate' },
      { id: 'weather', title: 'Weather Dashboard', desc: 'API integration, charts, geolocation', difficulty: 'Intermediate' },
      { id: 'chat-app', title: 'Real-time Chat', desc: 'WebSockets, rooms, auth', difficulty: 'Advanced' },
    ],
  },
];

export default function LearnPage() {
  const [activeCategory, setActiveCategory] = useState('python');
  const { progress } = useYaarStore();

  const category = categories.find(c => c.id === activeCategory) || categories[0];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              Learn at your own pace
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-balance">
              Learn with <span className="text-primary">Code Yaar</span>
            </h1>
            <p className="mx-auto max-w-2xl text-lg sm:text-xl text-muted-foreground">
              Structured lessons across Python, DSA, Web Dev, and Projects. Each lesson includes hands-on practice with Code Yaar guiding you.
            </p>
          </div>
        </div>
      </section>

      {/* Category Tabs */}
      <section className="py-8 bg-muted/30 border-y">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2" role="tablist">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                role="tab"
                aria-selected={activeCategory === cat.id}
                className={cn(
                  'px-4 py-2 rounded-xl text-sm font-medium transition-all',
                  activeCategory === cat.id
                    ? 'bg-primary text-primary-foreground shadow-lg'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                <span className="flex items-center gap-1.5">
                  <span className="text-lg">{cat.icon}</span>
                  <span>{cat.name}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Lessons Grid */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="text-3xl font-bold">{category.icon} {category.name} Lessons</h2>
            <p className="text-muted-foreground mt-1">{category.lessons.length} lessons • Track your progress as you complete them</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {category.lessons.map((lesson) => (
              <Link
                key={lesson.id}
                href={`/learn/${activeCategory}/${lesson.id}`}
                className="group p-6 rounded-2xl bg-card border border-border/50 hover:border-primary/50 hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${category.color} flex items-center justify-center`}>
                    <span className="text-xl">{category.icon}</span>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${lesson.difficulty === 'Beginner' ? 'bg-green-100 text-green-700' : lesson.difficulty === 'Intermediate' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                      {lesson.difficulty}
                    </span>
                    {progress[`${activeCategory}-${lesson.id}`]?.completed && (
                      <span className="text-xs font-medium text-green-600">Completed</span>
                    )}
                    {activeCategory === 'python' && progress[lesson.id]?.completed && (
                      <span className="text-xs font-medium text-green-600">Completed</span>
                    )}
                  </div>
                </div>
                <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">{lesson.title}</h3>
                <p className="text-muted-foreground mb-4">{lesson.desc}</p>
                <div className="flex items-center justify-between pt-4 border-t">
                  <span className="text-sm font-medium text-primary">{lesson.difficulty}</span>
                  <span className="text-sm text-muted-foreground">Start Lesson →</span>
                </div>
              </Link>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center mt-12">
            <Link
              href="/playground"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80"
            >
              Want to practice instead? Open Playground →
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}