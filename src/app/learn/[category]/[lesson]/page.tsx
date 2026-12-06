'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { CodeEditor, EditorToolbar, OutputPanel } from '@/components/Editor/CodeEditor';
import { YaarChat } from '@/components/Yaar/YaarChat';
import { useYaarStore } from '@/lib/yaar/store';
import { DEFAULT_CODE } from '@/lib/languages';
import { SUPPORTED_LANGUAGES } from '@/lib/languages';
import type { LanguageId } from '@/lib/languages';

interface LessonContent {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  content: string;
  starterCode: Partial<Record<LanguageId, string>>;
  concepts: string[];
  practiceProblems: Array<{
    title: string;
    description: string;
    starterCode: Record<string, string>;
  }>;
}

const lessonContents: Record<string, LessonContent> = {
  'python-python-basics': {
    id: 'basics',
    title: 'Python Basics',
    description: 'Variables, types, print, input',
    difficulty: 'Beginner',
    content: `
      <h2>Welcome to Python Basics!</h2>
      <p>Python is a powerful, readable programming language. Let's start with the fundamentals.</p>

      <h3>Variables and Data Types</h3>
      <p>In Python, you don't need to declare variable types explicitly:</p>
      <pre><code>name = "Code Yaar"  # String
age = 25              # Integer
height = 5.9          # Float
is_student = True     # Boolean</code></pre>

      <h3>Print and Input</h3>
      <p>Printing output and getting user input:</p>
      <pre><code>print("Hello, World!")
name = input("Enter your name: ")
print(f"Hello, {name}!")</code></pre>

      <h3>Basic Operations</h3>
      <p>Arithmetic operations in Python:</p>
      <pre><code>a = 10
b = 3
print(a + b)  # Addition: 13
print(a - b)  # Subtraction: 7
print(a * b)  # Multiplication: 30
print(a / b)  # Division: 3.333...
print(a // b) # Floor division: 3
print(a % b)  # Modulo: 1
print(a ** b) # Power: 1000</code></pre>
    `,
    starterCode: {
      python: `# Python Basics - Try it yourself!
name = input("What's your name? ")
age = int(input("How old are you? "))

print(f"Hello {name}!")
print(f"You are {age} years old.")
print(f"In 10 years, you'll be {age + 10}!")`,
      c: `// C version
#include <stdio.h>

int main() {
    char name[100];
    int age;

    printf("What's your name? ");
    scanf("%s", name);
    printf("How old are you? ");
    scanf("%d", &age);

    printf("Hello %s!\\n", name);
    printf("You are %d years old.\\n", age);
    printf("In 10 years, you'll be %d!\\n", age + 10);

    return 0;
}`,
      javascript: `// JavaScript version
const readline = require('readline');
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question("What's your name? ", (name) => {
  rl.question("How old are you? ", (age) => {
    console.log(\`Hello \${name}!\`);
    console.log(\`You are \${age} years old.\`);
    console.log(\`In 10 years, you'll be \${parseInt(age) + 10}!\`);
    rl.close();
  });
});`,
      typescript: `// TypeScript version
import * as readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question("What's your name? ", (name: string) => {
  rl.question("How old are you? ", (age: string) => {
    console.log(\`Hello \${name}!\`);
    console.log(\`You are \${age} years old.\`);
    console.log(\`In 10 years, you'll be \${parseInt(age) + 10}!\`);
    rl.close();
  });
});`,
      cpp: `// C++ version
#include <iostream>
#include <string>

int main() {
    std::string name;
    int age;

    std::cout << "What's your name? ";
    std::cin >> name;
    std::cout << "How old are you? ";
    std::cin >> age;

    std::cout << "Hello " << name << "!" << std::endl;
    std::cout << "You are " << age << " years old." << std::endl;
    std::cout << "In 10 years, you'll be " << age + 10 << "!" << std::endl;

    return 0;
}`,
      java: `// Java version
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);

        System.out.print("What's your name? ");
        String name = scanner.nextLine();
        System.out.print("How old are you? ");
        int age = scanner.nextInt();

        System.out.println("Hello " + name + "!");
        System.out.println("You are " + age + " years old.");
        System.out.println("In 10 years, you'll be " + (age + 10) + "!");

        scanner.close();
    }
}`,
    },
    concepts: ['Variables', 'Data Types', 'Print', 'Input', 'Arithmetic Operations'],
    practiceProblems: [
      {
        title: 'Calculate Rectangle Area',
        description: 'Write a program that takes length and width as input and prints the area of a rectangle.',
        starterCode: {
          python: `length = float(input("Length: "))
width = float(input("Width: "))
# TODO: Calculate and print area`,
          c: `// TODO: Calculate rectangle area`,
        },
      },
      {
        title: 'Temperature Converter',
        description: 'Convert Celsius to Fahrenheit: F = C × 9/5 + 32',
        starterCode: {
          python: `celsius = float(input("Celsius: "))
# TODO: Convert to Fahrenheit and print`,
          c: `// TODO: Convert Celsius to Fahrenheit`,
        },
      },
    ],
  },
  'python-control-flow': {
    id: 'control-flow',
    title: 'Control Flow',
    description: 'If/else, loops, conditionals',
    difficulty: 'Beginner',
    content: `
      <h2>Control Flow in Python</h2>
      <p>Control the flow of your program with conditionals and loops.</p>

      <h3>If/Elif/Else</h3>
      <pre><code>age = int(input("Age: "))
if age >= 18:
    print("Adult")
elif age >= 13:
    print("Teenager")
else:
    print("Child")</code></pre>

      <h3>For Loops</h3>
      <pre><code># Loop through a range
for i in range(5):
    print(i)  # 0, 1, 2, 3, 4

# Loop through a list
fruits = ["apple", "banana", "orange"]
for fruit in fruits:
    print(fruit)</code></pre>

      <h3>While Loops</h3>
      <pre><code>count = 0
while count < 5:
    print(count)
    count += 1</code></pre>
    `,
    starterCode: {
      python: `# Control Flow Practice
score = int(input("Enter your score (0-100): "))

if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
elif score >= 60:
    grade = "D"
else:
    grade = "F"

print(f"Your grade: {grade}")`,
      c: `// C version
#include <stdio.h>

int main() {
    int score;
    printf("Enter your score (0-100): ");
    scanf("%d", &score);

    char grade;
    if (score >= 90) grade = 'A';
    else if (score >= 80) grade = 'B';
    else if (score >= 70) grade = 'C';
    else if (score >= 60) grade = 'D';
    else grade = 'F';

    printf("Your grade: %c\\n", grade);
    return 0;
}`,
    },
    concepts: ['If/Else', 'Comparison Operators', 'For Loops', 'While Loops', 'Break/Continue'],
    practiceProblems: [
      {
        title: 'FizzBuzz',
        description: 'Print numbers 1 to N. For multiples of 3 print "Fizz", multiples of 5 print "Buzz", multiples of both print "FizzBuzz".',
        starterCode: {
          python: `n = int(input("N: "))
# TODO: Implement FizzBuzz`,
        },
      },
    ],
  },
  'python-functions': {
    id: 'functions',
    title: 'Functions',
    description: 'Defining, calling, parameters, return',
    difficulty: 'Beginner',
    content: `
      <h2>Functions in Python</h2>
      <p>Functions help you organize and reuse code.</p>

      <h3>Defining Functions</h3>
      <pre><code>def greet(name):
    return f"Hello, {name}!"

print(greet("Yaar"))</code></pre>

      <h3>Parameters and Return Values</h3>
      <pre><code>def add(a, b):
    return a + b

result = add(5, 3)
print(result)  # 8</code></pre>

      <h3>Default Parameters</h3>
      <pre><code>def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

print(greet("Yaar"))        # Hello, Yaar!
print(greet("Yaar", "Hi"))  # Hi, Yaar!</code></pre>
    `,
    starterCode: {
      python: `# Functions Practice
def calculate_area(length, width):
    # TODO: Calculate and return rectangle area
    pass

def is_even(number):
    # TODO: Return True if even, False if odd
    pass

# Test your functions
print(calculate_area(5, 3))  # Should print 15
print(is_even(4))            # Should print True
print(is_even(7))            # Should print False`,
    },
    concepts: ['Function Definition', 'Parameters', 'Return Values', 'Default Parameters', 'Scope'],
    practiceProblems: [],
  },
  'python-data-structures': {
    id: 'data-structures',
    title: 'Data Structures',
    description: 'Lists, tuples, dicts, sets',
    difficulty: 'Intermediate',
    content: `
      <h2>Data Structures in Python</h2>
      <p>Python provides powerful built-in data structures for organizing and manipulating data.</p>

      <h3>Lists</h3>
      <p>Ordered, mutable collections:</p>
      <pre><code>fruits = ["apple", "banana", "orange"]
fruits.append("grape")
fruits[0] = "mango"
print(fruits[0])  # mango
print(len(fruits))  # 4</code></pre>

      <h3>Tuples</h3>
      <p>Ordered, immutable collections:</p>
      <pre><code>coordinates = (10, 20)
x, y = coordinates  # Unpacking
print(x, y)  # 10 20</code></pre>

      <h3>Dictionaries</h3>
      <p>Key-value pairs:</p>
      <pre><code>student = {"name": "Yaar", "age": 25, "course": "Python"}
student["age"] = 26
print(student["name"])  # Yaar
print(student.get("grade", "N/A"))  # N/A</code></pre>

      <h3>Sets</h3>
      <p>Unordered collections of unique elements:</p>
      <pre><code>unique_numbers = {1, 2, 2, 3, 3, 3}
print(unique_numbers)  # {1, 2, 3}
unique_numbers.add(4)</code></pre>
    `,
    starterCode: {
      python: `# Data Structures Practice
# TODO: Create a list of your favorite fruits
fruits = []

# TODO: Add 3 fruits to the list

# TODO: Create a dictionary with your info
profile = {}

# TODO: Add name, age, and favorite language to profile

# TODO: Create a set of unique numbers from 1-10 with duplicates
numbers = set()

print("Fruits:", fruits)
print("Profile:", profile)
print("Unique numbers:", numbers)`,
    },
    concepts: ['Lists', 'Tuples', 'Dictionaries', 'Sets', 'List/Dict Comprehensions'],
    practiceProblems: [
      {
        title: 'Remove Duplicates',
        description: 'Given a list of numbers, return a new list with duplicates removed while preserving order.',
        starterCode: {
          python: `def remove_duplicates(nums):
    # TODO: Remove duplicates while preserving order
    pass

# Test
print(remove_duplicates([1, 2, 2, 3, 1, 4]))  # [1, 2, 3, 4]`,
        },
      },
      {
        title: 'Word Frequency Counter',
        description: 'Count the frequency of each word in a sentence.',
        starterCode: {
          python: `def word_frequency(sentence):
    # TODO: Count word frequencies
    pass

# Test
print(word_frequency("hello world hello"))  # {"hello": 2, "world": 1}`,
        },
      },
    ],
  },
  'python-oop': {
    id: 'oop',
    title: 'OOP in Python',
    description: 'Classes, inheritance, magic methods',
    difficulty: 'Intermediate',
    content: `
      <h2>Object-Oriented Programming in Python</h2>
      <p>Organize code into reusable, modular classes with encapsulation, inheritance, and polymorphism.</p>

      <h3>Classes and Objects</h3>
      <pre><code>class Dog:
    def __init__(self, name, breed):
        self.name = name
        self.breed = breed

    def bark(self):
        return f"{self.name} says Woof!"

my_dog = Dog("Buddy", "Golden Retriever")
print(my_dog.bark())  # Buddy says Woof!</code></pre>

      <h3>Inheritance</h3>
      <pre><code>class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        pass

class Cat(Animal):
    def speak(self):
        return f"{self.name} says Meow!"

class Dog(Animal):
    def speak(self):
        return f"{self.name} says Woof!"

cat = Cat("Whiskers")
dog = Dog("Buddy")
print(cat.speak())  # Whiskers says Meow!
print(dog.speak())  # Buddy says Woof!</code></pre>

      <h3>Magic Methods</h3>
      <pre><code>class Vector:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __add__(self, other):
        return Vector(self.x + other.x, self.y + other.y)

    def __str__(self):
        return f"Vector({self.x}, {self.y})"

v1 = Vector(1, 2)
v2 = Vector(3, 4)
print(v1 + v2)  # Vector(4, 6)</code></pre>
    `,
    starterCode: {
      python: `# OOP Practice
# TODO: Create a BankAccount class
class BankAccount:
    def __init__(self, owner, balance=0):
        # TODO: Initialize owner and balance
        pass

    def deposit(self, amount):
        # TODO: Add amount to balance
        pass

    def withdraw(self, amount):
        # TODO: Subtract amount if sufficient funds
        pass

    def __str__(self):
        # TODO: Return string representation
        pass

# Test
account = BankAccount("Yaar", 1000)
account.deposit(500)
account.withdraw(200)
print(account)`,
    },
    concepts: ['Classes', 'Inheritance', 'Encapsulation', 'Polymorphism', 'Magic Methods'],
    practiceProblems: [
      {
        title: 'Shape Hierarchy',
        description: 'Create a base Shape class with area() method, then create Circle and Rectangle subclasses.',
        starterCode: {
          python: `import math

class Shape:
    def area(self):
        raise NotImplementedError

class Circle(Shape):
    def __init__(self, radius):
        self.radius = radius

    def area(self):
        # TODO: Calculate circle area
        pass

class Rectangle(Shape):
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        # TODO: Calculate rectangle area
        pass

# Test
shapes = [Circle(5), Rectangle(4, 6)]
for shape in shapes:
    print(f"{shape.__class__.__name__}: {shape.area()}")`,
        },
      },
    ],
  },
};

