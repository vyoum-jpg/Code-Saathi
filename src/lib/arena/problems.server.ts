import type { LanguageId } from '@/lib/languages';

export type { LanguageId } from '@/lib/languages';

export interface Problem {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  sampleInput: string;
  sampleOutput: string;
  explanation: string;
  testCases: TestCase[];
  hiddenTestCases: TestCase[];
  starterCode: Partial<Record<LanguageId, string>>;
}

export interface TestCase {
  input: string;
  expectedOutput: string;
  description?: string;
}

export interface ProblemSummary {
  id: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;
  solved: boolean;
}

const topics = [
  'Variables & Basics',
  'Conditionals & Loops',
  'Arrays',
  'Strings',
  'Searching & Sorting',
  'Functions & Recursion',
  'Data Structures',
  'Dynamic Programming',
  'Graphs',
  'Monotonic Stack',
];

export const arenaProblems: Problem[] = [
  {
    id: 'sum-of-two-numbers',
    title: 'Sum of Two Numbers',
    description: `Write a program that reads two integers from standard input and prints their sum.

This is a basic problem to get you started with input/output operations in programming.`,
    difficulty: 'easy',
    topic: 'Variables & Basics',
    inputFormat: 'Two space-separated integers a and b on a single line.',
    outputFormat: 'Print a single integer — the sum of a and b.',
    constraints: '-1000 ≤ a, b ≤ 1000',
    sampleInput: '3 5',
    sampleOutput: '8',
    explanation: 'Simply read two integers and output their sum using the + operator.',
    testCases: [
      { input: '3 5', expectedOutput: '8', description: 'Basic positive numbers' },
      { input: '-2 7', expectedOutput: '5', description: 'Negative and positive' },
      { input: '0 0', expectedOutput: '0', description: 'Zero values' },
      { input: '1000 1000', expectedOutput: '2000', description: 'Maximum constraint' },
    ],
    hiddenTestCases: [
      { input: '-1000 -1000', expectedOutput: '-2000', description: 'Minimum constraint' },
      { input: '42 58', expectedOutput: '100', description: 'Random values' },
      {"input": "100 -250", "expectedOutput": "-150", "description": "Mixed signs"},
      {"input": "-1000 999", "expectedOutput": "-1", "description": "Lower and upper bounds"},
      {"input": "333 667", "expectedOutput": "1000", "description": "Positive pair"}
    ],
    starterCode: {
      python: `def solve():
    # Read two integers from input
    a, b = map(int, input().split())

    # TODO: Calculate sum of a and b
    # result = ...

    # Print the result
    print(result)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int main() {
    int a, b;
    scanf("%d %d", &a, &b);

    // TODO: Calculate sum of a and b
    // int result = ...

    // Print the result
    printf("%d\\n", result);
    return 0;
}`,
    },
  },
  {
    id: 'even-or-odd',
    title: 'Even or Odd',
    description: `Given an integer N, determine whether it is even or odd.

An even number is divisible by 2 (remainder 0), while an odd number has remainder 1 when divided by 2.`,
    difficulty: 'easy',
    topic: 'Conditionals & Loops',
    inputFormat: 'A single integer N.',
    outputFormat: 'Print "Even" if N is even, otherwise print "Odd".',
    constraints: '-10^9 ≤ N ≤ 10^9',
    sampleInput: '7',
    sampleOutput: 'Odd',
    explanation: 'Use the modulo operator (%) to check if N % 2 equals 0 (even) or 1 (odd).',
    testCases: [
      { input: '7', expectedOutput: 'Odd', description: 'Odd number' },
      { input: '4', expectedOutput: 'Even', description: 'Even number' },
      { input: '0', expectedOutput: 'Even', description: 'Zero is even' },
      { input: '-3', expectedOutput: 'Odd', description: 'Negative odd' },
    ],
    hiddenTestCases: [
      { input: '-4', expectedOutput: 'Even', description: 'Negative even' },
      { input: '1000000000', expectedOutput: 'Even', description: 'Large even' },
      {"input": "-999999999", "expectedOutput": "Odd", "description": "Large negative odd"},
      {"input": "999999998", "expectedOutput": "Even", "description": "Large positive even"},
      {"input": "123456789", "expectedOutput": "Odd", "description": "Large odd"}
    ],
    starterCode: {
      python: `def solve():
    n = int(input())

    # TODO: Check if n is even or odd
    # result = "Even" if ... else "Odd"

    print(result)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int main() {
    long long n;
    scanf("%lld", &n);

    // TODO: Check if n is even or odd
    // char* result = ...;

    printf("%s\\n", result);
    return 0;
}`,
    },
  },
  {
    id: 'max-of-three',
    title: 'Maximum of Three Numbers',
    description: `Given three integers, find and print the maximum of the three.

This problem tests your understanding of conditional statements and comparison operators.`,
    difficulty: 'easy',
    topic: 'Conditionals & Loops',
    inputFormat: 'Three space-separated integers a, b, and c.',
    outputFormat: 'Print the maximum of the three numbers.',
    constraints: '-10^6 ≤ a, b, c ≤ 10^6',
    sampleInput: '5 2 8',
    sampleOutput: '8',
    explanation: 'Compare the three numbers using if-else statements or use the built-in max function.',
    testCases: [
      { input: '5 2 8', expectedOutput: '8', description: 'Third is max' },
      { input: '10 10 5', expectedOutput: '10', description: 'Tie for max' },
      { input: '-1 -5 -3', expectedOutput: '-1', description: 'All negative' },
      { input: '7 7 7', expectedOutput: '7', description: 'All equal' },
    ],
    hiddenTestCases: [
      { input: '1000000 -1000000 0', expectedOutput: '1000000', description: 'Mixed range' },
      { input: '3 6 6', expectedOutput: '6', description: 'Two equal max' },
      {"input": "-1000000 1000000 -1", "expectedOutput": "1000000", "description": "Full range"},
      {"input": "-9 -2 -7", "expectedOutput": "-2", "description": "All negative"},
      {"input": "0 -1 -1", "expectedOutput": "0", "description": "Zero maximum"}
    ],
    starterCode: {
      python: `def solve():
    a, b, c = map(int, input().split())

    # TODO: Find the maximum of a, b, and c
    # max_val = ...

    print(max_val)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int main() {
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);

    // TODO: Find the maximum of a, b, and c
    // int max_val = ...;

    printf("%d\\n", max_val);
    return 0;
}`,
    },
  },
  {
    id: 'factorial',
    title: 'Factorial',
    description: `Calculate the factorial of a non-negative integer N.

The factorial of N (denoted as N!) is the product of all positive integers less than or equal to N.
By definition, 0! = 1.`,
    difficulty: 'easy',
    topic: 'Functions & Recursion',
    inputFormat: 'A single integer N.',
    outputFormat: 'Print N! (the factorial of N).',
    constraints: '0 ≤ N ≤ 12',
    sampleInput: '5',
    sampleOutput: '120',
    explanation: '5! = 5 × 4 × 3 × 2 × 1 = 120. Can be solved iteratively or recursively.',
    testCases: [
      { input: '5', expectedOutput: '120', description: 'Standard case' },
      { input: '0', expectedOutput: '1', description: 'Base case 0!' },
      { input: '1', expectedOutput: '1', description: 'Base case 1!' },
      { input: '3', expectedOutput: '6', description: 'Small number' },
    ],
    hiddenTestCases: [
      { input: '12', expectedOutput: '479001600', description: 'Maximum constraint' },
      { input: '6', expectedOutput: '720', description: 'Medium value' },
      {"input": "2", "expectedOutput": "2", "description": "Small factorial"},
      {"input": "7", "expectedOutput": "5040", "description": "Medium factorial"},
      {"input": "10", "expectedOutput": "3628800", "description": "Large factorial"}
    ],
    starterCode: {
      python: `def solve():
    n = int(input())

    # TODO: Calculate factorial of n
    # result = 1
    # for i in range(2, n + 1):
    #     result *= i

    print(result)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);

    // TODO: Calculate factorial of n
    // long long result = 1;
    // for (int i = 2; i <= n; i++) {
    //     result *= i;
    // }

    printf("%lld\\n", result);
    return 0;
}`,
    },
  },
  {
    id: 'fibonacci-number',
    title: 'Nth Fibonacci Number',
    description: `Find the Nth Fibonacci number.

The Fibonacci sequence is defined as:
- F(0) = 0
- F(1) = 1
- F(n) = F(n-1) + F(n-2) for n > 1`,
    difficulty: 'easy',
    topic: 'Functions & Recursion',
    inputFormat: 'A single integer N.',
    outputFormat: 'Print the Nth Fibonacci number.',
    constraints: '0 ≤ N ≤ 30',
    sampleInput: '7',
    sampleOutput: '13',
    explanation: 'F(7) = F(6) + F(5) = 8 + 5 = 13. Sequence: 0, 1, 1, 2, 3, 5, 8, 13...',
    testCases: [
      { input: '7', expectedOutput: '13', description: 'Standard case' },
      { input: '0', expectedOutput: '0', description: 'F(0) = 0' },
      { input: '1', expectedOutput: '1', description: 'F(1) = 1' },
      { input: '5', expectedOutput: '5', description: 'Small value' },
    ],
    hiddenTestCases: [
      { input: '10', expectedOutput: '55', description: 'Medium value' },
      { input: '20', expectedOutput: '6765', description: 'Larger value' },
      {"input": "2", "expectedOutput": "1", "description": "Early sequence"},
      {"input": "15", "expectedOutput": "610", "description": "Middle sequence"},
      {"input": "30", "expectedOutput": "832040", "description": "Maximum constraint"}
    ],
    starterCode: {
      python: `def solve():
    n = int(input())

    # TODO: Calculate nth Fibonacci number
    # F(0) = 0, F(1) = 1
    # F(n) = F(n-1) + F(n-2)

    print(result)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);

    // TODO: Calculate nth Fibonacci number
    // F(0) = 0, F(1) = 1
    // F(n) = F(n-1) + F(n-2)
    // int result = ...;

    printf("%d\\n", result);
    return 0;
}`,
    },
  },
  {
    id: 'reverse-string',
    title: 'Reverse a String',
    description: `Given a string S, reverse it and print the result.

For example, "hello" becomes "olleh".`,
    difficulty: 'easy',
    topic: 'Strings',
    inputFormat: 'A single line containing string S.',
    outputFormat: 'Print the reversed string.',
    constraints: '1 ≤ length of S ≤ 1000',
    sampleInput: 'hello',
    sampleOutput: 'olleh',
    explanation: 'Iterate from the end of the string to the beginning, or use built-in reverse functions.',
    testCases: [
      { input: 'hello', expectedOutput: 'olleh', description: 'Basic word' },
      { input: 'a', expectedOutput: 'a', description: 'Single character' },
      { input: 'CodeYaar', expectedOutput: 'raYaedoC', description: 'Mixed case' },
      { input: '12345', expectedOutput: '54321', description: 'Numeric string' },
    ],
    hiddenTestCases: [
      { input: 'racecar', expectedOutput: 'racecar', description: 'Palindrome' },
      { input: 'Python', expectedOutput: 'nohtyP', description: 'Language name' },
      {"input": "OpenAI", "expectedOutput": "IAnepO", "description": "Mixed-case word"},
      {"input": "hello123", "expectedOutput": "321olleh", "description": "Letters and digits"},
      {"input": "a b", "expectedOutput": "b a", "description": "String with a space"}
    ],
    starterCode: {
      python: `def solve():
    s = input().strip()

    # TODO: Reverse the string
    # result = ...

    print(result)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>
#include <string.h>

int main() {
    char s[1001];
    scanf("%s", s);
    int len = strlen(s);

    // TODO: Reverse the string and print
    // for (int i = len - 1; i >= 0; i--) {
    //     printf("%c", s[i]);
    // }
    // printf("\\n");

    return 0;
}`,
    },
  },
  {
    id: 'palindrome-check',
    title: 'Palindrome Check',
    description: `Determine if a given string is a palindrome.

A palindrome reads the same forward and backward (e.g., "racecar", "level").`,
    difficulty: 'easy',
    topic: 'Strings',
    inputFormat: 'A single line containing string S.',
    outputFormat: 'Print "Yes" if S is a palindrome, otherwise print "No".',
    constraints: '1 ≤ length of S ≤ 1000. String contains only lowercase letters.',
    sampleInput: 'racecar',
    sampleOutput: 'Yes',
    explanation: 'Compare characters from both ends moving toward the center.',
    testCases: [
      { input: 'racecar', expectedOutput: 'Yes', description: 'Palindrome' },
      { input: 'hello', expectedOutput: 'No', description: 'Not palindrome' },
      { input: 'a', expectedOutput: 'Yes', description: 'Single character' },
      { input: 'abba', expectedOutput: 'Yes', description: 'Even length palindrome' },
    ],
    hiddenTestCases: [
      { input: 'abcba', expectedOutput: 'Yes', description: 'Odd length palindrome' },
      { input: 'abca', expectedOutput: 'No', description: 'Near palindrome' },
      {"input": "abba", "expectedOutput": "Yes", "description": "Even-length palindrome"},
      {"input": "algorithm", "expectedOutput": "No", "description": "Non-palindrome"},
      {"input": "a", "expectedOutput": "Yes", "description": "Single-character palindrome"}
    ],
    starterCode: {
      python: `def solve():
    s = input().strip()

    # TODO: Check if string is palindrome
    # result = "Yes" if ... else "No"

    print(result)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>
#include <string.h>

int main() {
    char s[1001];
    scanf("%s", s);
    int len = strlen(s);

    // TODO: Check if string is palindrome
    // int isPalindrome = 1;
    // for (int i = 0; i < len / 2; i++) {
    //     if (s[i] != s[len - 1 - i]) {
    //         isPalindrome = 0;
    //         break;
    //     }
    // }

    // printf("%s\\n", isPalindrome ? "Yes" : "No");
    return 0;
}`,
    },
  },
  {
    id: 'count-vowels',
    title: 'Count Vowels',
    description: `Count the number of vowels (a, e, i, o, u) in a given string.

Consider both uppercase and lowercase vowels.`,
    difficulty: 'easy',
    topic: 'Strings',
    inputFormat: 'A single line containing string S.',
    outputFormat: 'Print the count of vowels in S.',
    constraints: '1 ≤ length of S ≤ 1000',
    sampleInput: 'Hello World',
    sampleOutput: '3',
    explanation: 'Vowels in "Hello World": e, o, o = 3 vowels.',
    testCases: [
      { input: 'Hello World', expectedOutput: '3', description: 'Mixed case' },
      { input: 'aeiou', expectedOutput: '5', description: 'All vowels' },
      { input: 'bcdfg', expectedOutput: '0', description: 'No vowels' },
      { input: 'PYTHON', expectedOutput: '1', description: 'Uppercase only' },
    ],
    hiddenTestCases: [
      { input: 'Code Yaar', expectedOutput: '4', description: 'With space' },
      { input: 'AEIOUaeiou', expectedOutput: '10', description: 'All vowels both cases' },
      {"input": "programming", "expectedOutput": "3", "description": "Three vowels"},
      {"input": "sky", "expectedOutput": "0", "description": "No vowels"},
      {"input": "beautiful", "expectedOutput": "5", "description": "Multiple vowels"}
    ],
    starterCode: {
      python: `def solve():
    s = input().strip().lower()

    # TODO: Count vowels (a, e, i, o, u)
    # vowels = set('aeiou')
    # count = sum(1 for c in s if c in vowels)

    print(count)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main() {
    char s[1001];
    fgets(s, 1001, stdin);

    // TODO: Count vowels (a, e, i, o, u)
    // int count = 0;
    // for (int i = 0; s[i]; i++) {
    //     char c = tolower(s[i]);
    //     if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') {
    //         count++;
    //     }
    // }

    printf("%d\\n", count);
    return 0;
}`,
    },
  },
  {
    id: 'array-sum',
    title: 'Array Sum',
    description: `Given an array of N integers, find the sum of all elements.

This is a fundamental array operation.`,
    difficulty: 'easy',
    topic: 'Arrays',
    inputFormat: 'First line: integer N (size of array). Second line: N space-separated integers.',
    outputFormat: 'Print the sum of all array elements.',
    constraints: '1 ≤ N ≤ 1000, -1000 ≤ each element ≤ 1000',
    sampleInput: `5
1 2 3 4 5`,
    sampleOutput: '15',
    explanation: '1 + 2 + 3 + 4 + 5 = 15.',
    testCases: [
      { input: '5\n1 2 3 4 5', expectedOutput: '15', description: 'Positive numbers' },
      { input: '3\n-1 0 1', expectedOutput: '0', description: 'Mixed with zero' },
      { input: '1\n42', expectedOutput: '42', description: 'Single element' },
      { input: '4\n-5 -5 -5 -5', expectedOutput: '-20', description: 'All negative' },
    ],
    hiddenTestCases: [
      { input: '5\n1000 1000 1000 1000 1000', expectedOutput: '5000', description: 'Max values' },
      { input: '6\n1 2 3 4 5 6', expectedOutput: '21', description: 'Sequential' },
      {"input": "1\n-1000", "expectedOutput": "-1000", "description": "Single negative element"},
      {"input": "4\n1 -1 2 -2", "expectedOutput": "0", "description": "Positive and negative cancellation"},
      {"input": "6\n1000 1000 1000 -1000 -1000 -1000", "expectedOutput": "0", "description": "Boundary values"}
    ],
    starterCode: {
      python: `def solve():
    n = int(input())
    arr = list(map(int, input().split()))

    # TODO: Calculate sum of array elements
    # total = ...

    print(total)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);

    // TODO: Calculate sum of array elements
    // long long sum = 0;
    // for (int i = 0; i < n; i++) {
    //     int x;
    //     scanf("%d", &x);
    //     sum += x;
    // }

    printf("%lld\\n", sum);
    return 0;
}`,
    },
  },
  {
    id: 'array-max',
    title: 'Maximum Element in Array',
    description: `Find the maximum element in an array of N integers.`,
    difficulty: 'easy',
    topic: 'Arrays',
    inputFormat: 'First line: integer N. Second line: N space-separated integers.',
    outputFormat: 'Print the maximum element.',
    constraints: '1 ≤ N ≤ 1000, -10^6 ≤ each element ≤ 10^6',
    sampleInput: `6
3 7 2 9 1 5`,
    sampleOutput: '9',
    explanation: 'The largest element is 9.',
    testCases: [
      { input: '6\n3 7 2 9 1 5', expectedOutput: '9', description: 'Standard case' },
      { input: '1\n100', expectedOutput: '100', description: 'Single element' },
      { input: '4\n-5 -1 -10 -3', expectedOutput: '-1', description: 'All negative' },
      { input: '5\n7 7 7 7 7', expectedOutput: '7', description: 'All equal' },
    ],
    hiddenTestCases: [
      { input: '3\n1000000 -1000000 0', expectedOutput: '1000000', description: 'Max constraint' },
      { input: '7\n1 3 5 7 9 11 13', expectedOutput: '13', description: 'Odd numbers' },
      {"input": "1\n-999999", "expectedOutput": "-999999", "description": "Single element"},
      {"input": "5\n-10 -20 -30 -40 -50", "expectedOutput": "-10", "description": "All negative"},
      {"input": "4\n1000000 -1000000 0 999999", "expectedOutput": "1000000", "description": "Upper boundary"}
    ],
    starterCode: {
      python: `def solve():
    n = int(input())
    arr = list(map(int, input().split()))

    # TODO: Find maximum element
    # max_val = ...

    print(max_val)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>
#include <limits.h>

int main() {
    int n;
    scanf("%d", &n);

    // TODO: Find maximum element
    // int max_val = INT_MIN;
    // for (int i = 0; i < n; i++) {
    //     int x;
    //     scanf("%d", &x);
    //     if (x > max_val) max_val = x;
    // }

    printf("%d\\n", max_val);
    return 0;
}`,
    },
  },
  {
    id: 'find-element',
    title: 'Find Element in Array',
    description: `Given an array of N integers and a target value X, determine if X exists in the array.`,
    difficulty: 'easy',
    topic: 'Arrays',
    inputFormat: 'First line: N and X. Second line: N space-separated integers.',
    outputFormat: 'Print "Yes" if X is found, otherwise "No".',
    constraints: '1 ≤ N ≤ 1000, -10^6 ≤ elements, X ≤ 10^6',
    sampleInput: `5 7
1 3 7 9 2`,
    sampleOutput: 'Yes',
    explanation: '7 is present at index 2 (0-based).',
    testCases: [
      { input: '5 7\n1 3 7 9 2', expectedOutput: 'Yes', description: 'Element found' },
      { input: '4 10\n1 2 3 4', expectedOutput: 'No', description: 'Not found' },
      { input: '1 5\n5', expectedOutput: 'Yes', description: 'Single element match' },
      { input: '3 0\n-1 0 1', expectedOutput: 'Yes', description: 'Zero target' },
    ],
    hiddenTestCases: [
      { input: '6 100\n10 20 30 40 50 60', expectedOutput: 'No', description: 'Not found larger' },
      { input: '5 7\n7 7 7 7 7', expectedOutput: 'Yes', description: 'All same as target' },
      {"input": "4 12\n1 5 9 12", "expectedOutput": "Yes", "description": "Target at end"},
      {"input": "5 -4\n1 2 3 4 5", "expectedOutput": "No", "description": "Target absent"},
      {"input": "1 0\n0", "expectedOutput": "Yes", "description": "Single-element match"}
    ],
    starterCode: {
      python: `def solve():
    n, x = map(int, input().split())
    arr = list(map(int, input().split()))

    # TODO: Check if x exists in array
    # found = ...

    print("Yes" if found else "No")

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int main() {
    int n, x;
    scanf("%d %d", &n, &x);

    // TODO: Check if x exists in array
    // int found = 0;
    // for (int i = 0; i < n; i++) {
    //     int val;
    //     scanf("%d", &val);
    //     if (val == x) found = 1;
    // }

    printf("%s\\n", found ? "Yes" : "No");
    return 0;
}`,
    },
  },
  {
    id: 'bubble-sort',
    title: 'Bubble Sort',
    description: `Sort an array of N integers using the bubble sort algorithm.

Bubble sort repeatedly steps through the list, compares adjacent elements, and swaps them if they are in the wrong order.`,
    difficulty: 'medium',
    topic: 'Searching & Sorting',
    inputFormat: 'First line: integer N. Second line: N space-separated integers.',
    outputFormat: 'Print the sorted array (space-separated).',
    constraints: '1 ≤ N ≤ 100, -1000 ≤ each element ≤ 1000',
    sampleInput: `6
64 34 25 12 22 11`,
    sampleOutput: '11 12 22 25 34 64',
    explanation: 'Bubble sort repeatedly swaps adjacent elements until the array is sorted.',
    testCases: [
      { input: '6\n64 34 25 12 22 11', expectedOutput: '11 12 22 25 34 64', description: 'Standard case' },
      { input: '5\n5 4 3 2 1', expectedOutput: '1 2 3 4 5', description: 'Reverse sorted' },
      { input: '1\n42', expectedOutput: '42', description: 'Single element' },
      { input: '4\n1 2 3 4', expectedOutput: '1 2 3 4', description: 'Already sorted' },
    ],
    hiddenTestCases: [
      { input: '7\n3 1 4 1 5 9 2', expectedOutput: '1 1 2 3 4 5 9', description: 'With duplicates' },
      { input: '5\n-3 -1 -4 -2 -5', expectedOutput: '-5 -4 -3 -2 -1', description: 'Negative numbers' },
      {"input": "1\n7", "expectedOutput": "7", "description": "Single element"},
      {"input": "5\n3 3 -1 8 0", "expectedOutput": "-1 0 3 3 8", "description": "Duplicates and negatives"},
      {"input": "6\n1000 -1000 0 500 -500 1", "expectedOutput": "-1000 -500 0 1 500 1000", "description": "Full value range"}
    ],
    starterCode: {
      python: `def solve():
    n = int(input())
    arr = list(map(int, input().split()))

    # TODO: Implement bubble sort
    # for i in range(n):
    #     for j in range(0, n - i - 1):
    #         if arr[j] > arr[j + 1]:
    #             arr[j], arr[j + 1] = arr[j + 1], arr[j]

    print(' '.join(map(str, arr)))

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);
    int arr[100];
    for (int i = 0; i < n; i++) {
        scanf("%d", &arr[i]);
    }

    // TODO: Implement bubble sort
    // for (int i = 0; i < n - 1; i++) {
    //     for (int j = 0; j < n - i - 1; j++) {
    //         if (arr[j] > arr[j + 1]) {
    //             int temp = arr[j];
    //             arr[j] = arr[j + 1];
    //             arr[j + 1] = temp;
    //         }
    //     }
    // }

    for (int i = 0; i < n; i++) {
        printf("%d", arr[i]);
        if (i < n - 1) printf(" ");
    }
    printf("\\n");
    return 0;
}`,
    },
  },
  {
    id: 'binary-search',
    title: 'Binary Search',
    description: `Given a sorted array of N integers and a target X, find the index of X using binary search.

If X is not found, return -1. Use 0-based indexing.`,
    difficulty: 'medium',
    topic: 'Searching & Sorting',
    inputFormat: 'First line: N and X. Second line: N sorted space-separated integers.',
    outputFormat: 'Print the 0-based index of X, or -1 if not found.',
    constraints: '1 ≤ N ≤ 1000, -10^6 ≤ elements, X ≤ 10^6. Array is sorted in ascending order.',
    sampleInput: `7 25
11 12 22 25 34 64 90`,
    sampleOutput: '3',
    explanation: '25 is at index 3 (0-based) in the sorted array.',
    testCases: [
      { input: '7 25\n11 12 22 25 34 64 90', expectedOutput: '3', description: 'Element found' },
      { input: '5 10\n1 2 3 4 5', expectedOutput: '-1', description: 'Not found' },
      { input: '1 5\n5', expectedOutput: '0', description: 'Single element match' },
      { input: '6 1\n1 2 3 4 5 6', expectedOutput: '0', description: 'First element' },
    ],
    hiddenTestCases: [
      { input: '6 6\n1 2 3 4 5 6', expectedOutput: '5', description: 'Last element' },
      { input: '5 3\n1 3 3 3 5', expectedOutput: '1', description: 'Duplicates - first occurrence' },
      {"input": "5 9\n1 3 5 7 9", "expectedOutput": "4", "description": "Target at end"},
      {"input": "5 1\n1 3 5 7 9", "expectedOutput": "0", "description": "Target at start"},
      {"input": "4 6\n2 4 8 10", "expectedOutput": "-1", "description": "Target absent"}
    ],
    starterCode: {
      python: `def solve():
    n, x = map(int, input().split())
    arr = list(map(int, input().split()))

    # TODO: Implement binary search
    # left, right = 0, n - 1
    # while left <= right:
    #     mid = (left + right) // 2
    #     if arr[mid] == x:
    #         print(mid)
    #         return
    #     elif arr[mid] < x:
    #         left = mid + 1
    #     else:
    #         right = mid - 1
    # print(-1)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int main() {
    int n, x;
    scanf("%d %d", &n, &x);
    int arr[1000];
    for (int i = 0; i < n; i++) {
        scanf("%d", &arr[i]);
    }

    // TODO: Implement binary search
    // int left = 0, right = n - 1, result = -1;
    // while (left <= right) {
    //     int mid = left + (right - left) / 2;
    //     if (arr[mid] == x) {
    //         result = mid;
    //         break;
    //     } else if (arr[mid] < x) {
    //         left = mid + 1;
    //     } else {
    //         right = mid - 1;
    //     }
    // }

    printf("%d\\n", result);
    return 0;
}`,
    },
  },
  {
    id: 'two-sum',
    title: 'Two Sum',
    description: `Given an array of N integers and a target sum T, find two distinct indices i and j such that arr[i] + arr[j] = T.

Return the indices (0-based) in ascending order. If no such pair exists, print -1.`,
    difficulty: 'medium',
    topic: 'Arrays',
    inputFormat: 'First line: N and T. Second line: N space-separated integers.',
    outputFormat: 'Print two indices i j (i < j) or -1 if no pair exists.',
    constraints: '2 ≤ N ≤ 1000, -10^6 ≤ elements, T ≤ 10^6',
    sampleInput: `4 9
2 7 11 15`,
    sampleOutput: '0 1',
    explanation: 'arr[0] + arr[1] = 2 + 7 = 9.',
    testCases: [
      { input: '4 9\n2 7 11 15', expectedOutput: '0 1', description: 'Standard case' },
      { input: '3 6\n3 2 4', expectedOutput: '1 2', description: 'Second and third' },
      { input: '3 6\n3 3 3', expectedOutput: '0 1', description: 'Duplicate values' },
      { input: '4 10\n1 2 3 4', expectedOutput: '-1', description: 'No solution' },
    ],
    hiddenTestCases: [
      { input: '5 0\n-2 -1 0 1 2', expectedOutput: '0 4', description: 'Negative numbers' },
      { input: '6 100\n10 20 30 40 50 60', expectedOutput: '3 5', description: 'Larger values' },
      {"input": "5 10\n1 2 3 7 8", "expectedOutput": "1 4", "description": "Pair away from start"},
      {"input": "3 6\n3 3 3", "expectedOutput": "0 1", "description": "Duplicate values"},
      {"input": "4 100\n1 2 3 4", "expectedOutput": "-1", "description": "No valid pair"}
    ],
    starterCode: {
      python: `def solve():
    n, target = map(int, input().split())
    arr = list(map(int, input().split()))

    # TODO: Find two indices that sum to target
    # seen = {}
    # for i, num in enumerate(arr):
    #     complement = target - num
    #     if complement in seen:
    #         print(seen[complement], i)
    #         return
    #     seen[num] = i
    # print(-1)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int main() {
    int n, target;
    scanf("%d %d", &n, &target);
    int arr[1000];
    for (int i = 0; i < n; i++) {
        scanf("%d", &arr[i]);
    }

    // TODO: Find two indices that sum to target
    // int found = 0;
    // for (int i = 0; i < n - 1 && !found; i++) {
    //     for (int j = i + 1; j < n; j++) {
    //         if (arr[i] + arr[j] == target) {
    //             printf("%d %d\\n", i, j);
    //             found = 1;
    //             break;
    //         }
    //     }
    // }
    // if (!found) {
    //     printf("-1\\n");
    // }

    return 0;
}`,
    },
  },
  {
    id: 'prime-check',
    title: 'Prime Number Check',
    description: `Determine if a given integer N is a prime number.

A prime number is a natural number greater than 1 that has no positive divisors other than 1 and itself.`,
    difficulty: 'medium',
    topic: 'Functions & Recursion',
    inputFormat: 'A single integer N.',
    outputFormat: 'Print "Prime" if N is prime, otherwise "Not Prime".',
    constraints: '1 ≤ N ≤ 10^9',
    sampleInput: '17',
    sampleOutput: 'Prime',
    explanation: '17 has no divisors other than 1 and 17.',
    testCases: [
      { input: '17', expectedOutput: 'Prime', description: 'Prime number' },
      { input: '15', expectedOutput: 'Not Prime', description: 'Composite (3*5)' },
      { input: '1', expectedOutput: 'Not Prime', description: '1 is not prime' },
      { input: '2', expectedOutput: 'Prime', description: 'Smallest prime' },
    ],
    hiddenTestCases: [
      { input: '97', expectedOutput: 'Prime', description: 'Larger prime' },
      { input: '100', expectedOutput: 'Not Prime', description: 'Even composite' },
      {"input": "1", "expectedOutput": "Not Prime", "description": "One is not prime"},
      {"input": "2", "expectedOutput": "Prime", "description": "Smallest prime"},
      {"input": "1000000000", "expectedOutput": "Not Prime", "description": "Large composite"}
    ],
    starterCode: {
      python: `def solve():
    n = int(input())

    # TODO: Check if n is prime
    # if n < 2:
    #     print("Not Prime")
    #     return
    # for i in range(2, int(n**0.5) + 1):
    #     if n % i == 0:
    #         print("Not Prime")
    #         return
    # print("Prime")

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>
#include <math.h>

int main() {
    int n;
    scanf("%d", &n);

    // TODO: Check if n is prime
    // if (n < 2) {
    //     printf("Not Prime\\n");
    //     return 0;
    // }
    // int isPrime = 1;
    // for (int i = 2; i <= (int)sqrt(n); i++) {
    //     if (n % i == 0) {
    //         isPrime = 0;
    //         break;
    //     }
    // }
    // printf("%s\\n", isPrime ? "Prime" : "Not Prime");

    return 0;
}`,
    },
  },
  {
    id: 'gcd',
    title: 'Greatest Common Divisor (GCD)',
    description: `Find the greatest common divisor of two integers A and B using the Euclidean algorithm.

The GCD is the largest positive integer that divides both A and B without leaving a remainder.`,
    difficulty: 'medium',
    topic: 'Functions & Recursion',
    inputFormat: 'Two space-separated integers A and B.',
    outputFormat: 'Print the GCD of A and B.',
    constraints: '1 ≤ A, B ≤ 10^9',
    sampleInput: '48 18',
    sampleOutput: '6',
    explanation: 'GCD(48, 18): 48 % 18 = 12, 18 % 12 = 6, 12 % 6 = 0. GCD = 6.',
    testCases: [
      { input: '48 18', expectedOutput: '6', description: 'Standard case' },
      { input: '17 13', expectedOutput: '1', description: 'Coprime numbers' },
      { input: '100 25', expectedOutput: '25', description: 'One divides other' },
      { input: '7 7', expectedOutput: '7', description: 'Equal numbers' },
    ],
    hiddenTestCases: [
      { input: '1000000000 500000000', expectedOutput: '500000000', description: 'Large numbers' },
      { input: '12345 67890', expectedOutput: '15', description: 'Medium values' },
      {"input": "24 36", "expectedOutput": "12", "description": "Common factors"},
      {"input": "1000000000 999999999", "expectedOutput": "1", "description": "Large coprime values"},
      {"input": "81 27", "expectedOutput": "27", "description": "One value divides the other"}
    ],
    starterCode: {
      python: `def gcd(a, b):
    # TODO: Implement Euclidean algorithm
    # while b:
    #     a, b = b, a % b
    # return a

def solve():
    a, b = map(int, input().split())
    print(gcd(a, b))

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int gcd(int a, int b) {
    // TODO: Implement Euclidean algorithm
    // while (b != 0) {
    //     int temp = b;
    //     b = a % b;
    //     a = temp;
    // }
    // return a;
}

int main() {
    long long a, b;
    scanf("%lld %lld", &a, &b);
    printf("%lld\\n", gcd(a, b));
    return 0;
}`,
    },
  },
  {
    id: 'lcm',
    title: 'Least Common Multiple (LCM)',
    description: `Find the least common multiple of two integers A and B.

The LCM is the smallest positive integer that is divisible by both A and B.
Use the relationship: LCM(a, b) = |a * b| / GCD(a, b).`,
    difficulty: 'medium',
    topic: 'Functions & Recursion',
    inputFormat: 'Two space-separated integers A and B.',
    outputFormat: 'Print the LCM of A and B.',
    constraints: '1 ≤ A, B ≤ 10^5',
    sampleInput: '12 18',
    sampleOutput: '36',
    explanation: 'GCD(12, 18) = 6. LCM = (12 * 18) / 6 = 216 / 6 = 36.',
    testCases: [
      { input: '12 18', expectedOutput: '36', description: 'Standard case' },
      { input: '7 5', expectedOutput: '35', description: 'Coprime' },
      { input: '10 5', expectedOutput: '10', description: 'One divides other' },
      { input: '8 8', expectedOutput: '8', description: 'Equal numbers' },
    ],
    hiddenTestCases: [
      { input: '100 200', expectedOutput: '200', description: 'Multiple relationship' },
      { input: '21 6', expectedOutput: '42', description: 'Medium values' },
      {"input": "1 99999", "expectedOutput": "99999", "description": "LCM with one"},
      {"input": "99999 99998", "expectedOutput": "9999700002", "description": "Large relatively-prime values"},
      {"input": "21 6", "expectedOutput": "42", "description": "Shared factors"}
    ],
    starterCode: {
      python: `def gcd(a, b):
    # TODO: Implement Euclidean algorithm
    # while b:
    #     a, b = b, a % b
    # return a

def solve():
    a, b = map(int, input().split())
    lcm = abs(a * b) // gcd(a, b)
    print(lcm)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

long long gcd(long long a, long long b) {
    // TODO: Implement Euclidean algorithm
    // while (b != 0) {
    //     long long temp = b;
    //     b = a % b;
    //     a = temp;
    // }
    // return a;
}

int main() {
    long long a, b;
    scanf("%lld %lld", &a, &b);
    long long result = (a / gcd(a, b)) * b;
    printf("%lld\\n", result);
    return 0;
}`,
    },
  },
  {
    id: 'power-function',
    title: 'Power Function',
    description: `Calculate A^B (A raised to the power B) efficiently using binary exponentiation.

Binary exponentiation reduces the time complexity from O(B) to O(log B).`,
    difficulty: 'medium',
    topic: 'Functions & Recursion',
    inputFormat: 'Two space-separated integers A and B.',
    outputFormat: 'Print A^B.',
    constraints: '0 ≤ A ≤ 10, 0 ≤ B ≤ 10. Result fits in 64-bit integer.',
    sampleInput: '2 10',
    sampleOutput: '1024',
    explanation: '2^10 = 1024. Binary exponentiation: 2^10 = (2^5)^2 = ((2^2)^2 * 2)^2...',
    testCases: [
      { input: '2 10', expectedOutput: '1024', description: 'Standard case' },
      { input: '5 0', expectedOutput: '1', description: 'Power 0 = 1' },
      { input: '0 5', expectedOutput: '0', description: 'Base 0' },
      { input: '3 3', expectedOutput: '27', description: 'Small values' },
    ],
    hiddenTestCases: [
      { input: '10 10', expectedOutput: '10000000000', description: 'Max values' },
      { input: '2 0', expectedOutput: '1', description: 'Any^0 = 1' },
      {"input": "5 0", "expectedOutput": "1", "description": "Exponent zero"},
      {"input": "3 4", "expectedOutput": "81", "description": "Small power"},
      {"input": "10 10", "expectedOutput": "10000000000", "description": "Maximum result"}
    ],
    starterCode: {
      python: `def power(a, b):
    # TODO: Implement binary exponentiation
    # result = 1
    # while b > 0:
    #     if b % 2 == 1:
    #         result *= a
    #     a *= a
    #     b //= 2
    # return result

def solve():
    a, b = map(int, input().split())
    print(power(a, b))

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

long long power(long long a, long long b) {
    // TODO: Implement binary exponentiation
    // long long result = 1;
    // while (b > 0) {
    //     if (b % 2 == 1) {
    //         result *= a;
    //     }
    //     a *= a;
    //     b /= 2;
    // }
    // return result;
}

int main() {
    long long a, b;
    scanf("%lld %lld", &a, &b);
    printf("%lld\\n", power(a, b));
    return 0;
}`,
    },
  },
  {
    id: 'count-digits',
    title: 'Count Digits',
    description: `Count the number of digits in a given integer N.`,
    difficulty: 'easy',
    topic: 'Variables & Basics',
    inputFormat: 'A single integer N.',
    outputFormat: 'Print the number of digits in N.',
    constraints: '0 ≤ N ≤ 10^9',
    sampleInput: '12345',
    sampleOutput: '5',
    explanation: '12345 has 5 digits.',
    testCases: [
      { input: '12345', expectedOutput: '5', description: 'Standard case' },
      { input: '0', expectedOutput: '1', description: 'Zero has 1 digit' },
      { input: '7', expectedOutput: '1', description: 'Single digit' },
      { input: '1000000', expectedOutput: '7', description: 'Power of 10' },
    ],
    hiddenTestCases: [
      { input: '999999999', expectedOutput: '9', description: 'Max 9 digits' },
      { input: '10', expectedOutput: '2', description: 'Two digits' },
      {"input": "0", "expectedOutput": "1", "description": "Zero has one digit"},
      {"input": "1000000000", "expectedOutput": "10", "description": "Ten-digit boundary"},
      {"input": "999999999", "expectedOutput": "9", "description": "Nine-digit value"}
    ],
    starterCode: {
      python: `def solve():
    n = int(input())

    # TODO: Count digits in n
    # if n == 0:
    #     print(1)
    #     return
    # count = 0
    # while n > 0:
    #     n //= 10
    #     count += 1

    print(count)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int main() {
    long long n;
    scanf("%lld", &n);

    // TODO: Count digits in n
    // if (n == 0) {
    //     printf("1\\n");
    //     return 0;
    // }
    // int count = 0;
    // while (n > 0) {
    //     n /= 10;
    //     count++;
    // }

    printf("%d\\n", count);
    return 0;
}`,
    },
  },
  {
    id: 'sum-of-digits',
    title: 'Sum of Digits',
    description: `Calculate the sum of all digits in a given integer N.`,
    difficulty: 'easy',
    topic: 'Variables & Basics',
    inputFormat: 'A single integer N.',
    outputFormat: 'Print the sum of digits of N.',
    constraints: '0 ≤ N ≤ 10^9',
    sampleInput: '12345',
    sampleOutput: '15',
    explanation: '1 + 2 + 3 + 4 + 5 = 15.',
    testCases: [
      { input: '12345', expectedOutput: '15', description: 'Standard case' },
      { input: '0', expectedOutput: '0', description: 'Zero' },
      { input: '999', expectedOutput: '27', description: 'All 9s' },
      { input: '1000', expectedOutput: '1', description: 'With zeros' },
    ],
    hiddenTestCases: [
      { input: '987654321', expectedOutput: '45', description: 'Descending digits' },
      { input: '5', expectedOutput: '5', description: 'Single digit' },
      {"input": "0", "expectedOutput": "0", "description": "Zero"},
      {"input": "999999999", "expectedOutput": "81", "description": "All nines"},
      {"input": "1000000000", "expectedOutput": "1", "description": "Power of ten"}
    ],
    starterCode: {
      python: `def solve():
    n = int(input())

    # TODO: Calculate sum of digits
    # total = 0
    # while n > 0:
    #     total += n % 10
    #     n //= 10

    print(total)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int main() {
    long long n;
    scanf("%lld", &n);

    // TODO: Calculate sum of digits
    // int sum = 0;
    // while (n > 0) {
    //     sum += n % 10;
    //     n /= 10;
    // }

    printf("%d\\n", sum);
    return 0;
}`,
    },
  },
  {
    id: 'reverse-number',
    title: 'Reverse a Number',
    description: `Reverse the digits of a given integer N.

For example, 12345 becomes 54321. Leading zeros are dropped.`,
    difficulty: 'easy',
    topic: 'Variables & Basics',
    inputFormat: 'A single integer N.',
    outputFormat: 'Print the reversed number.',
    constraints: '0 ≤ N ≤ 10^9',
    sampleInput: '12345',
    sampleOutput: '54321',
    explanation: 'Digits reversed: 54321.',
    testCases: [
      { input: '12345', expectedOutput: '54321', description: 'Standard case' },
      { input: '1000', expectedOutput: '1', description: 'Trailing zeros dropped' },
      { input: '0', expectedOutput: '0', description: 'Zero' },
      { input: '5', expectedOutput: '5', description: 'Single digit' },
    ],
    hiddenTestCases: [
      { input: '120030', expectedOutput: '30021', description: 'With internal zeros' },
      { input: '987654321', expectedOutput: '123456789', description: 'Max range' },
      {"input": "0", "expectedOutput": "0", "description": "Zero"},
      {"input": "1200", "expectedOutput": "21", "description": "Trailing zeros become leading zeros"},
      {"input": "1000000000", "expectedOutput": "1", "description": "Power of ten"}
    ],
    starterCode: {
      python: `def solve():
    n = int(input())

    # TODO: Reverse the number
    # reversed_num = 0
    # while n > 0:
    #     reversed_num = reversed_num * 10 + n % 10
    #     n //= 10

    print(reversed_num)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int main() {
    long long n;
    scanf("%lld", &n);

    // TODO: Reverse the number
    // long long reversed = 0;
    // while (n > 0) {
    //     reversed = reversed * 10 + n % 10;
    //     n /= 10;
    // }

    printf("%lld\\n", reversed);
    return 0;
}`,
    },
  },
  {
    id: 'fizzbuzz',
    title: 'FizzBuzz',
    description: `Print numbers from 1 to N with the following rules:
- For multiples of 3, print "Fizz"
- For multiples of 5, print "Buzz"
- For multiples of both 3 and 5, print "FizzBuzz"
- Otherwise, print the number itself`,
    difficulty: 'easy',
    topic: 'Conditionals & Loops',
    inputFormat: 'A single integer N.',
    outputFormat: 'Print N lines with the FizzBuzz sequence.',
    constraints: '1 ≤ N ≤ 100',
    sampleInput: '15',
    sampleOutput: `1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
FizzBuzz`,
    explanation: 'Apply the rules for each number from 1 to N.',
    testCases: [
      { input: '3', expectedOutput: '1\n2\nFizz', description: 'Small N' },
      { input: '5', expectedOutput: '1\n2\nFizz\n4\nBuzz', description: 'Up to 5' },
      { input: '1', expectedOutput: '1', description: 'N=1' },
      { input: '15', expectedOutput: '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz', description: 'Full example' },
    ],
    hiddenTestCases: [
      { input: '30', expectedOutput: '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz\n16\n17\nFizz\n19\nBuzz\nFizz\n22\n23\nFizz\nBuzz\n26\nFizz\n28\n29\nFizzBuzz', description: 'Up to 30' },
      { input: '10', expectedOutput: '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz', description: 'Up to 10' },
      {"input": "1", "expectedOutput": "1", "description": "First value only"},
      {"input": "5", "expectedOutput": "1\n2\nFizz\n4\nBuzz", "description": "First Buzz"},
      {"input": "16", "expectedOutput": "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz\n16", "description": "First value after FizzBuzz"}
    ],
    starterCode: {
      python: `def solve():
    n = int(input())

    # TODO: Implement FizzBuzz
    # for i in range(1, n + 1):
    #     if i % 15 == 0:
    #         print("FizzBuzz")
    #     elif i % 3 == 0:
    #         print("Fizz")
    #     elif i % 5 == 0:
    #         print("Buzz")
    #     else:
    #         print(i)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);

    // TODO: Implement FizzBuzz
    // for (int i = 1; i <= n; i++) {
    //     if (i % 15 == 0) {
    //         printf("FizzBuzz\\n");
    //     } else if (i % 3 == 0) {
    //         printf("Fizz\\n");
    //     } else if (i % 5 == 0) {
    //         printf("Buzz\\n");
    //     } else {
    //         printf("%d\\n", i);
    //     }
    // }

    return 0;
}`,
    },
  },
  {
    id: 'pattern-printing',
    title: 'Right Triangle Pattern',
    description: `Print a right-angled triangle pattern of height N using asterisks (*).

For N = 5:
*
**
***
****
*****`,
    difficulty: 'easy',
    topic: 'Conditionals & Loops',
    inputFormat: 'A single integer N.',
    outputFormat: 'Print N lines forming a right triangle.',
    constraints: '1 ≤ N ≤ 20',
    sampleInput: '5',
    sampleOutput: `*
**
***
****
*****`,
    explanation: 'Line i (1-indexed) has i asterisks.',
    testCases: [
      { input: '1', expectedOutput: '*', description: 'Single line' },
      { input: '3', expectedOutput: '*\n**\n***', description: 'Three lines' },
      { input: '5', expectedOutput: '*\n**\n***\n****\n*****', description: 'Five lines' },
      { input: '2', expectedOutput: '*\n**', description: 'Two lines' },
    ],
    hiddenTestCases: [
      { input: '4', expectedOutput: '*\n**\n***\n****', description: 'Four lines' },
      { input: '6', expectedOutput: '*\n**\n***\n****\n*****\n******', description: 'Six lines' },
      {"input": "1", "expectedOutput": "*", "description": "Single row"},
      {"input": "3", "expectedOutput": "*\n**\n***", "description": "Three rows"},
      {"input": "7", "expectedOutput": "*\n**\n***\n****\n*****\n******\n*******", "description": "Seven rows"}
    ],
    starterCode: {
      python: `def solve():
    n = int(input())

    # TODO: Print right triangle pattern
    # for i in range(1, n + 1):
    #     print('*' * i)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);

    // TODO: Print right triangle pattern
    // for (int i = 1; i <= n; i++) {
    //     for (int j = 0; j < i; j++) {
    //         printf("*");
    //     }
    //     printf("\\n");
    // }

    return 0;
}`,
    },
  },
  {
    id: 'string-length',
    title: 'String Length',
    description: `Find the length of a given string S (without using built-in length functions).`,
    difficulty: 'easy',
    topic: 'Strings',
    inputFormat: 'A single line containing string S.',
    outputFormat: 'Print the length of S.',
    constraints: '1 ≤ length of S ≤ 1000',
    sampleInput: 'CodeYaar',
    sampleOutput: '8',
    explanation: 'C-o-d-e-Y-a-a-r = 8 characters.',
    testCases: [
      { input: 'CodeYaar', expectedOutput: '8', description: 'Standard case' },
      { input: 'a', expectedOutput: '1', description: 'Single character' },
      { input: 'Hello World', expectedOutput: '11', description: 'With space' },
      { input: '12345', expectedOutput: '5', description: 'Numbers' },
    ],
    hiddenTestCases: [
      { input: 'Programming', expectedOutput: '11', description: 'Longer word' },
      { input: 'Hi', expectedOutput: '2', description: 'Two characters' },
      {"input": "Code Saathi", "expectedOutput": "11", "description": "String with one space"},
      {"input": "x", "expectedOutput": "1", "description": "Single character"},
      {"input": "Hello World 2026", "expectedOutput": "16", "description": "Multiple spaces"}
    ],
    starterCode: {
      python: `def solve():
    s = input()

    # TODO: Count characters in string
    # count = 0
    # for _ in s:
    #     count += 1

    print(count)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int main() {
    char s[1001];
    fgets(s, 1001, stdin);

    // TODO: Count characters in string
    // int len = 0;
    // while (s[len] && s[len] != '\\n') {
    //     len++;
    // }

    printf("%d\\n", len);
    return 0;
}`,
    },
  },
  {
    id: 'linear-search',
    title: 'Linear Search',
    description: `Find the index of target value X in an array using linear search.

Return the 0-based index of the first occurrence, or -1 if not found.`,
    difficulty: 'easy',
    topic: 'Searching & Sorting',
    inputFormat: 'First line: N and X. Second line: N space-separated integers.',
    outputFormat: 'Print the 0-based index of X, or -1 if not found.',
    constraints: '1 ≤ N ≤ 1000, -10^6 ≤ elements, X ≤ 10^6',
    sampleInput: `6 22
11 12 22 25 34 64`,
    sampleOutput: '2',
    explanation: '22 is at index 2 (0-based).',
    testCases: [
      { input: '6 22\n11 12 22 25 34 64', expectedOutput: '2', description: 'Found in middle' },
      { input: '5 10\n1 2 3 4 5', expectedOutput: '-1', description: 'Not found' },
      { input: '4 5\n5 5 5 5', expectedOutput: '0', description: 'First occurrence' },
      { input: '1 7\n7', expectedOutput: '0', description: 'Single element' },
    ],
    hiddenTestCases: [
      { input: '7 90\n10 20 30 40 50 60 90', expectedOutput: '6', description: 'Last element' },
      { input: '5 3\n1 3 3 3 5', expectedOutput: '1', description: 'Duplicates' },
      {"input": "6 22\n11 12 22 25 34 64", "expectedOutput": "2", "description": "Target in middle"},
      {"input": "5 7\n1 2 3 4 5", "expectedOutput": "-1", "description": "Target absent"},
      {"input": "1 42\n42", "expectedOutput": "0", "description": "Single-element match"}
    ],
    starterCode: {
      python: `def solve():
    n, x = map(int, input().split())
    arr = list(map(int, input().split()))

    # TODO: Implement linear search
    # for i, val in enumerate(arr):
    #     if val == x:
    #         print(i)
    #         return
    # print(-1)

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int main() {
    int n, x;
    scanf("%d %d", &n, &x);

    // TODO: Implement linear search
    // int index = -1;
    // for (int i = 0; i < n; i++) {
    //     int val;
    //     scanf("%d", &val);
    //     if (val == x && index == -1) {
    //         index = i;
    //     }
    // }

    printf("%d\\n", index);
    return 0;
}`,
    },
  },
  {
    id: 'selection-sort',
    title: 'Selection Sort',
    description: `Sort an array using selection sort algorithm.

Selection sort repeatedly finds the minimum element from the unsorted part and puts it at the beginning.`,
    difficulty: 'medium',
    topic: 'Searching & Sorting',
    inputFormat: 'First line: N. Second line: N space-separated integers.',
    outputFormat: 'Print the sorted array (space-separated).',
    constraints: '1 ≤ N ≤ 100, -1000 ≤ elements ≤ 1000',
    sampleInput: `6
64 25 12 22 11 90`,
    sampleOutput: '11 12 22 25 64 90',
    explanation: 'Selection sort finds minimum and swaps with current position.',
    testCases: [
      { input: '6\n64 25 12 22 11 90', expectedOutput: '11 12 22 25 64 90', description: 'Standard case' },
      { input: '5\n5 4 3 2 1', expectedOutput: '1 2 3 4 5', description: 'Reverse sorted' },
      { input: '1\n42', expectedOutput: '42', description: 'Single element' },
      { input: '4\n1 2 3 4', expectedOutput: '1 2 3 4', description: 'Already sorted' },
    ],
    hiddenTestCases: [
      { input: '5\n3 1 4 1 5', expectedOutput: '1 1 3 4 5', description: 'With duplicates' },
      { input: '6\n-3 -1 -4 -2 -5 -6', expectedOutput: '-6 -5 -4 -3 -2 -1', description: 'Negative numbers' },
      {"input": "1\n9", "expectedOutput": "9", "description": "Single element"},
      {"input": "5\n4 2 4 1 2", "expectedOutput": "1 2 2 4 4", "description": "Duplicates"},
      {"input": "6\n0 -5 9 -1 3 2", "expectedOutput": "-5 -1 0 2 3 9", "description": "Negative and positive values"}
    ],
    starterCode: {
      python: `def solve():
    n = int(input())
    arr = list(map(int, input().split()))

    # TODO: Implement selection sort
    # for i in range(n):
    #     min_idx = i
    #     for j in range(i + 1, n):
    #         if arr[j] < arr[min_idx]:
    #             min_idx = j
    #     arr[i], arr[min_idx] = arr[min_idx], arr[i]

    print(' '.join(map(str, arr)))

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);
    int arr[100];
    for (int i = 0; i < n; i++) {
        scanf("%d", &arr[i]);
    }

    // TODO: Implement selection sort
    // for (int i = 0; i < n - 1; i++) {
    //     int min_idx = i;
    //     for (int j = i + 1; j < n; j++) {
    //         if (arr[j] < arr[min_idx]) {
    //             min_idx = j;
    //         }
    //     }
    //     int temp = arr[i];
    //     arr[i] = arr[min_idx];
    //     arr[min_idx] = temp;
    // }

    for (int i = 0; i < n; i++) {
        printf("%d", arr[i]);
        if (i < n - 1) printf(" ");
    }
    printf("\\n");
    return 0;
}`,
    },
  },
  {
    id: 'insertion-sort',
    title: 'Insertion Sort',
    description: `Sort an array using insertion sort algorithm.

Insertion sort builds the sorted array one element at a time by inserting each new element into its correct position.`,
    difficulty: 'medium',
    topic: 'Searching & Sorting',
    inputFormat: 'First line: N. Second line: N space-separated integers.',
    outputFormat: 'Print the sorted array (space-separated).',
    constraints: '1 ≤ N ≤ 100, -1000 ≤ elements ≤ 1000',
    sampleInput: `6
12 11 13 5 6 7`,
    sampleOutput: '5 6 7 11 12 13',
    explanation: 'Insertion sort shifts elements to make room for the current element.',
    testCases: [
      { input: '6\n12 11 13 5 6 7', expectedOutput: '5 6 7 11 12 13', description: 'Standard case' },
      { input: '5\n5 4 3 2 1', expectedOutput: '1 2 3 4 5', description: 'Reverse sorted' },
      { input: '1\n42', expectedOutput: '42', description: 'Single element' },
      { input: '4\n1 2 3 4', expectedOutput: '1 2 3 4', description: 'Already sorted' },
    ],
    hiddenTestCases: [
      { input: '5\n3 1 4 1 5', expectedOutput: '1 1 3 4 5', description: 'With duplicates' },
      { input: '6\n-3 -1 -4 -2 -5 -6', expectedOutput: '-6 -5 -4 -3 -2 -1', description: 'Negative numbers' },
      {"input": "1\n-7", "expectedOutput": "-7", "description": "Single element"},
      {"input": "5\n5 4 3 2 1", "expectedOutput": "1 2 3 4 5", "description": "Reverse order"},
      {"input": "6\n2 2 1 3 1 2", "expectedOutput": "1 1 2 2 2 3", "description": "Duplicates"}
    ],
    starterCode: {
      python: `def solve():
    n = int(input())
    arr = list(map(int, input().split()))

    # TODO: Implement insertion sort
    # for i in range(1, n):
    #     key = arr[i]
    #     j = i - 1
    #     while j >= 0 and arr[j] > key:
    #         arr[j + 1] = arr[j]
    #         j -= 1
    #     arr[j + 1] = key

    print(' '.join(map(str, arr)))

if __name__ == "__main__":
    solve()`,
      c: `#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);
    int arr[100];
    for (int i = 0; i < n; i++) {
        scanf("%d", &arr[i]);
    }

    // TODO: Implement insertion sort
    // for (int i = 1; i < n; i++) {
    //     int key = arr[i];
    //     int j = i - 1;
    //     while (j >= 0 && arr[j] > key) {
    //         arr[j + 1] = arr[j];
    //         j--;
    //     }
    //     arr[j + 1] = key;
    // }

    for (int i = 0; i < n; i++) {
        printf("%d", arr[i]);
        if (i < n - 1) printf(" ");
    }
    printf("\\n");
    return 0;
}`,
    },
  },
  {
    id: 'longest-increasing-subsequence',
    title: 'Longest Increasing Subsequence',
    description: `Given an integer array, find the length of its longest strictly increasing subsequence. A subsequence is formed by deleting zero or more elements without changing the order of the remaining elements. The selected elements do not need to be contiguous.

You should aim for an O(N log N) solution.`,
    difficulty: 'hard',
    topic: 'Dynamic Programming',
    inputFormat: 'First line: N. Second line: N space-separated integers.',
    outputFormat: 'Print one integer: the length of the longest strictly increasing subsequence.',
    constraints: '1 ≤ N ≤ 200000; -10^9 ≤ A[i] ≤ 10^9',
    sampleInput: `8\n10 9 2 5 3 7 101 18`,
    sampleOutput: '4',
    explanation: 'One longest increasing subsequence is [2, 3, 7, 18], which has length 4. Maintain the smallest possible tail value for each subsequence length and use binary search to update it.',
    testCases: [
      { input: '8\n10 9 2 5 3 7 101 18', expectedOutput: '4', description: 'Standard example' },
      { input: '5\n1 2 3 4 5', expectedOutput: '5', description: 'Already increasing' },
      { input: '6\n5 5 5 5 5 5', expectedOutput: '1', description: 'Equal values are not strictly increasing' },
      { input: '7\n-7 -3 4 5 2 6 8', expectedOutput: '6', description: 'Negative and positive values' },
    ],
    hiddenTestCases: [
      { input: '10\n3 10 2 1 20 4 6 7 8 9', expectedOutput: '6', description: 'Longer sequence with a late increasing run' },
      { input: '9\n1 3 5 4 7 6 8 9 10', expectedOutput: '7', description: 'Multiple choices for the LIS' },
      { input: '5\n2 2 2 2 2', expectedOutput: '1', description: 'Repeated values' },
      { input: '8\n9 8 7 6 5 4 3 2', expectedOutput: '1', description: 'Strictly decreasing' },
      {"input": "1\n42", "expectedOutput": "1", "description": "Single value"},
      {"input": "7\n9 8 7 6 5 4 3", "expectedOutput": "1", "description": "Strictly decreasing"},
      {"input": "9\n1 3 5 4 7 6 8 9 10", "expectedOutput": "7", "description": "Several competing subsequences"}
    ],
    starterCode: {
      python: `def solve():\n    n = int(input())\n    nums = list(map(int, input().split()))\n    # TODO: Find the LIS length in O(n log n).\n    print(result)\n\nif __name__ == "__main__":\n    solve()`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    int *a = malloc((size_t)n * sizeof(int));\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    // TODO: Find the LIS length in O(n log n).\n    printf("%d\\n", result);\n    free(a);\n    return 0;\n}`
    },
  },
  {
    id: 'dijkstra-shortest-paths',
    title: 'Dijkstra: Shortest Paths',
    description: `You are given an undirected weighted graph with N vertices numbered from 1 to N. All edge weights are positive. Given a source vertex S, find the shortest distance from S to every vertex.

Print -1 for a vertex that cannot be reached from S. An efficient priority-queue implementation is expected.`,
    difficulty: 'hard',
    topic: 'Graphs',
    inputFormat: 'First line: N M. Next M lines: U V W describing an undirected edge. Last line: source vertex S.',
    outputFormat: 'Print N space-separated shortest distances in vertex order 1 through N. Use -1 for unreachable vertices.',
    constraints: '1 ≤ N ≤ 100000; 0 ≤ M ≤ 200000; 1 ≤ W ≤ 10^9; 1 ≤ U,V,S ≤ N',
    sampleInput: `5 6\n1 2 2\n1 3 4\n2 3 1\n2 4 7\n3 5 3\n4 5 1\n1`,
    sampleOutput: '0 2 3 7 6',
    explanation: 'Use Dijkstra’s algorithm with a min-priority queue. When a shorter route to a neighbour is found, update its distance and push the new pair into the queue. Ignore stale queue entries.',
    testCases: [
      { input: '5 6\n1 2 2\n1 3 4\n2 3 1\n2 4 7\n3 5 3\n4 5 1\n1', expectedOutput: '0 2 3 7 6', description: 'Standard weighted graph' },
      { input: '3 1\n1 2 4\n1', expectedOutput: '0 4 -1', description: 'Unreachable vertex' },
      { input: '4 5\n1 2 1\n1 3 1\n2 3 1\n2 4 5\n3 4 2\n4', expectedOutput: '3 3 2 0', description: 'Source is the final vertex' },
    ],
    hiddenTestCases: [
      { input: '4 4\n1 2 5\n2 3 2\n1 3 10\n3 4 1\n1', expectedOutput: '0 5 7 8', description: 'Indirect route beats direct edge' },
      { input: '6 5\n1 2 7\n1 3 9\n2 4 2\n3 4 1\n5 6 3\n3', expectedOutput: '9 3 0 1 -1 -1', description: 'Disconnected component' },
      { input: '3 3\n1 2 100000000\n2 3 100000000\n1 3 300000000\n1', expectedOutput: '0 100000000 200000000', description: 'Large path weights' },
      { input: '1 0\n1', expectedOutput: '0', description: 'Single vertex graph' },
      {"input": "4 3\n1 2 5\n2 3 2\n3 4 1\n1", "expectedOutput": "0 5 7 8", "description": "Chain graph"},
      {"input": "4 2\n1 2 4\n3 4 2\n3", "expectedOutput": "-1 -1 0 2", "description": "Disconnected components"},
      {"input": "3 3\n1 2 1\n2 3 2\n1 3 9\n2", "expectedOutput": "1 0 2", "description": "Indirect path is shorter"}
    ],
    starterCode: {
      python: `import heapq\n\ndef solve():\n    n, m = map(int, input().split())\n    graph = [[] for _ in range(n + 1)]\n    for _ in range(m):\n        u, v, w = map(int, input().split())\n        graph[u].append((v, w))\n        graph[v].append((u, w))\n    source = int(input())\n    # TODO: Run Dijkstra with a min-heap.\n    print(*distances)\n\nif __name__ == "__main__":\n    solve()`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int n, m;\n    scanf("%d %d", &n, &m);\n    // TODO: Build an adjacency list and run Dijkstra with a min-heap.\n    // Use long long for distances.\n    return 0;\n}`
    },
  },
  {
    id: 'largest-rectangle-histogram',
    title: 'Largest Rectangle in a Histogram',
    description: `A histogram contains N adjacent bars. Each bar has width 1 and a non-negative height. Find the maximum rectangular area that can be formed using one or more consecutive bars.

The expected solution uses a monotonic stack and runs in O(N) time.`,
    difficulty: 'hard',
    topic: 'Monotonic Stack',
    inputFormat: 'First line: N. Second line: N space-separated non-negative bar heights.',
    outputFormat: 'Print the maximum rectangle area as an integer.',
    constraints: '1 ≤ N ≤ 200000; 0 ≤ height[i] ≤ 10^9',
    sampleInput: `6\n2 1 5 6 2 3`,
    sampleOutput: '10',
    explanation: 'The largest rectangle spans the bars with heights 5 and 6. Its limiting height is 5 and its width is 2, giving area 10. A monotonic increasing stack finds the first smaller bar on each side.',
    testCases: [
      { input: '6\n2 1 5 6 2 3', expectedOutput: '10', description: 'Standard histogram' },
      { input: '4\n4 4 4 4', expectedOutput: '16', description: 'All bars equal' },
      { input: '5\n1 2 3 4 5', expectedOutput: '9', description: 'Increasing heights' },
      { input: '1\n100', expectedOutput: '100', description: 'Single bar' },
    ],
    hiddenTestCases: [
      { input: '5\n5 4 3 2 1', expectedOutput: '9', description: 'Decreasing heights' },
      { input: '6\n0 0 0 0 0 0', expectedOutput: '0', description: 'All zero heights' },
      { input: '7\n2 2 2 2 2 2 2', expectedOutput: '14', description: 'Long equal-height plateau' },
      { input: '8\n6 2 5 4 5 1 6 4', expectedOutput: '12', description: 'Nested boundaries' },
      {"input": "5\n2 4 2 1 10", "expectedOutput": "10", "description": "Tall final bar"},
      {"input": "4\n0 0 0 0", "expectedOutput": "0", "description": "All zero heights"},
      {"input": "7\n1 3 2 1 2 1 5", "expectedOutput": "7", "description": "Mixed plateaus and valleys"}
    ],
    starterCode: {
      python: `def solve():\n    n = int(input())\n    heights = list(map(int, input().split()))\n    # TODO: Use a monotonic stack for O(n) time.\n    print(max_area)\n\nif __name__ == "__main__":\n    solve()`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    long long *h = malloc((size_t)n * sizeof(long long));\n    for (int i = 0; i < n; i++) scanf("%lld", &h[i]);\n    // TODO: Use an index stack for an O(n) solution.\n    printf("%lld\\n", max_area);\n    free(h);\n    return 0;\n}`
    },
  },
  {
    id: 'minimum-window-substring',
    title: 'Minimum Window Substring',
    description: `Given two strings S and T, find the shortest substring of S that contains every character of T, including duplicates. Character matching is case-sensitive.

If more than one shortest window exists, return the one with the smallest starting index. If no valid window exists, print -1. The expected solution uses a sliding window and frequency counts.`,
    difficulty: 'hard',
    topic: 'Strings',
    inputFormat: 'First line: string S. Second line: string T. Both strings contain no whitespace.',
    outputFormat: 'Print the shortest valid window, or -1 if no such window exists.',
    constraints: '1 ≤ |S|, |T| ≤ 200000; S and T contain English letters (A-Z, a-z).',
    sampleInput: `ADOBECODEBANC\nABC`,
    sampleOutput: 'BANC',
    explanation: 'Expand the right edge until all required character frequencies are covered, then move the left edge right while the window remains valid. Track the shortest valid window seen.',
    testCases: [
      { input: 'ADOBECODEBANC\nABC', expectedOutput: 'BANC', description: 'Standard example' },
      { input: 'a\na', expectedOutput: 'a', description: 'Exact single-character match' },
      { input: 'a\naa', expectedOutput: '-1', description: 'Required duplicate is missing' },
      { input: 'aaab\nab', expectedOutput: 'ab', description: 'Smallest matching suffix' },
    ],
    hiddenTestCases: [
      { input: 'aaflslflsldkalskaaa\naaa', expectedOutput: 'aaa', description: 'Repeated required characters' },
      { input: 'abdecfab\nabc', expectedOutput: 'cfab', description: 'Minimum window near the end' },
      { input: 'thisisateststring\ntist', expectedOutput: 'tstri', description: 'Interleaved character requirements' },
      { input: 'xyz\nabc', expectedOutput: '-1', description: 'No required characters present' },
      {"input": "aabdec\nabc", "expectedOutput": "abdec", "description": "Window contains all required characters"},
      {"input": "bbaa\naba", "expectedOutput": "baa", "description": "Repeated required characters"},
      {"input": "xyz\nabc", "expectedOutput": "-1", "description": "No valid window"}
    ],
    starterCode: {
      python: `def solve():\n    s = input().strip()\n    t = input().strip()\n    # TODO: Use a sliding window with character frequencies.\n    print(answer)\n\nif __name__ == "__main__":\n    solve()`,
      c: `#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char s[200005], t[200005];\n    scanf("%200000s", s);\n    scanf("%200000s", t);\n    // TODO: Use a sliding window and frequency arrays.\n    printf("%s\\n", answer);\n    return 0;\n}`
    },
  },

];

export function getProblemById(id: string): Problem | undefined {
  return arenaProblems.find(p => p.id === id);
}

export function getProblemsByTopic(topic: string): Problem[] {
  return arenaProblems.filter(p => p.topic === topic);
}

export function getProblemsByDifficulty(difficulty: 'easy' | 'medium' | 'hard'): Problem[] {
  return arenaProblems.filter(p => p.difficulty === difficulty);
}

export const arenaTopics = topics;