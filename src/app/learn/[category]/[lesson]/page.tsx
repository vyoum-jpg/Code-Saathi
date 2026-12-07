'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { CodeEditor, EditorToolbar, OutputPanel } from '@/components/Editor/CodeEditor';
import { YaarChat } from '@/components/Yaar/YaarChat';
import { useYaarStore } from '@/lib/yaar/store';
import { DEFAULT_CODE } from '@/lib/languages';
import type { LanguageId } from '@/lib/languages';
import { useAuth } from '@/lib/auth/AuthContext';
import { getSupabaseClient } from '@/lib/supabase/client';
import { learnPracticeExercises, LEARN_PRACTICE_EXERCISE_KEYS } from '@/lib/learn/practice-exercises';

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
  'python-basics': {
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
  'control-flow': {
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
  'functions': {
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
    practiceProblems: [
      {
        title: 'Add Two Numbers with a Function',
        description: 'Read two integers, implement add(a, b), and print the returned sum.',
        starterCode: {
          python: 'a, b = map(int, input().split())\ndef add(a, b):\n    # TODO: return the sum of a and b\n    return 0\n\nprint(add(a, b))',
        },
      },
    ],
  },
  'data-structures': {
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
  'oop': {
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


const additionalLessonContents: Record<string, LessonContent> = {
  'dsa-arrays': {
    id: 'arrays', title: 'Arrays & Strings', description: 'Traversal, two pointers, sliding windows', difficulty: 'Beginner',
    content: '<h2>Arrays & Strings</h2><p>Arrays store ordered values and allow constant-time access by index. Strings are sequences of characters. Most array problems begin with a traversal, then add a pattern such as two pointers or a sliding window.</p><h3>Core patterns</h3><p><strong>Traversal:</strong> visit each element once. <strong>Two pointers:</strong> move two indexes through a sequence, often from opposite ends. <strong>Sliding window:</strong> maintain a moving range to process contiguous elements efficiently.</p><h3>Complexity</h3><p>A single traversal is usually O(n). Sorting is usually O(n log n). A sliding-window solution can often reduce a nested-loop O(n²) solution to O(n).</p>',
    starterCode: { python: 'numbers = [2, 7, 11, 15]\ntarget = 9\n\n# Find two indices whose values add up to target\nseen = {}\nfor index, value in enumerate(numbers):\n    complement = target - value\n    if complement in seen:\n        print(seen[complement], index)\n        break\n    seen[value] = index' },
    concepts: ['Indexing', 'Traversal', 'Two Pointers', 'Sliding Window', 'Hash Maps'],
    practiceProblems: [{ title: 'Maximum pair sum', description: 'Given a list, find the largest sum of two distinct elements.', starterCode: { python: 'numbers = [4, 1, 9, 7, 3]\n# Find and print the maximum pair sum' } }],
  },
  'dsa-linked-lists': {
    id: 'linked-lists', title: 'Linked Lists', description: 'Nodes, pointers, traversal and cycle detection', difficulty: 'Intermediate',
    content: '<h2>Linked Lists</h2><p>A linked list is made of nodes. Each node stores a value and a reference to the next node. Unlike arrays, nodes do not need contiguous memory, but accessing the element at index k requires traversal.</p><h3>Operations</h3><p>Insertion at the head is O(1). Searching and accessing by position are O(n). Deleting a known node is efficient when you already have its predecessor.</p><h3>Fast and slow pointers</h3><p>Move one pointer by one node and another by two nodes. If a cycle exists, the pointers eventually meet. This is Floyd’s cycle detection algorithm.</p>',
    starterCode: { python: 'class Node:\n    def __init__(self, value):\n        self.value = value\n        self.next = None\n\nhead = Node(10)\nhead.next = Node(20)\nhead.next.next = Node(30)\n\ncurrent = head\nwhile current:\n    print(current.value)\n    current = current.next' },
    concepts: ['Node', 'Head and Tail', 'Insertion', 'Deletion', 'Floyd Cycle Detection'],
    practiceProblems: [{ title: 'Count nodes', description: 'Traverse a linked list and return the number of nodes.', starterCode: { python: '# Implement count_nodes(head)\ndef count_nodes(head):\n    count = 0\n    current = head\n    # TODO: traverse the list\n    return count' } }],
  },
  'dsa-stacks-queues': {
    id: 'stacks-queues', title: 'Stacks & Queues', description: 'LIFO, FIFO and common applications', difficulty: 'Intermediate',
    content: '<h2>Stacks & Queues</h2><p>A stack follows LIFO: last in, first out. A queue follows FIFO: first in, first out. Both are abstract data types used to control the order in which work is processed.</p><h3>Applications</h3><p>Stacks are useful for undo operations, expression parsing, recursion simulation and balanced brackets. Queues are useful for scheduling, breadth-first search and producer-consumer workflows.</p><h3>Complexity</h3><p>Push/pop and enqueue/dequeue should be O(1) with an appropriate implementation.</p>',
    starterCode: { python: 'def is_balanced(text):\n    pairs = {\")\": \"(\", \"]\": \"[\", \"}\": \"{\"}\n    stack = []\n    for char in text:\n        if char in \"([{\":\n            stack.append(char)\n        elif char in pairs:\n            if not stack or stack.pop() != pairs[char]:\n                return False\n    return not stack\n\nprint(is_balanced(\"{[()] }\"))' },
    concepts: ['LIFO', 'FIFO', 'Push and Pop', 'Enqueue and Dequeue', 'Monotonic Stack'],
    practiceProblems: [{ title: 'Valid parentheses', description: 'Use a stack to check whether brackets are correctly nested.', starterCode: { python: 'def is_valid(text):\n    stack = []\n    # TODO: validate (), [] and {}\n    return not stack\n\nprint(is_valid(\"([])\"))' } }],
  },
  'dsa-trees': {
    id: 'trees', title: 'Trees & BST', description: 'Tree traversal, binary search trees and heaps', difficulty: 'Intermediate',
    content: '<h2>Trees & Binary Search Trees</h2><p>A tree is a hierarchical structure of nodes. A binary tree gives each node at most two children. In a binary search tree, values in the left subtree are smaller and values in the right subtree are larger than the node.</p><h3>Traversals</h3><p>Preorder visits node-left-right, inorder visits left-node-right, and postorder visits left-right-node. Inorder traversal of a BST produces sorted values.</p><h3>Complexity</h3><p>Search, insert and delete are O(h), where h is tree height. A balanced tree has O(log n) height; a skewed tree can degrade to O(n).</p>',
    starterCode: { python: 'class Node:\n    def __init__(self, value):\n        self.value = value\n        self.left = None\n        self.right = None\n\ndef inorder(node):\n    if node is None:\n        return\n    inorder(node.left)\n    print(node.value)\n    inorder(node.right)\n\nroot = Node(8)\nroot.left = Node(3)\nroot.right = Node(10)\ninorder(root)' },
    concepts: ['Root and Leaf', 'Height', 'Preorder', 'Inorder', 'Postorder', 'BST'],
    practiceProblems: [{ title: 'Tree height', description: 'Write a recursive function that returns the maximum number of nodes on a root-to-leaf path.', starterCode: { python: 'def height(node):\n    if node is None:\n        return 0\n    # TODO: return 1 + max(left height, right height)\n    return 0' } }],
  },
  'dsa-graphs': {
    id: 'graphs', title: 'Graphs', description: 'BFS, DFS, shortest paths and spanning trees', difficulty: 'Advanced',
    content: '<h2>Graphs</h2><p>A graph contains vertices and edges. It can be directed or undirected, weighted or unweighted. An adjacency list stores each vertex’s neighbours and is usually space-efficient for sparse graphs.</p><h3>BFS and DFS</h3><p>Breadth-first search uses a queue and explores level by level. Depth-first search uses recursion or an explicit stack to explore as far as possible before backtracking.</p><h3>Weighted graphs</h3><p>Dijkstra’s algorithm finds shortest paths with non-negative edge weights. Minimum spanning tree algorithms such as Prim’s and Kruskal’s connect all vertices with minimum total edge weight.</p>',
    starterCode: { python: 'from collections import deque\n\ngraph = {\"A\": [\"B\", \"C\"], \"B\": [\"A\", \"D\"], \"C\": [\"A\"], \"D\": [\"B\"]}\n\ndef bfs(start):\n    visited = {start}\n    queue = deque([start])\n    while queue:\n        node = queue.popleft()\n        print(node)\n        for neighbour in graph[node]:\n            if neighbour not in visited:\n                visited.add(neighbour)\n                queue.append(neighbour)\n\nbfs(\"A\")' },
    concepts: ['Vertices', 'Edges', 'Adjacency List', 'BFS', 'DFS', 'Dijkstra', 'MST'],
    practiceProblems: [{ title: 'Count connected nodes', description: 'Use DFS or BFS to count how many vertices are reachable from a start vertex.', starterCode: { python: 'def reachable_count(graph, start):\n    visited = set()\n    # TODO: traverse from start\n    return len(visited)' } }],
  },
  'dsa-dynamic-programming': {
    id: 'dynamic-programming', title: 'Dynamic Programming', description: 'Memoization, tabulation and overlapping subproblems', difficulty: 'Advanced',
    content: '<h2>Dynamic Programming</h2><p>Dynamic programming (DP) solves problems by combining solutions to smaller subproblems. It is useful when subproblems overlap and the problem has optimal substructure.</p><h3>Two approaches</h3><p>Memoization is top-down: use recursion and cache computed results. Tabulation is bottom-up: fill a table from base cases toward the final answer.</p><h3>Design checklist</h3><p>Define the state, write the transition, identify base cases, choose an evaluation order, and determine the answer location. Then analyze the number of states and work per state.</p>',
    starterCode: { python: 'def fibonacci(n):\n    if n <= 1:\n        return n\n    dp = [0] * (n + 1)\n    dp[1] = 1\n    for i in range(2, n + 1):\n        dp[i] = dp[i - 1] + dp[i - 2]\n    return dp[n]\n\nprint(fibonacci(10))' },
    concepts: ['State', 'Transition', 'Base Case', 'Memoization', 'Tabulation', 'Optimal Substructure'],
    practiceProblems: [{ title: 'Climbing stairs', description: 'Count the ways to reach step n when you can climb one or two steps at a time.', starterCode: { python: 'def climb_stairs(n):\n    # TODO: implement a DP solution\n    return 0\n\nprint(climb_stairs(5))' } }],
  },
  'web-html-css': {
    id: 'html-css', title: 'HTML & CSS', description: 'Semantic HTML, layout and responsive styling', difficulty: 'Beginner',
    content: '<h2>HTML & CSS</h2><p>HTML describes the structure and meaning of a page. Use semantic elements such as header, nav, main, section, article and footer. CSS controls presentation: typography, spacing, color, layout and responsive behaviour.</p><h3>Layout</h3><p>Flexbox is suited to one-dimensional alignment. CSS Grid is suited to two-dimensional layouts. Use responsive breakpoints and flexible units so content adapts to small screens.</p><h3>Accessibility</h3><p>Associate labels with form controls, provide meaningful alt text, maintain contrast, and preserve keyboard focus indicators.</p><p>The editor below is configured for JavaScript execution; use it for small logic exercises while using the examples above to study HTML and CSS syntax.</p>',
    starterCode: { javascript: 'const profile = {\n  name: \"Code Sathi\",\n  role: \"Learning platform\",\n  theme: \"dark\"\n};\n\n// Practice: build a data model for a responsive profile card.\nconsole.log(profile);' },
    concepts: ['Semantic HTML', 'Forms', 'Flexbox', 'CSS Grid', 'Media Queries', 'Accessibility'],
    practiceProblems: [{ title: 'Responsive card data', description: 'Create an object containing the title, description and action label for a card, then print each field.', starterCode: { javascript: 'const card = {\n  title: \"My first card\",\n  description: \"A responsive component\",\n  action: \"Learn more\"\n};\n// TODO: print each property' } }],
  },
  'web-javascript': {
    id: 'javascript', title: 'JavaScript Fundamentals', description: 'ES6+, functions, arrays, DOM and async', difficulty: 'Beginner',
    content: '<h2>JavaScript Fundamentals</h2><p>JavaScript is a dynamic language used in browsers and on servers. Modern JavaScript uses const and let, arrow functions, template literals, destructuring, modules and array methods.</p><h3>Asynchronous JavaScript</h3><p>Promises represent work that may finish later. async/await provides readable syntax for promise-based code. Always handle rejected promises with try/catch.</p><h3>DOM</h3><p>In a browser, the Document Object Model represents the page as nodes. Query elements, update text and attributes, and register event listeners. Avoid inserting untrusted strings with innerHTML.</p>',
    starterCode: { javascript: 'const scores = [72, 91, 84, 65, 98];\nconst passing = scores.filter(score => score >= 70);\nconst average = scores.reduce((sum, score) => sum + score, 0) / scores.length;\n\nconsole.log(\"Passing:\", passing);\nconsole.log(\"Average:\", average);' },
    concepts: ['const and let', 'Arrow Functions', 'Array Methods', 'Promises', 'async/await', 'DOM Events'],
    practiceProblems: [{ title: 'Filter passing scores', description: 'Return only scores greater than or equal to 40 and calculate their average.', starterCode: { javascript: 'const scores = [28, 55, 72, 39, 91];\n// TODO: filter passing scores and calculate the average' } }],
  },
  'web-react': {
    id: 'react', title: 'React', description: 'Components, props, state, effects and composition', difficulty: 'Intermediate',
    content: '<h2>React</h2><p>React builds interfaces from reusable components. Props pass data from parent to child. State stores values that change over time and trigger re-renders.</p><h3>Hooks</h3><p>useState manages local state. useEffect synchronizes a component with external systems and must declare reactive dependencies. useMemo and useCallback are performance tools, not defaults for every value or function.</p><h3>Good practices</h3><p>Keep components focused, use stable keys for lists, avoid mutating state, and lift state only when multiple components need to share it.</p>',
    starterCode: { javascript: 'function Counter(initialValue = 0) {\n  let count = initialValue;\n  return {\n    increment() { count += 1; return count; },\n    value() { return count; }\n  };\n}\n\nconst counter = Counter();\nconsole.log(counter.increment());\nconsole.log(counter.increment());' },
    concepts: ['Components', 'Props', 'State', 'useEffect', 'useMemo', 'Keys'],
    practiceProblems: [{ title: 'Model a counter', description: 'Create a counter model with increment, decrement and reset methods.', starterCode: { javascript: 'function createCounter() {\n  let count = 0;\n  return {\n    // TODO: increment, decrement, reset and getValue\n  };\n}' } }],
  },
  'web-nextjs': {
    id: 'nextjs', title: 'Next.js', description: 'App Router, rendering, routes and API handlers', difficulty: 'Intermediate',
    content: '<h2>Next.js</h2><p>Next.js is a React framework. The App Router maps folders and files under app to routes. page files render route content, layout files share UI, and route handlers implement HTTP endpoints.</p><h3>Rendering</h3><p>Server Components render on the server by default. Add the use client directive when a component needs state, effects, event handlers or browser APIs. Keep secrets and privileged API calls on the server.</p><h3>Navigation and loading</h3><p>Use Link for client navigation, loading files for route-level loading UI, error boundaries for recoverable errors, and not-found handling for missing resources.</p>',
    starterCode: { javascript: 'const routeExamples = [\n  { file: \"app/page.tsx\", route: \"/\" },\n  { file: \"app/learn/page.tsx\", route: \"/learn\" },\n  { file: \"app/api/chat/route.ts\", route: \"/api/chat\" }\n];\n\nfor (const route of routeExamples) {\n  console.log(`${route.route} -> ${route.file}`);\n}' },
    concepts: ['App Router', 'Server Components', 'Client Components', 'Layouts', 'Route Handlers', 'Suspense'],
    practiceProblems: [{ title: 'Map routes', description: 'Create a route table and print the path for each page file.', starterCode: { javascript: 'const pages = [\"app/page.tsx\", \"app/about/page.tsx\"];\n// TODO: convert each file path into a route' } }],
  },
  'projects-calculator': {
    id: 'calculator', title: 'Build a Calculator', description: 'Input handling, operations and validation', difficulty: 'Beginner',
    content: '<h2>Build a Calculator</h2><p>A calculator project combines input parsing, state, arithmetic operations and validation. Separate the calculation logic from the user interface so it can be tested independently.</p><h3>Implementation plan</h3><p>Represent the current value, pending operator and previous value. Validate division by zero and malformed input. Add tests for each operation and edge cases such as decimals and negative values.</p>',
    starterCode: { python: 'def calculate(a, operator, b):\n    if operator == \"+\": return a + b\n    if operator == \"-\": return a - b\n    if operator == \"*\": return a * b\n    if operator == \"/\":\n        if b == 0:\n            raise ValueError(\"Cannot divide by zero\")\n        return a / b\n    raise ValueError(\"Unknown operator\")\n\nprint(calculate(12, \"+\", 8))' },
    concepts: ['Input Validation', 'Functions', 'State', 'Arithmetic', 'Edge Cases', 'Testing'],
    practiceProblems: [{ title: 'Add exponent support', description: 'Extend the calculator to support the ** operator.', starterCode: { python: 'def calculate(a, operator, b):\n    # TODO: add +, -, *, / and **\n    pass' } }],
  },
  'projects-todo': {
    id: 'todo', title: 'Todo App', description: 'CRUD operations and persistent data', difficulty: 'Intermediate',
    content: '<h2>Build a Todo App</h2><p>A todo app teaches CRUD: create, read, update and delete. Each task should have a stable ID, title and completion state.</p><h3>Data flow</h3><p>Keep the task list as the source of truth. Add tasks with unique IDs, update a task by ID, and remove tasks without mutating the original array. Persist data only after validating the stored shape.</p>',
    starterCode: { python: 'tasks = []\n\ndef add_task(title):\n    tasks.append({\"id\": len(tasks) + 1, \"title\": title, \"completed\": False})\n\ndef complete_task(task_id):\n    for task in tasks:\n        if task[\"id\"] == task_id:\n            task[\"completed\"] = True\n            return True\n    return False\n\nadd_task(\"Study arrays\")\ncomplete_task(1)\nprint(tasks)' },
    concepts: ['CRUD', 'Stable IDs', 'State Updates', 'Filtering', 'Persistence', 'Validation'],
    practiceProblems: [{ title: 'Add task deletion', description: 'Implement a function that removes a task by ID and reports whether it existed.', starterCode: { python: 'def delete_task(tasks, task_id):\n    # TODO: return a list without the matching task\n    return tasks' } }],
  },
  'projects-weather': {
    id: 'weather', title: 'Weather Dashboard', description: 'API requests, JSON and error states', difficulty: 'Intermediate',
    content: '<h2>Weather Dashboard</h2><p>A weather dashboard fetches data from an external API and displays a useful summary. The main skills are HTTP requests, JSON parsing, loading states, error handling and units.</p><h3>Reliable API usage</h3><p>Check response.ok before parsing data, handle network failures, validate fields, and avoid exposing private API keys in browser code. Use a server route when a provider requires a secret key.</p>',
    starterCode: { python: 'weather = {"city": "Jammu", "temperature_c": 24, "humidity": 55, "condition": "Clear"}\nprint(weather["city"], weather["temperature_c"])' },
    concepts: ['HTTP', 'JSON', 'API Keys', 'Loading State', 'Error Handling', 'Units'],
    practiceProblems: [{ title: 'Convert temperature', description: 'Convert Celsius to Fahrenheit and format a weather summary.', starterCode: { python: 'def to_fahrenheit(celsius):\n    # TODO: convert Celsius to Fahrenheit\n    return 0\n\nprint(to_fahrenheit(25))' } }],
  },
  'projects-chat-app': {
    id: 'chat-app', title: 'Real-time Chat', description: 'Messages, rooms, identity and live updates', difficulty: 'Advanced',
    content: '<h2>Real-time Chat</h2><p>A chat application needs users, rooms, messages and real-time delivery. Model messages with an ID, room ID, sender ID, content and timestamp.</p><h3>Architecture</h3><p>Authenticate users, authorize room membership, validate message length, persist messages, and broadcast updates. Handle reconnects by loading messages after the last known timestamp or cursor.</p><h3>Safety</h3><p>Never trust client-supplied sender IDs. Derive identity from the authenticated session, enforce room access on the server, and render message content as text or sanitized Markdown.</p>',
    starterCode: { python: 'from datetime import datetime, timezone\n\nmessages = []\n\ndef send_message(room_id, sender_id, text):\n    if not text.strip() or len(text) > 2000:\n        raise ValueError(\"Message must contain 1-2000 characters\")\n    message = {\n        \"room_id\": room_id,\n        \"sender_id\": sender_id,\n        \"text\": text,\n        \"created_at\": datetime.now(timezone.utc).isoformat()\n    }\n    messages.append(message)\n    return message\n\nprint(send_message(\"general\", \"user-1\", \"Hello!\"))' },
    concepts: ['WebSockets', 'Rooms', 'Authentication', 'Authorization', 'Message History', 'Reconnects'],
    practiceProblems: [{ title: 'Validate chat messages', description: 'Reject empty messages and messages longer than 2000 characters.', starterCode: { python: 'def validate_message(text):\n    # TODO: return True only for 1-2000 non-whitespace characters\n    return False' } }],
  },
};

type PracticeTestCase = { input: string; expectedOutput: string; description: string };

// Learn verification is intentionally local to the lesson exercise: it never writes Arena or lesson progress.
type PracticeVerificationResult = { input: string; expected: string; actual: string; passed: boolean; status: string; description?: string };

export default function LessonPage() {
  const params = useParams();
  const category = params.category as string;
  const lessonId = params.lesson as string;

  const [language, setLanguage] = useState<LanguageId>(category === 'web' ? 'javascript' : 'python');
  const [code, setCode] = useState('');
  const [output, setOutput] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [running, setRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<'learn' | 'practice' | 'chat'>('practice');
  const [activePracticeIndex, setActivePracticeIndex] = useState<number | null>(0);
  const [verificationResults, setVerificationResults] = useState<PracticeVerificationResult[] | null>(null);
  const [customInput, setCustomInput] = useState('Code Saathi\n19\n');
  const [useCustomInput, setUseCustomInput] = useState(true);

  const { setMode, addMessage, completeLesson, progress, setCodeContext } = useYaarStore();
  const progressSyncStatus = useYaarStore((state) => state.progressSyncStatus);
  const progressSyncError = useYaarStore((state) => state.progressSyncError);
  const { user, loading: authLoading } = useAuth();
  const [savingCompletion, setSavingCompletion] = useState(false);
  const [completionError, setCompletionError] = useState<string | null>(null);

  const lessonKey = `${category}-${lessonId}`;
  const lesson = lessonContents[lessonKey] ?? lessonContents[lessonId] ?? additionalLessonContents[lessonKey];
  const selectedPracticeKey = activePracticeIndex === null ? null : `${lessonKey}:${activePracticeIndex}`;
  const selectedPracticeConfig = selectedPracticeKey ? learnPracticeExercises[selectedPracticeKey] : undefined;
  const selectedPractice = activePracticeIndex === null ? null : lesson?.practiceProblems[activePracticeIndex] ?? null;
  const selectedPracticeHasVerifier = Boolean(selectedPracticeKey && LEARN_PRACTICE_EXERCISE_KEYS.includes(selectedPracticeKey));

  useEffect(() => {
    if (!lesson) return;
    setCodeContext((prev) => ({
      ...(prev ?? { code, language }),
      pageType: 'learn',
      pageTitle: 'Learn',
      pageDescription: lesson.description,
      lessonTitle: lesson.title,
      exerciseTitle: selectedPractice?.title || undefined,
      route: `/learn/${category}/${lessonKey}`,
      language,
      code,
      errorMessage: error || (output ? `Program output:\n${output}` : undefined),
    }));
    return () => setCodeContext(null);
  }, [lesson, category, lessonKey, selectedPractice?.title, language, error, output, activeTab, setCodeContext]);

  useEffect(() => {
    setLanguage(category === 'web' ? 'javascript' : 'python');
  }, [category]);

  useEffect(() => {
    const starterCode = selectedPracticeConfig?.starterCode[language] || selectedPractice?.starterCode[language] || lesson?.starterCode[language] || '';
    setCode(starterCode);
    setVerificationResults(null);
  }, [activePracticeIndex, language, lesson, selectedPractice, selectedPracticeConfig]);

  useEffect(() => {
    setActivePracticeIndex(lesson?.practiceProblems.length ? 0 : null);
    setVerificationResults(null);
    // Provide usable sample stdin for the introductory input() lesson.
    setCustomInput(lessonKey === 'python-basics' ? 'Code Saathi\n19\n' : '');
    setUseCustomInput(lessonKey === 'python-basics');
  }, [lessonKey, lesson?.practiceProblems.length]);

  const handleMarkComplete = useCallback(async () => {
    if (savingCompletion || progress[lessonKey]?.completed) return;
    setCompletionError(null);

    if (authLoading) return;
    if (!user) {
      setCompletionError('Sign in to save your lesson completion.');
      return;
    }

    setSavingCompletion(true);
    try {
      const supabase = getSupabaseClient();
      const { data: { user: sessionUser }, error: sessionError } = await supabase.auth.getUser();
      if (sessionError) throw new Error(sessionError.message);
      if (!sessionUser || sessionUser.id !== user.id) {
        throw new Error('Your sign-in session could not be verified. Please sign in again.');
      }

      // Save first; only show the lesson as completed after Supabase confirms the row.
      const { data: savedRow, error: saveError } = await supabase
        .from('user_lesson_progress')
        .upsert({
          user_id: sessionUser.id,
          lesson_id: lessonKey,
          completed: true,
          xp_earned: 0,
          completed_at: new Date().toISOString(),
          code_submissions: progress[lessonKey]?.codeSubmissions || [],
        }, { onConflict: 'user_id,lesson_id' })
        .select('lesson_id, completed, completed_at')
        .single();

      if (saveError) throw new Error(saveError.message);
      if (!savedRow || savedRow.lesson_id !== lessonKey || savedRow.completed !== true) {
        throw new Error('Supabase did not confirm the lesson completion. Please try again.');
      }

      completeLesson(lessonKey, sessionUser.id);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      console.error('Could not save lesson progress:', err);
      setCompletionError(`Could not save completion: ${message}`);
    } finally {
      setSavingCompletion(false);
    }
  }, [authLoading, completeLesson, lessonKey, progress, savingCompletion, user]);

  const handleCodeChange = useCallback((newCode: string) => {
    setCode(newCode);
  }, []);

  const handleRun = useCallback(async () => {
    if (running) return;
    setRunning(true);
    setOutput('');
    setError('');
    setVerificationResults(null);

    try {
      if (selectedPracticeKey && !selectedPracticeHasVerifier) {
        throw new Error('This Learn exercise is missing its three-test verifier. Please report this lesson to the site administrator.');
      }

      if (selectedPracticeKey && selectedPracticeHasVerifier) {
        const response = await fetch('/api/learn/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, language, exerciseId: selectedPracticeKey }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || data.compileError || 'Practice verification failed.');
        if (data.compileError) {
          setError(`${data.verdict || 'Compilation Error'}: ${data.compileError}`);
          setVerificationResults(Array.isArray(data.results) && data.results.length === 3 ? data.results : []);
          return;
        }
        if (!Array.isArray(data.results) || data.results.length !== 3 || data.total !== 3) {
          throw new Error(data.error || 'The verifier returned incomplete results. No result was recorded.');
        }
        setVerificationResults(data.results);
        const passed = data.results.filter((test: PracticeVerificationResult) => test.passed === true).length;
        if (data.verdict === 'Accepted' && passed === 3) {
          setOutput('All 3 practice test cases passed.');
        } else {
          setError(`${data.verdict || 'Wrong Answer'}: ${passed}/3 practice test cases passed.${data.error ? ` ${data.error}` : ''}`);
        }
        return;
      }

      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language, input: useCustomInput ? customInput : '' }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Execution failed.');
      if (data.output) setOutput(data.output);
      if (data.error) {
        const message = String(data.error);
        setError(/EOFError|end of file|no data available/i.test(message)
          ? 'Your program requested input, but no input was supplied. Enable Custom Input and enter the required values, one per line.'
          : message);
      }
    } catch (err) {
      setError('Execution failed: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setRunning(false);
    }
  }, [code, language, running, selectedPracticeKey, selectedPracticeHasVerifier, useCustomInput, customInput]);

  const handleFormat = useCallback(() => {
    // Monaco auto-formats on Shift+Alt+F
  }, []);

  const handleClear = useCallback(() => {
    const starterCode = selectedPracticeConfig?.starterCode[language] || selectedPractice?.starterCode[language] || lesson?.starterCode[language] || DEFAULT_CODE[language] || '';
    setCode(starterCode);
    setOutput(undefined);
    setError(undefined);
    setVerificationResults(null);
  }, [language, lesson, selectedPractice, selectedPracticeConfig]);

  const handleLanguageChange = useCallback((newLang: LanguageId) => {
    setVerificationResults(null);
    setOutput(undefined);
    setError(undefined);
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
              <button
                type="button"
                onClick={handleMarkComplete}
                disabled={authLoading || savingCompletion || progressSyncStatus === 'loading' || Boolean(progress[lessonKey]?.completed)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors',
                  progress[lessonKey]?.completed
                    ? 'bg-green-500/10 text-green-600 border-green-500/30 cursor-default'
                    : 'bg-primary text-primary-foreground border-primary hover:bg-primary/90 disabled:opacity-60 disabled:cursor-wait'
                )}
              >
                {progress[lessonKey]?.completed ? 'Completed' : savingCompletion ? 'Saving...' : progressSyncStatus === 'loading' ? 'Loading progress...' : 'Mark complete'}
              </button>
              {(completionError || (progressSyncStatus === 'error' && user && !progress[lessonKey]?.completed && progressSyncError?.includes('Lesson progress:'))) && (
                <p role="alert" className="max-w-xs text-right text-xs text-red-400">
                  {completionError || `Saved progress could not be loaded: ${progressSyncError}`}
                </p>
              )}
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
                          const starter = learnPracticeExercises[`${lessonKey}:${index}`]?.starterCode[language] || problem.starterCode[language] || '';
                          setActivePracticeIndex(index);
                          setVerificationResults(null);
                          setOutput(undefined);
                          setError(undefined);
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
              onClick={() => {
                if (activePracticeIndex === null && lesson.practiceProblems.length > 0) {
                  setActivePracticeIndex(0);
                  setVerificationResults(null);
                }
                setActiveTab('practice');
              }}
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
              <div className="flex-1 p-6 overflow-y-auto lg:hidden">
                <div className="max-w-2xl mx-auto space-y-6">
                  <div className="prose prose-sm dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: lesson.content }} />
                  <section>
                    <h2 className="text-lg font-semibold mb-3">Key Concepts</h2>
                    <div className="flex flex-wrap gap-2">
                      {lesson.concepts.map((concept) => (
                        <span key={concept} className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">{concept}</span>
                      ))}
                    </div>
                  </section>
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
                                setActivePracticeIndex(index);
                                setVerificationResults(null);
                                setOutput(undefined);
                                setError(undefined);
                                setCode(learnPracticeExercises[`${lessonKey}:${index}`]?.starterCode[language] || problem.starterCode[language] || '');
                                setUseCustomInput(false);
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
                  runLabel={selectedPracticeHasVerifier ? 'Check' : 'Run'}
                  showCustomInputPanel={false}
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

                  {/* Practice verifier results are display-only and never update progress. */}
                  {selectedPractice && (
                    <div className="border-t bg-card px-4 py-3 flex-shrink-0">
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{selectedPractice.title}</p>
                          <p className="text-xs text-muted-foreground">Three practice checks · Results are not saved to Arena progress</p>
                          {selectedPracticeKey && learnPracticeExercises[selectedPracticeKey] && (
                            <p className="mt-1 text-xs text-muted-foreground">{learnPracticeExercises[selectedPracticeKey].instructions}</p>
                          )}
                        </div>
                        {verificationResults && (
                          <span className={cn(
                            'shrink-0 rounded px-2 py-1 text-xs font-medium',
                            verificationResults.length === 3 && verificationResults.every((test) => test.passed)
                              ? 'bg-green-500/15 text-green-500'
                              : 'bg-red-500/15 text-red-400'
                          )}>
                            {verificationResults.filter((test) => test.passed).length}/3 passed
                          </span>
                        )}
                      </div>
                      {!verificationResults && (
                        <p className="mb-2 text-xs text-muted-foreground">Click Check to run this exercise against its practice tests.</p>
                      )}
                      {verificationResults && verificationResults.length > 0 && (
                        <div className="max-h-40 overflow-y-auto space-y-2">
                          {verificationResults.map((test, index) => (
                            <div key={index} className="rounded border bg-background p-2 text-xs font-mono">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-muted-foreground">Test {index + 1}{test.description ? ` · ${test.description}` : ''}</span>
                                <span className={test.passed ? 'text-green-500' : 'text-red-400'}>{test.passed ? 'Passed' : test.status}</span>
                              </div>
                              <p><span className="text-muted-foreground">Input: </span>{test.input || '(empty)'}</p>
                              <p><span className="text-muted-foreground">Expected: </span>{test.expected || '(empty)'}</p>
                              <p><span className="text-muted-foreground">Actual: </span>{test.actual || '(empty)'}</p>
                            </div>
                          ))}
                        </div>
                      )}
                      <OutputPanel output={output} error={error} className="mt-2 border-t h-20 flex-shrink-0" />
                    </div>
                  )}
                  {!selectedPractice && (
                    <OutputPanel output={output} error={error} className="border-t h-48 flex-shrink-0" />
                  )}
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