export default function LessonPage() {
  const params = useParams();
  const router = useRouter();
  const category = params.category as string;
  const lessonId = params.lesson as string;

  const [language, setLanguage] = useState<LanguageId>('python');
  const [code, setCode] = useState('');
  const [output, setOutput] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [running, setRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<'learn' | 'practice' | 'chat'>('learn');

  const { setCodeContext, setMode, addMessage, recordArenaAttempt } = useYaarStore();

  const lessonKey = `${category}-${lessonId}`;
  const lesson = lessonContents[lessonKey];

  useEffect(() => {
    const starterCode = lesson?.starterCode[language] || '';
    setCode(starterCode);
  }, [language, lesson]);

  const handleCodeChange = useCallback((newCode: string) => {
    setCode(newCode);
  }, []);

  const handleRun = useCallback(async () => {
    if (running) return;
    setRunning(true);
    setOutput('');
    setError('');

    try {
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language }),
      });

      const data = await response.json();
      if (data.output) setOutput(data.output);
      if (data.error) setError(data.error);
    } catch (err) {
      setError('Execution failed: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setRunning(false);
    }
  }, [code, language, running]);

  const handleFormat = useCallback(() => {
    // Monaco auto-formats on Shift+Alt+F
  }, []);

  const handleClear = useCallback(() => {
    const starterCode = lesson?.starterCode[language] || DEFAULT_CODE[language] || '';
    setCode(starterCode);
    setOutput(undefined);
    setError(undefined);
  }, [language, lesson]);

  const handleLanguageChange = useCallback((newLang: LanguageId) => {
    setLanguage(newLang);
  }, []);

  if (!lesson) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">Lesson Not Found</h1>
          <p className="text-muted-foreground mb-4">The lesson "{lessonKey}" does not exist.</p>
          <Link href="/learn" className="text-primary hover:underline">Back to Learn</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur-sm sticky top-0 z-30">
        <div className="mx-auto max-w-full px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Link
                href="/learn"
                className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                aria-label="Back to Learn"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">{lesson.difficulty}</p>
                <h1 className="font-bold text-lg truncate max-w-md">{lesson.title}</h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className={cn(
                'px-2 py-0.5 rounded text-xs font-medium border',
                lesson.difficulty === 'Beginner' && 'bg-green-500/20 text-green-400 border-green-500/30',
                lesson.difficulty === 'Intermediate' && 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
                lesson.difficulty === 'Advanced' && 'bg-red-500/20 text-red-400 border-red-500/30',
              )}>
                {lesson.difficulty}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Panel - Lesson Content */}
        <aside className="w-full lg:w-1/2 border-r bg-background overflow-y-auto hidden lg:block">
          <div className="p-6 space-y-6 max-h-[calc(100vh-3.5rem)]">
            {/* Lesson Content */}
            <section>
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <div dangerouslySetInnerHTML={{ __html: lesson.content }} />
              </div>
            </section>

            {/* Key Concepts */}
            <section>
              <h2 className="text-lg font-semibold mb-3">Key Concepts</h2>
              <div className="flex flex-wrap gap-2">
                {lesson.concepts.map((concept) => (
                  <span key={concept} className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                    {concept}
                  </span>
                ))}
              </div>
            </section>

            {/* Practice Problems */}
            {lesson.practiceProblems.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold mb-3">Practice Problems</h2>
                <div className="space-y-3">
                  {lesson.practiceProblems.map((problem, index) => (
                    <div key={index} className="p-4 bg-muted/50 rounded-lg border">
                      <h3 className="font-medium mb-1">{problem.title}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{problem.description}</p>
                      <button
                        onClick={() => {
                          const starter = problem.starterCode[language] || '';
                          setCode(starter);
                          setActiveTab('practice');
                        }}
                        className="text-sm text-primary hover:underline"
                      >
                        Try this problem →
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Code Yaar Assistance */}
            <section>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <span className="text-lg">🤝</span>
                Code Yaar Assistance
              </h2>
              <div className="bg-muted/50 rounded-xl p-4">
                <p className="text-sm text-muted-foreground mb-4">
                  Ask Code Yaar for help with this lesson. Select a mode:
                </p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                  {[
                    { id: 'hint', label: '💡 Hint', desc: 'Progressive hints' },
                    { id: 'explain', label: '💡 Explain', desc: 'Concepts explained' },
                    { id: 'debug', label: '🐛 Debug', desc: 'Fix your code' },
                    { id: 'complexity', label: '⚡ Complexity', desc: 'Time & space' },
                    { id: 'review', label: '✨ Review', desc: 'Improve solution' },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      onClick={() => {
                        setMode(mode.id as any);
                        setActiveTab('chat');
                        addMessage({
                          role: 'user',
                          content: `[Switched to ${mode.label} mode]`,
                          mode: mode.id as any,
                          codeContext: {
                            code,
                            language,
                            selectedText: undefined,
                            fileName: `${lesson.id}.${language}`,
                          },
                        });
                      }}
                      className="text-left p-3 rounded-lg bg-background border hover:border-primary/50 transition-colors"
                    >
                      <div className="font-medium text-sm">{mode.label}</div>
                      <div className="text-xs text-muted-foreground">{mode.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </aside>

        {/* Right Panel - Practice Editor + Chat */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Tabs */}
          <div className="flex border-b bg-muted/30">
            <button
              onClick={() => setActiveTab('learn')}
              className={cn(
                'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
                activeTab === 'learn'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              Learn
            </button>
            <button
              onClick={() => setActiveTab('practice')}
              className={cn(
                'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
                activeTab === 'practice'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              Practice
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={cn(
                'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
                activeTab === 'chat'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              Code Yaar
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 flex min-h-0">
            {activeTab === 'learn' && (
              <div className="flex-1 p-6 overflow-y-auto">
                <div className="max-w-2xl mx-auto">
                  <div className="text-center py-12 text-muted-foreground">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-2xl">📚</span>
                    </div>
                    <h2 className="text-xl font-semibold mb-2">Read the lesson on the left</h2>
                    <p>Use the practice tab to write and test code as you learn.</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'practice' && (
              <div className="flex-1 flex flex-col min-w-0">
                {/* Editor Toolbar */}
                <EditorToolbar
                  language={language}
                  onLanguageChange={handleLanguageChange}
                  onRun={handleRun}
                  onFormat={handleFormat}
                  onClear={handleClear}
                  running={running}
                />

                {/* Editor + Output Split */}
                <div className="flex-1 flex flex-col min-h-0">
                  {/* Code Editor */}
                  <div className="flex-1 min-w-0 border-b">
                    <CodeEditor
                      language={language}
                      initialCode={code}
                      onCodeChange={handleCodeChange}
                      height="100%"
                    />
                  </div>

                  {/* Output Panel */}
                  <OutputPanel output={output} error={error} className="border-t h-48 flex-shrink-0" />
                </div>
              </div>
            )}

            {activeTab === 'chat' && (
              <div className="flex-1 min-w-0 border-l bg-muted/20">
                <YaarChat />
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}