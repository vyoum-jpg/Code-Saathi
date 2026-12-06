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
    practiceProblems: [],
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
score = int(input("Enter your score (0-100): ")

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
  'linked-lists': {
    id: 'linked-lists',
    title: 'Linked Lists',
    description: 'Singly, doubly, cycle detection',
    difficulty: 'Intermediate',
    content: `
      <h2>Linked Lists in Python</h2>
      <p>Linked lists are fundamental data structures for storing sequences of elements.</p>

      <h3>Singly Linked List</h3>
      <pre><code>class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

# Create a linked list: 1 -> 2 -> 3
head = ListNode(1, ListNode(2, ListNode(3)))

# Traverse the list
curr = head
while curr:
    print(curr.val, end=" -> ")
    curr = curr.next
print("None")</code></pre>

      <h3>Reversing a Linked List</h3>
      <pre><code>def reverse_list(head):
    prev = None
    curr = head
    while curr:
        next_node = curr.next
        curr.next = prev
        prev = curr
        curr = next_node
    return prev</code></pre>

      <h3>Cycle Detection</h3>
      <pre><code>def has_cycle(head):
    slow = head
    fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow == fast:
            return True
    return False</code></pre>
    `,
    starterCode: {
      python: `# Linked List Practice
# TODO: Create a linked list and print its values
head = ListNode(1)
head.next = ListNode(2)
head.next.next = ListNode(3)

# TODO: Reverse the linked list
new_head = head

# TODO: Print reversed values
curr = new_head
while curr:
    print(curr.val, end=" -> ")
    curr = curr.next
print("None")`,
    },
    concepts: ['ListNode', 'Singly Linked List', 'Reversal', 'Cycle Detection'],
    practiceProblems: [
      {
        title: 'Merge Two Sorted Lists',
        description: 'Merge two sorted linked lists into one sorted list.',
        starterCode: {
          python: `def merge_sorted_lists(l1, l2):
    # TODO: Merge two sorted linked lists
    pass`,
        },
      },
    ],
  },
  'stacks-queues': {
    id: 'stacks-queues',
    title: 'Stacks & Queues',
    description: 'Implementation, applications, monotonic stack',
    difficulty: 'Intermediate',
    content: `
      <h2>Stacks & Queues in Python</h2>
      <p>Stacks (LIFO) and Queues (FIFO) are essential data structures for many algorithms.</p>

      <h3>Stack Implementation</h3>
      <pre><code># Using list as stack
stack = []
stack.append(1)  # push
stack.append(2)  # push
top = stack.pop()  # pop returns 2
print(top)  # 2

# Using collections.deque for efficient queue
from collections import deque
queue = deque()
queue.append(1)  # enqueue
queue.append(2)  # enqueue
front = queue.popleft()  # dequeue returns 1
print(front)  # 1</code></pre>

      <h3>Queue Implementation</h3>
      <pre><code># Simple queue using list (inefficient for large queues)
queue = []
queue.append(1)  # enqueue
queue.append(2)  # enqueue
front = queue.pop(0)  # dequeue
print(front)  # 1</code></pre>

      <h3>Monotonic Stack</h3>
      <pre><code># Monotonic decreasing stack
stack = []
for num in [5, 3, 4, 2, 1]:
    while stack and stack[-1] < num:
        stack.pop()
    stack.append(num)
print(stack)  # [5] - maintains decreasing order</code></pre>
    `,
    starterCode: {
      python: `# Stack/Queue Practice
# TODO: Implement a stack with push and pop operations
stack = []

# TODO: Implement a queue with enqueue and dequeue operations
from collections import deque
queue = deque()

# TODO: Use monotonic stack to find next greater element
result = []`,
    },
    concepts: ['Stack (LIFO)', 'Queue (FIFO)', 'Monotonic Stack'],
    practiceProblems: [
      {
        title: 'Daily Temperatures',
        description: 'Given an array of daily temperatures, return how many days until a warmer temperature.',
        starterCode: {
          python: `def daily_temperatures(temps):
    # TODO: Return days until warmer temperature
    result = [0] * len(temps)
    # TODO: Use monotonic stack
    return result`,
        },
      },
    ],
  },
  'trees': {
    id: 'trees',
    title: 'Trees & BST',
    description: 'Traversals, BST ops, heap',
    difficulty: 'Intermediate',
    content: `
      <h2>Trees in Python</h2>
      <p>Binary trees and binary search trees for hierarchical data.</p>

      <h3>Binary Tree Node</h3>
      <pre><code>class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right</code></pre>

      <h3>Inorder Traversal</h3>
      <pre><code>def inorder_traversal(root):
    result = []
    def dfs(node):
        if node:
            dfs(node.left)
            result.append(node.val)
            dfs(node.right)
    dfs(root)
    return result</code></pre>

      <h3>Binary Search Tree Insert</h3>
      <pre><code>def bst_insert(root, val):
    if not root:
        return TreeNode(val)
    if val < root.val:
        root.left = bst_insert(root.left, val)
    else:
        root.right = bst_insert(root.right, val)
    return root</code></pre>

      <h3>Heap Operations</h3>
      <pre><code>import heapq

# Create a min-heap
heap = []
heapq.heappush(heap, 3)
heapq.heappush(heap, 1)
heapq.heappush(heap, 2)
smallest = heapq.heappop(heap)  # Returns 1
print(smallest)</code></pre>
    `,
    starterCode: {
      python: `# Tree Practice
# TODO: Create a binary search tree and insert values
root = None

# TODO: Insert values: 5, 3, 7, 1, 4
root = bst_insert(root, 5)
root = bst_insert(root, 3)
root = bst_insert(root, 7)
root = bst_insert(root, 1)
root = bst_insert(root, 4)

# TODO: Perform inorder traversal
result = inorder_traversal(root)
print(result)`,
    },
    concepts: ['TreeNode', 'Inorder Traversal', 'BST Insert', 'Heap Operations'],
    practiceProblems: [
      {
        title: 'Validate BST',
        description: 'Validate whether a binary tree is a valid BST.',
        starterCode: {
          python: `def is_valid_bst(root):
    # TODO: Validate BST property
    return True`,
        },
      },
    ],
  },
  'graphs': {
    id: 'graphs',
    title: 'Graphs',
    description: 'BFS, DFS, shortest path, MST',
    difficulty: 'Advanced',
    content: `
      <h2>Graphs in Python</h2>
      <p>Graphs represent networks of connected nodes.</p>

      <h3>Adjacency List</h3>
      <pre><code># Graph represented as adjacency list
graph = {
    'A': ['B', 'C'],
    'B': ['A', 'D', 'E'],
    'C': ['A', 'F'],
    'D': ['B'],
    'E': ['B', 'F'],
    'F': ['C', 'E']
}</code></pre>

      <h3>BFS Traversal</h3>
      <pre><code>from collections import deque

def bfs(graph, start):
    visited = set()
    queue = deque([start])
    while queue:
        node = queue.popleft()
        if node not in visited:
            visited.add(node)
            print(node, end=" ")
            queue.extend(graph[node] - visited)</code></pre>

      <h3>DFS Traversal</h3>
      <pre><code>def dfs(graph, start, visited=None):
    if visited is None:
        visited = set()
    visited.add(start)
    print(start, end=" ")
    for neighbor in graph[start]:
        if neighbor not in visited:
            dfs(graph, neighbor, visited)</code></pre>

      <h3>Shortest Path (BFS)</h3>
      <pre><code>def shortest_path(graph, start, goal):
    # BFS to find shortest path
    queue = deque([(start, [start])])
    visited = set()
    while queue:
        node, path = queue.popleft()
        if node == goal:
            return path
        if node not in visited:
            visited.add(node)
            for neighbor in graph[node]:
                if neighbor not in visited:
                    queue.append((neighbor, path + [neighbor]))
    return None</code></pre>
    `,
    starterCode: {
      python: `# Graph Practice
# TODO: Create a graph and traverse it
graph = {
    'A': ['B', 'C'],
    'B': ['A', 'D'],
    'C': ['A', 'E'],
    'D': ['B'],
    'E': ['C']
}

# TODO: BFS from 'A'
result = bfs(graph, 'A')
print(result)`

    },
    concepts: ['Adjacency List', 'BFS', 'DFS', 'Shortest Path'],
    practiceProblems: [
      {
        title: 'Route Between Nodes',
        description: 'Determine if a route exists between two nodes in a graph.',
        starterCode: {
          python: `def route_exists(graph, start, goal):
    # TODO: Use BFS/DFS to find route
    return False`,
        },
      },
    ],
  },
  'dynamic-programming': {
    id: 'dynamic-programming',
    title: 'Dynamic Programming',
    description: 'Memoization, tabulation, patterns',
    difficulty: 'Advanced',
    content: `
      <h2>Dynamic Programming in Python</h2>
      <p>DP solves problems by breaking them into overlapping subproblems.</p>

      <h3>Fibonacci (Memoized)</h3>
      <pre><code>def fibonacci(n, memo={}):
    if n <= 1:
        return n
    if n not in memo:
        memo[n] = fibonacci(n - 1, memo) + fibonacci(n - 2, memo)
    return memo[n]</code></pre>

      <h3>Fibonacci (Tabulation)</h3>
      <pre><code>def fibonacci_tab(n):
    if n <= 1:
        return n
    a, b = 0, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b</code></pre>

      <h3>Knapsack Problem</h3>
      <pre><code>def knapsack(values, weights, capacity):
    n = len(values)
    dp = [[0] * (capacity + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for w in range(capacity + 1):
            if weights[i - 1] <= w:
                dp[i][w] = max(dp[i - 1][w], values[i - 1] + dp[i - 1][w - weights[i - 1]])
            else:
                dp[i][w] = dp[i - 1][w]
    return dp[n][capacity]</code></pre>
    `,
    starterCode: {
      python: `# DP Practice
# TODO: Implement fibonacci using memoization
def fibonacci(n, memo={}):
    pass

# TODO: Implement knapsack
values = [60, 100, 120]
weights = [10, 20, 30]
capacity = 50
result = knapsack(values, weights, capacity)
print(result)`,
    },
    concepts: ['Memoization', 'Tabulation', 'Knapsack Pattern'],
    practiceProblems: [
      {
        title: 'Climbing Stairs',
        description: 'Find number of ways to climb n stairs taking 1 or 2 steps at a time.',
        starterCode: {
          python: `def climb_stairs(n):
    # TODO: Return number of ways to climb n stairs
    return 0`,
        },
      },
    ],
  },
  'html-css': {
    id: 'html-css',
    title: 'HTML & CSS',
    description: 'Semantic HTML, flexbox, grid, responsive',
    difficulty: 'Beginner',
    content: `
      <h2>HTML & CSS Fundamentals</h2>
      <p>Build the structure and style of web pages.</p>

      <h3>Semantic HTML</h3>
      <pre><code>&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
  &lt;head&gt;
    &lt;meta charset="UTF-8"&gt;
    &lt;meta name="viewport" content="width=device-width, initial-scale=1.0"&gt;
    &lt;title&gt;My Web Page&lt;/title&gt;
  &lt;/head&gt;
  &lt;body&gt;
    &lt;header&gt;
      &lt;h1&gt;Welcome to Code Yaar&lt;/h1&gt;
    &lt;/header&gt;
    &lt;main&gt;
      &lt;section&gt;
        &lt;h2&gt;About Me&lt;/h2&gt;
        &lt;p&gt;I am learning to code with Code Yaar!&lt;/p&gt;
      &lt;/section&gt;
      &lt;footer&gt;
        &lt;p&gt;© 2024 Code Sathi&lt;/p&gt;
      &lt;/footer&gt;
  &lt;/body&gt;
&lt;/html&gt;</code></pre>

      <h3>CSS Flexbox</h3>
      <pre><code>.container {
    display: flex;
    justify-content: center;
    align-items: flex-start;
    flex-wrap: wrap;
}

.item {
    flex: 1 1 200px;
    margin: 10px;
    padding: 20px;
    background: #f0f0f0;
}</code></pre>

      <h3>CSS Grid</h3>
      <pre><code>.grid-container {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 15px;
}

.grid-item {
    background: #e0e0e0;
    padding: 20px;
    text-align: center;
}</code></pre>
    `,
    starterCode: {
      html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>HTML & CSS Practice</title>
  <style>
    /* TODO: Add your CSS here */
  </style>
</head>
<body>
  <!-- TODO: Add your HTML content here -->
  <h1>Hello, Code Yaar!</h1>
  <p>Learn HTML & CSS</p>
</body>
</html>`,
      css: `/* TODO: Add your CSS here */
.container {
  display: flex;
  justify-content: center;
}
h1 {
  color: #333;
}`,
    },
    concepts: ['Semantic HTML', 'Flexbox', 'CSS Grid', 'Responsive Design'],
    practiceProblems: [
      {
        title: 'Responsive Card Grid',
        description: 'Create a grid of cards that rearranges based on screen size.',
        starterCode: {
          html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Responsive Cards</title>
  <style>
    /* TODO: Make this responsive */
    .card {
      width: 300px;
      margin: 10px;
      padding: 20px;
      background: #f0f0f0;
    }
  </style>
</head>
<body>
  <div class="card">
    <h2>Card Title</h2>
    <p>Card content</p>
  </div>
</body>
</html>`,
          css: `.card {
    width: 300px;
    margin: 10px;
    padding: 20px;
    background: #f0f0f0;
  }`,
        },
      },
    ],
  },
  'javascript': {
    id: 'javascript',
    title: 'JavaScript Fundamentals',
    description: 'ES6+, DOM, events, async',
    difficulty: 'Beginner',
    content: `
      <h2>JavaScript Fundamentals</h2>
      <p>Modern JavaScript features for interactive web pages.</p>

      <h3>Arrow Functions</h3>
      <pre><code>// Traditional function
function add(a, b) {
    return a + b;
}

// Arrow function
const add = (a, b) => a + b;

// Single expression arrow
const multiply = (a, b) => a * b;</code></pre>

      <h3>Template Literals</h3>
      <pre><code>const name = "Yaar";
const greeting = `Hello, \${name}!`;
console.log(greeting); // Hello, Yaar!

// Multi-line
const multi = `Line 1
Line 2
Line 3`;</code></pre>

      <h3>Destructuring</h3>
      <pre><code>const user = { name: "Yaar", age: 25, role: " learner" };
const { name, age } = user;
console.log(name); // Yaar
console.log(age);  // 25</code></pre>

      <h3>Default Parameters</h3>
      <pre><code>function greet(name, greeting = "Hello") {
    return \`\${greeting}, \${name}\`;
}

console.log(greet("Yaar"));      // Hello, Yaar!
console.log(greet("Yaar", "Hi")); // Hi, Yaar!</code></pre>
    `,
    starterCode: {
      javascript: `// JavaScript Fundamentals Practice
// TODO: Practice arrow functions, template literals, and destructuring

const user = { name: "Learner", points: 100 };
const { name, points } = user;

// TODO: Use template literal to create a greeting
const greeting = \`\`;

// TODO: Log the greeting and points
console.log(\`\`)`,
    },
    concepts: ['Arrow Functions', 'Template Literals', 'Destructuring', 'Default Parameters'],
    practiceProblems: [
      {
        title: 'Calculate Circle Area',
        description: 'Calculate area given radius using modern JS features.',
        starterCode: {
          javascript: `// Calculate Circle Area Practice
const radius = 5;

// TODO: Calculate area using π × r²
// const area = \`\`;

// TODO: Log the result
console.log(\`\`)`,
        },
      },
    ],
  },
  'react': {
    id: 'react',
    title: 'React',
    description: 'Components, hooks, state, routing',
    difficulty: 'Intermediate',
    content: `
      <h2>React Fundamentals</h2>
      <p>Build interactive UIs with React components and hooks.</p>

      <h3>Function Component</h3>
      <pre><code>import React from 'react';

function Welcome({ name }) {
    return &lt;h1&gt;Hello, {name}!&lt;/h1&gt;;
}</code></pre>

      <h3>useState Hook</h3>
      <pre><code>import React, { useState } from 'react';

function Counter() {
    const [count, setCount] = useState(0);

    return (
      &lt;div&gt;
        &lt;p&gt;Count: {count}&lt;/p&gt;
        &lt;button onClick={() => setCount(count + 1)}&gt;Increment&lt;/button&gt;
      &lt;/div&gt;
    );
}</code></pre>

      <h3>useEffect Hook</h3>
      <pre><code>import React, { useState, useEffect } from 'react';

function useDocumentTitle(title) {
    useEffect(() => {
        document.title = title;
    }, [title]);
}</code></pre>

      <h3>Custom Hook</h3>
      <pre><code>function useFetch(url) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(url)
            .then(response => response.json())
            .then(result => {
                setData(result);
                setLoading(false);
            });
    }, [url]);

    return { data, loading };
}</code></pre>
    `,
    starterCode: {
      react: `// React Practice
import React, { useState, useEffect } from 'react';

function App() {
    const [count, setCount] = useState(0);

    return (
      &lt;div&gt;
        &lt;h1&gt;Counter: {count}&lt;/h1&gt;
        &lt;button onClick={() => setCount(count + 1)}&gt;+1&lt;/button&gt;
      &lt;/div&gt;
    );
}

export default App;`,
    },
    concepts: ['Function Components', 'useState', 'useEffect', 'Custom Hooks'],
    practiceProblems: [
      {
        title: 'Todo List',
        description: 'Build a todo list with add, toggle, and remove functionality.',
        starterCode: {
          react: `// Todo List Practice
import React, { useState } from 'react';

function TodoList() {
    const [todos, setTodos] = useState([]);
    const [input, setInput] = useState('');

    const addTodo = () => {
        if (!input.trim()) return;
        setTodos([...todos, { id: Date.now(), text: input }]);
        setInput('');
    };

    return (
      &lt;div&gt;
        &lt;input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Add a todo"
        /&gt;
        &lt;button onClick={addTodo}&gt;Add&lt;/button&gt;
        &lt;ul&gt;
            {todos.map((todo) => (
              &lt;li key={todo.id}&gt;{todo.text}&lt;/li&gt;
            ))
        &lt;/ul&gt;
      &lt;/div&gt;
    );
}

export default TodoList;`,
        },
      },
    ],
  },
  'nextjs': {
    id: 'nextjs',
    title: 'Next.js',
    description: 'App router, SSR, API routes',
    difficulty: 'Intermediate',
    content: `
      <h2>Next.js App Router</h2>
      <p>Build full-stack applications with Next.js 14.</p>

      <h3>Page Component</h3>
      <pre><code>// app/page.tsx
export default function HomePage() {
    return &lt;h1&gt;Welcome to Code Yaar&lt;/h1&gt;;
}

// app/about/page.tsx
export default function AboutPage() {
    return &lt;p&gt;About this tutorial&lt;/p&gt;;
}</code></pre>

      <h3>Server Component</h3>
      <pre><code>// app/products.tsx
export default function ProductsPage() {
    // Data fetching happens automatically
    const products = await getProducts();
    return (&lt;ul&gt;{
        products.map(product => (&lt;li key={product.id}&gt;{product.name}&lt;/li&gt;))
    }&lt;/ul&gt;);
}

// API Route
// app/api/hello/route.ts
export async function GET() {
    return new Response(JSON.stringify({ message: "Hello!" }), {
        headers: { "Content-Type": "application/json" }
    });
}</code></pre>

      <h3>Data Fetching</h3>
      <pre><code>// app/dashboard/page.tsx
import { useSearchParams } from 'next/navigation';

export default function DashboardPage() {
    const searchParams = useSearchParams();
    const query = searchParams.get('q') || '';

    // Fetch data based on query
    const results = await fetch(`/api/search?q=${query}`);
    const data = await results.json();

    return (
      &lt;div&gt;
        &lt;h1&gt;Search Results&lt;/h1&gt;
        &lt;p&gt;Query: {query}&lt;/p&gt;
        &lt;ul&gt;{
            data.results.map(result => (&lt;li key={result.id}&gt;{result.title}&lt;/li&gt;))
        }&lt;/ul&gt;
      &lt;/div&gt;
    );
}</code></pre>
    `,
    starterCode: {
      next: `// Next.js Practice
import { Suspense } from 'react';

export default function Page() {
    return (
      &lt;Suspense fallback={"Loading..."}&gt;
        &lt;h1&gt;Hello, Next.js!&lt;/h1&gt;
      &lt;/Suspense&gt;
}`,
    },
    concepts: ['App Router', 'Server Components', 'Routing', 'API Routes', 'Data Fetching'],
    practiceProblems: [
      {
        title: 'API Route',
        description: 'Create an API route that returns the current time.',
        starterCode: {
          next: `// app/api/time/route.ts
export async function GET() {
    // TODO: Return current time as JSON
    return new Response(JSON.stringify({}), {
        headers: { "Content-Type": "application/json" }
    });
}`,
        },
      },
    ],
  },
  'calculator': {
    id: 'calculator',
    title: 'Build a Calculator',
    description: 'Python GUI or Web calculator',
    difficulty: 'Beginner',
    content: `
      <h2>Build a Calculator</h2>
      <p>Create a calculator with basic arithmetic operations.</p>

      <h3>Python GUI (Tkinter)</h3>
      <pre><code>import tkinter as tk
from tkinter import messagebox

def on_click(char):
    entry.insert(tk.END, char)

def calculate():
    try:
        result = eval(entry.get())
        entry.delete(0, tk.END)
        entry.insert(tk.END, str(result))
    except:
        messagebox.showerror("Error", "Invalid expression")

root = tk.Tk()
root.title("Calculator")
root.geometry("300x400")

entry = tk.Entry(root, font=('Arial', 20))
entry.pack(fill=tk.BOTH, padx=10, pady=10)

buttons = ['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', 'C', '0', '=', '+']
row = 1
col = 0
for btn in buttons:
    if col > 3:
        col = 0
        row += 1
    tk.Button(root, text=btn, width=5, height=2,
              command=lambda b=btn: on_click(b) if b != '=' else calculate()).grid(row=row, column=col)
    col += 1

root.mainloop()</code></pre>

      <h3>Web Calculator (HTML/CSS/JS)</h3>
      <pre><code>&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
    &lt;meta charset="UTF-8"&gt;
    &lt;meta name="viewport" content="width=device-width, initial-scale=1.0"&gt;
    &lt;title&gt;Calculator&lt;/title&gt;
    &lt;style&gt;
        .calc { width: 300px; }
        .display { width: 100%; height: 50px; font-size: 24px; margin-bottom: 10px; }
        .buttons { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; }
        .button { padding: 10px; font-size: 18px; }
    &lt;/style&gt;
&lt;/head&gt;
&lt;body class="calc"&gt;
    &lt;input type="text" class="display" readonly /&gt;
    &lt;div class="buttons"&gt;
        &lt;button&gt;7&lt;/button&gt;
        &lt;button&gt;8&lt;/button&gt;
        &lt;button&gt;9&lt;/button&gt;
        &lt;button&gt;/&lt;/button&gt;
        &lt;button&gt;4&lt;/button&gt;
        &lt;button&gt;5&lt;/button&gt;
        &lt;button&gt;6&lt;/button&gt;
        &lt;button&gt;*&lt;/button&gt;
        &lt;button&gt;1&lt;/button&gt;
        &lt;button&gt;2&lt;/button&gt;
        &lt;button&gt;3&lt;/button&gt;
        &lt;button&gt;-&lt;/button&gt;
        &lt;button&gt;C&lt;/button&gt;
        &lt;button&gt;0&lt;/button&gt;
        &lt;button&gt;=&lt;/button&gt;
        &lt;button&gt;+&lt;/button&gt;
    &lt;/div&gt;
    &lt;script&gt;
        const display = document.querySelector('.display');
        let current = '';
        document.querySelectorAll('.button').forEach(btn => {
            btn.addEventListener('click', () => {
                const value = btn.textContent;
                if (value === 'C') {
                    current = '';
                    display.value = current;
                } else if (value === '=') {
                    try { display.value = eval(current); }
                    catch { display.value = 'Error'; }
                } else {
                    current += value;
                    display.value = current;
                }
            });
        });
    &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
    `,
    starterCode: {
      python: `# Calculator Practice
import tkinter as tk
from tkinter import messagebox

# TODO: Create a working calculator GUI
root = tk.Tk()
root.title("Calculator")
entry = tk.Entry(root, font=('Arial', 20))
entry.pack(fill=tk.BOTH, padx=10, pady=10)

# TODO: Add number and operation buttons
# buttons = ['7', '8', '9', '/', ...]
# for btn in buttons:
#     tk.Button(root, text=btn, ...).pack()

# TODO: Implement calculate function
def calculate():
    try:
        result = eval(entry.get())
        entry.delete(0, tk.END)
        entry.insert(tk.END, str(result))
    except:
        messagebox.showerror("Error", "Invalid expression")

root.mainloop()`,
      web: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Calculator</title>
  <style>
    .calc { width: 300px; }
    .display { width: 100%; height: 50px; font-size: 24px; margin-bottom: 10px; }
    .buttons { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; }
    .button { padding: 10px; font-size: 18px; }
  </style>
</head>
<body class="calc">
  <input type="text" class="display" readonly />
  <div class="buttons">
    <button>7</button>
    <button>8</button>
    <button>9</button>
    <button>/</button>
    <button>4</button>
    <button>5</button>
    <button>6</button>
    <button>*</button>
    <button>1</button>
    <button>2</button>
    <button>3</button>
    <button>-</button>
    <button>C</button>
    <button>0</button>
    <button>=</button>
    <button>+</button>
  </div>
  <script>
    const display = document.querySelector('.display');
    let current = '';
    document.querySelectorAll('.button').forEach(btn => {
      btn.addEventListener('click', () => {
        const value = btn.textContent;
        if (value === 'C') {
          current = '';
          display.value = current;
        } else if (value === '=') {
          try { display.value = eval(current); }
          catch { display.value = 'Error'; }
        } else {
          current += value;
          display.value = current;
        }
      });
    });
  </script>
</body>
</html>`,
    },
    concepts: ['Tkinter', 'GUI Programming', 'Basic Arithmetic', 'Event Handling'],
    practiceProblems: [
      {
        title: 'Scientific Calculator',
        description: 'Add scientific functions like sin, cos, sqrt.',
        starterCode: {
          python: `# Scientific Calculator Practice
import math
import tkinter as tk
from tkinter import messagebox

root = tk.Tk()
# TODO: Add scientific functions (sin, cos, sqrt)
root.mainloop()`,
        },
      },
    ],
  },
  'todo': {
    id: 'todo',
    title: 'Todo App',
    description: 'Full-stack todo with CRUD',
    difficulty: 'Intermediate',
    content: `
      <h2>Build a Todo App</h2>
      <p>Create a full-stack todo application with Create, Read, Update, Delete functionality.</p>

      <h3>Backend (API Routes)</h3>
      <pre><code>// app/api/todos/route.ts
import { NextResponse } from 'next/server';

let todos = [];

export async function GET() {
    return NextResponse.json(todos);
}

export async function POST(request) {
    const { text } = await request.json();
    const id = Date.now().toString();
    todos.push({ id, text, completed: false });
    return NextResponse.json({ id, text, completed: false });
}

export async function PUT(request) {
    const { id, completed } = await request.json();
    todos = todos.map(t => t.id === id ? { ...t, completed } : t);
    return NextResponse.json({ success: true });
}

export async function DELETE(request) {
    const { id } = await request.json();
    todos = todos.filter(t => t.id !== id);
    return NextResponse.json({ success: true });
}</code></pre>

      <h3>Frontend (React)</h3>
      <pre><code>import React, { useState, useEffect } from 'react';

function TodoApp() {
    const [todos, setTodos] = useState([]);
    const [input, setInput] = useState('');

    useEffect(() => {
        fetch('/api/todos')
            .then(res => res.json())
            .then(setTodos);
    }, []);

    const addTodo = () => {
        fetch('/api/todos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: input })
        });
        setInput('');
    };

    const toggleTodo = (id) => {
        fetch('/api/todos', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, completed: !todos.find(t => t.id === id).completed })
        });
    };

    const deleteTodo = (id) => {
        fetch('/api/todos', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
    };

    return (
        &lt;div&gt;
            &lt;h1&gt;Todo App&lt;/h1&gt;
            &lt;input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="What needs to be done?"
            /&gt;
            &lt;button onClick={addTodo}&gt;Add&lt;/button&gt;
            &lt;ul&gt;
                {todos.map((todo) => (
                    &lt;li key={todo.id}&gt;
                        &lt;input
                            type="checkbox"
                            checked={todo.completed}
                            onChange={() => toggleTodo(todo.id)}
                        /&gt;
                        {todo.text}
                        &lt;button onClick={() => deleteTodo(todo.id)}&gt;Delete&lt;/button&gt;
                    &lt;/li&gt;
                ))}
            &lt;/ul&gt;
        &lt;/div&gt;
    );
}

