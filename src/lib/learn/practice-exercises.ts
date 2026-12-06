import type { LanguageId } from '@/lib/languages';

export interface LearnPracticeExerciseConfig {
  instructions: string;
  starterCode: Partial<Record<LanguageId, string>>;
}

export const learnPracticeExercises: Record<string, LearnPracticeExerciseConfig> = {
  "python-functions:0": {
    instructions: "Read two space-separated integers. Implement add(a, b) so it returns their sum, then print the returned value.",
    starterCode: { python: "a, b = map(int, input().split())\ndef add(a, b):\n    # TODO: return a + b\n    return 0\n\nprint(add(a, b))" },
  },
  "python-basics:0": {
    instructions: "Input two space-separated numbers: length and width. Print the rectangle area. Numeric output may be an integer or decimal.",
    starterCode: { python: "length, width = map(float, input().split())\n# TODO: calculate length * width\narea = 0\nprint(area)" },
  },
  "python-basics:1": {
    instructions: "Input one Celsius temperature. Print its Fahrenheit equivalent using F = C * 9 / 5 + 32.",
    starterCode: { python: "celsius = float(input())\n# TODO: convert Celsius to Fahrenheit\nfahrenheit = 0\nprint(fahrenheit)" },
  },
  "python-control-flow:0": {
    instructions: "Input N. Print the numbers from 1 through N, replacing multiples of 3 with Fizz, multiples of 5 with Buzz, and multiples of both with FizzBuzz. Print one item per line.",
    starterCode: { python: "n = int(input())\nfor number in range(1, n + 1):\n    # TODO: select the correct label for each number\n    print(number)" },
  },
  "python-data-structures:0": {
    instructions: "Input N followed by N integers. Print the unique values in first-seen order, separated by spaces.",
    starterCode: { python: "n = int(input())\nnumbers = list(map(int, input().split()))[:n]\n# TODO: remove duplicates without changing order\nunique_numbers = numbers\nprint(*unique_numbers)" },
  },
  "python-data-structures:1": {
    instructions: "Input a sentence. Count words without case sensitivity. Print one line per word in alphabetical order as: word count.",
    starterCode: { python: "sentence = input().lower().split()\n# TODO: count each word and print the counts alphabetically\ncounts = {}\nfor word in sentence:\n    counts[word] = 0\nfor word in sorted(counts):\n    print(word, counts[word])" },
  },
  "python-oop:0": {
    instructions: "Input three numbers: circle radius, rectangle width and rectangle height. Implement Shape, Circle and Rectangle. Print circle area, then rectangle area, each to 2 decimal places.",
    starterCode: { python: "import math\n\nclass Shape:\n    def area(self):\n        raise NotImplementedError\n\nclass Circle(Shape):\n    def __init__(self, radius):\n        self.radius = radius\n    def area(self):\n        # TODO: return pi * radius squared\n        return 0\n\nclass Rectangle(Shape):\n    def __init__(self, width, height):\n        self.width = width\n        self.height = height\n    def area(self):\n        # TODO: return width * height\n        return 0\n\nradius, width, height = map(float, input().split())\nprint(f\"{Circle(radius).area():.2f}\")\nprint(f\"{Rectangle(width, height).area():.2f}\")" },
  },
  "dsa-arrays:0": {
    instructions: "Input N followed by N integers. Print the maximum sum of any two distinct elements.",
    starterCode: { python: "n = int(input())\nnumbers = list(map(int, input().split()))[:n]\n# TODO: find the two largest distinct positions and print their sum\nprint(0)" },
  },
  "dsa-linked-lists:0": {
    instructions: "Input N followed by N integers. Build a singly linked list and print the number of nodes by traversing from the head.",
    starterCode: { python: "class Node:\n    def __init__(self, value):\n        self.value = value\n        self.next = None\n\nn = int(input())\nvalues = list(map(int, input().split()))[:n]\nhead = None\ntail = None\nfor value in values:\n    node = Node(value)\n    if head is None:\n        head = node\n    else:\n        tail.next = node\n    tail = node\n\n# TODO: traverse the list and count its nodes\ncount = 0\nprint(count)" },
  },
  "dsa-stacks-queues:0": {
    instructions: "Input a string containing brackets (), [] and {}. Print Yes if brackets are correctly balanced and nested, otherwise print No. The empty string is valid.",
    starterCode: { python: "import sys\ntext = sys.stdin.readline().rstrip('\\n')\npairs = {')': '(', ']': '[', '}': '{'}\nstack = []\nvalid = True\nfor char in text:\n    if char in '([{':\n        stack.append(char)\n    elif char in ')]}':\n        # TODO: reject mismatched or unmatched closing brackets\n        if not stack or stack.pop() != pairs[char]:\n            valid = False\n            break\nprint('Yes' if valid and not stack else 'No')" },
  },
  "dsa-trees:0": {
    instructions: "Input N, followed by N values in level order for a complete binary tree. Print its height measured in number of nodes on the longest root-to-leaf path.",
    starterCode: { python: "n = int(input())\nvalues = input().split()[:n]\ndef height(index):\n    if index >= n:\n        return 0\n    # TODO: calculate one plus the larger child height\n    return 1\nprint(height(0))" },
  },
  "dsa-graphs:0": {
    instructions: "Input N M S, then M undirected edges. Count and print the number of vertices reachable from S. Vertices are numbered 1 through N.",
    starterCode: { python: "n, m, start = map(int, input().split())\ngraph = [[] for _ in range(n + 1)]\nfor _ in range(m):\n    a, b = map(int, input().split())\n    graph[a].append(b)\n    graph[b].append(a)\n\nvisited = set()\nstack = [start]\nwhile stack:\n    node = stack.pop()\n    if node not in visited:\n        visited.add(node)\n        # TODO: add each unvisited neighbour\nprint(len(visited))" },
  },
  "dsa-dynamic-programming:0": {
    instructions: "Input N. Count the number of ways to reach step N when each move can climb one or two steps. N = 0 has one way.",
    starterCode: { python: "n = int(input())\n# TODO: use dynamic programming to calculate the number of ways\nif n <= 1:\n    print(1)\nelse:\n    previous, current = 1, 1\n    for _ in range(2, n + 1):\n        previous, current = current, previous + current\n    print(current)" },
  },
  "web-html-css:0": {
    instructions: "JavaScript exercise representing the data model of a responsive card. Read three input lines (title, description, action label) and print those three fields on separate lines.",
    starterCode: { javascript: "const fs = require('fs');\nconst [title = '', description = '', action = ''] = fs.readFileSync(0, 'utf8').split(/\\r?\\n/);\nconst card = { title, description, action };\n// TODO: print the three card properties on separate lines\nconsole.log(card.title);\nconsole.log(card.description);\nconsole.log(card.action);" },
  },
  "web-javascript:0": {
    instructions: "Read N and N scores. Passing scores are at least 40. Print passing scores separated by spaces (or None), then print their average to 2 decimal places; use 0.00 when none pass.",
    starterCode: { javascript: "const fs = require('fs');\nconst values = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = values[0];\nconst scores = values.slice(1, n + 1);\n// TODO: filter passing scores and calculate their average\nconst passing = scores;\nconst average = 0;\nconsole.log(passing.length ? passing.join(' ') : 'None');\nconsole.log(average.toFixed(2));" },
  },
  "web-react:0": {
    instructions: "Read initial count, command count, then commands: inc, dec, reset or get. Print the count after every command.",
    starterCode: { javascript: "const fs = require('fs');\nconst lines = fs.readFileSync(0, 'utf8').trim().split(/\\r?\\n/);\nlet count = Number(lines[0]);\nconst commandCount = Number(lines[1]);\nfunction createCounter(initialValue) {\n  let value = initialValue;\n  return {\n    increment() { return ++value; },\n    decrement() { return --value; },\n    reset() { value = 0; return value; },\n    getValue() { return value; }\n  };\n}\nconst counter = createCounter(count);\nfor (const command of lines.slice(2, 2 + commandCount)) {\n  if (command === 'inc') console.log(counter.increment());\n  else if (command === 'dec') console.log(counter.decrement());\n  else if (command === 'reset') console.log(counter.reset());\n  else if (command === 'get') console.log(counter.getValue());\n}" },
  },
  "web-nextjs:0": {
    instructions: "Read N route-handler file paths from the App Router. Convert app/page.tsx to /, app/learn/page.tsx to /learn and app/api/chat/route.ts to /api/chat. Print one route per line.",
    starterCode: { javascript: "const fs = require('fs');\nconst lines = fs.readFileSync(0, 'utf8').trim().split(/\\r?\\n/);\nconst n = Number(lines[0]);\nfor (const file of lines.slice(1, n + 1)) {\n  let parts = file.replace(/^app\\//, '').replace(/\\.(tsx?|jsx?)$/, '').split('/');\n  parts = parts.filter((part) => part !== 'page' && part !== 'route' && part !== '');\n  // TODO: convert the remaining path segments to a URL route\n  console.log('/' + parts.join('/'));\n}" },
  },
  "projects-calculator:0": {
    instructions: "Read two numbers and an operator (+, -, *, / or **). Print the result. Handle division by zero as an invalid operation (the supplied tests do not divide by zero).",
    starterCode: { python: "a_text, operator, b_text = input().split()\na = float(a_text)\nb = float(b_text)\nif operator == '+':\n    result = a + b\nelif operator == '-':\n    result = a - b\nelif operator == '*':\n    result = a * b\nelif operator == '/':\n    result = a / b\nelif operator == '**':\n    # TODO: implement exponentiation\n    result = 0\nelse:\n    raise ValueError('Unsupported operator')\nprint(int(result) if result.is_integer() else result)" },
  },
  "projects-todo:0": {
    instructions: "Input N, N task IDs, then the ID to delete. Print the remaining IDs on one line, then Yes if the ID existed or No otherwise.",
    starterCode: { python: "n = int(input())\ntasks = list(map(int, input().split()))[:n]\ntarget = int(input())\n# TODO: delete the target ID without changing the relative order\nremaining = tasks\nfound = target in tasks\nprint(*remaining)\nprint('Yes' if found else 'No')" },
  },
  "projects-weather:0": {
    instructions: "Input a Celsius temperature and print its Fahrenheit equivalent to exactly two decimal places.",
    starterCode: { python: "celsius = float(input())\n# TODO: convert Celsius to Fahrenheit\nfahrenheit = 0\nprint(f'{fahrenheit:.2f}')" },
  },
  "projects-chat-app:0": {
    instructions: "Read the full message from standard input. Print Valid when it contains 1 to 2000 non-whitespace characters; otherwise print Invalid.",
    starterCode: { python: "import sys\nmessage = sys.stdin.read()\n# TODO: validate trimmed content and the 2000-character limit\nvalid = False\nprint('Valid' if valid else 'Invalid')" },
  },
};

export const LEARN_PRACTICE_EXERCISE_KEYS = Object.keys(learnPracticeExercises);