export default TodoApp;</code></pre>
    `,
    starterCode: {
      next: `// Todo App Practice
import React, { useState, useEffect } from 'react';

function TodoApp() {
    const [todos, setTodos] = useState([]);
    const [input, setInput] = useState('');

    useEffect(() => {
        // TODO: Fetch existing todos from API
    }, []);

    const addTodo = () => {
        // TODO: Post new todo to API
    };

    return (
        &lt;div&gt;
            &lt;h1&gt;Todo App&lt;/h1&gt;
            &lt;input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="What needs to be done?"
            /&gt;
            &lt;button onClick={addTodo}&gt;Add&lt;/button&gt;
            &lt;ul&gt;
                {todos.map((todo) => (
                    &lt;li key={todo.id}&gt;{todo.text}&lt;/li&gt;
                ))}
            &lt;/ul&gt;
        &lt;/div&gt;
    );
}

export default TodoApp;`,
    },
    concepts: ['CRUD Operations', 'State Management', 'API Integration', 'React Hooks'],
    practiceProblems: [
      {
        title: 'Edit Todo',
        description: 'Add functionality to edit existing todo items.',
        starterCode: {
          next: `// Edit Todo Practice
// TODO: Add edit functionality
// - Allow user to click on todo text to edit
// - Save changes to API
// - Update local state`,
        },
      },
    ],
  },
  'weather': {
    id: 'weather',
    title: 'Weather Dashboard',
    description: 'API integration, charts, geolocation',
    difficulty: 'Intermediate',
    content: `
      <h2>Weather Dashboard</h2>
      <p>Fetch weather data and display it with charts and geolocation.</p>

      <h3>Geolocation & API</h3>
      <pre><code>// Get user's location
function getLocation() {
    return new Promise((resolve, reject) => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => resolve({
                    latitude: pos.coords.latitude,
                    longitude: pos.coords.longitude
                }),
                reject
            );
        } else {
            reject(new Error("Geolocation not supported"));
        }
    });
}

// Fetch weather data
async function getWeather(lat, lon) {
    const response = await fetch(\`https://api.open-meteo.com/v1/forecast?latitude=\${lat}&longitude=\${lon}&current_weather=true\`);
    const data = await response.json();
    return data.current_weather;
}</code></pre>

      <h3>Chart with Chart.js</h3>
      <pre><code>&lt;canvas id="weatherChart" width="400" height="200"&gt;&lt;/canvas&gt;
&lt;script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0&gt;&lt;/script&gt;
&lt;script&gt;
    const ctx = document.getElementById('weatherChart').getContext('2d');
    const weatherChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Temperature (°C)',
                data: [5, 8, 12, 18, 24, 30],
                color: 'blue',
                fill: true
            }]
        },
        options: {
            responsive: true
        }
    });
&lt;/script&gt;</code></pre>
    `,
    starterCode: {
      next: `// Weather Dashboard Practice
import React, { useState, useEffect } from 'react';

function WeatherDashboard() {
    const [weather, setWeather] = useState(null);
    const [location, setLocation] = useState(null);

    // TODO: Implement geolocation and API fetch
    // const location = await getLocation();
    // const weather = await getWeather(location.latitude, location.longitude);

    return (
        &lt;div&gt;
            &lt;h1&gt;Weather Dashboard&lt;/h1&gt;
            {location && (
                &lt;p&gt;Location: {location.latitude}, {location.longitude}&lt;/p&gt;
            )}
            {weather && (
                &lt;p&gt;Temperature: {weather.temperature}&lt;/p&gt;
            )}
        &lt;/div&gt;
    );
}

export default WeatherDashboard;`,
    },
    concepts: ['Geolocation', 'API Integration', 'Chart.js', 'Async/Await'],
    practiceProblems: [
      {
        title: '5-Day Forecast',
        description: 'Display a 5-day weather forecast with high/low temperatures.',
        starterCode: {
          next: `// 5-Day Forecast Practice
// TODO: Fetch and display 5-day forecast data`,
        },
      },
    ],
  },
  'chat-app': {
    id: 'chat-app',
    title: 'Real-time Chat',
    description: 'WebSockets, rooms, auth',
    difficulty: 'Advanced',
    content: `
      <h2>Real-time Chat Application</h2>
      <p>Build a chat app with WebSockets, rooms, and authentication.</p>

      <h3>WebSocket Server</h3>
      <pre><code>// server/chat.js
const { Server } = require("socket.io");
const io = new Server(3000, { cors: { origin: "*" } });

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("join-room", (roomId) => {
        socket.join(roomId);
        console.log(`User joined room: ${roomId}`);
    });

    socket.on("send-message", (data) => {
        io.to(data.roomId).emit("receive-message", {
            user: data.user,
            message: data.message
        });
    });

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});</code></pre>

      <h3>Client-Side WebSocket</h3>
      <pre><code>&lt;script&gt;
    const socket = io("http://localhost:3000");

    socket.on("receive-message", (data) => {
        const chatBox = document.getElementById("chat-box");
        chatBox.innerHTML += `\`&lt;p&gt;\${data.user}: \${data.message}&lt;/p&gt;\`;
    };

    function sendMessage() {
        const input = document.getElementById("message-input");
        socket.emit("send-message", {
            user: "Me",
            message: input.value,
            roomId: "room1"
        });
        input.value = "";
    }
&lt;/script&gt;</code></pre>
    `,
    starterCode: {
      next: `// Chat App Practice
import { useEffect } from 'react';

function ChatApp() {
    useEffect(() => {
        // TODO: Set up WebSocket connection
        // const socket = io("http://localhost:3000");

        // TODO: Handle incoming messages
        // socket.on("receive-message", (data) => { ... });

        // TODO: Send messages form
        // return (
        //   &lt;div&gt;
        //     &lt;input id="message-input" /&gt;
        //     &lt;button onClick={() => {}&gt;Send&lt;/button&gt;
        //     &lt;div id="chat-box"&gt;&lt;/div&gt;
        //   &lt;/div&gt;
        // );
    }, []);

    return (
        &lt;div&gt;
            &lt;h1&gt;Real-time Chat&lt;/h1&gt;
        &lt;/div&gt;
    );
}

export default ChatApp;`,
    },
    concepts: ['WebSockets', 'Rooms', 'Real-time Communication', 'Auth'],
    practiceProblems: [
      {
        title: 'Private Messaging',
        description: 'Add private 1-on-1 messaging within chat rooms.',
        starterCode: {
          next: `// Private Messaging Practice
// TODO: Implement private messaging
// - Track which room each user is in
// - Send messages to specific users only`,
        },
      },
    ],
  },
  'projects': {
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