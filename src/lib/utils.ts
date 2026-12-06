import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTime(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  ms: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), ms);
  };
}

export function throttle<T extends (...args: unknown[]) => unknown>(
  fn: T,
  ms: number
): (...args: Parameters<T>) => void {
  let lastRun = 0;
  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastRun >= ms) {
      fn(...args);
      lastRun = now;
    }
  };
}

export const LANGUAGES = [
  { id: 'python', name: 'Python', extension: 'py', monaco: 'python' },
  { id: 'c', name: 'C', extension: 'c', monaco: 'c' },
  { id: 'cpp', name: 'C++', extension: 'cpp', monaco: 'cpp' },
  { id: 'java', name: 'Java', extension: 'java', monaco: 'java' },
  { id: 'javascript', name: 'JavaScript', extension: 'js', monaco: 'javascript' },
  { id: 'typescript', name: 'TypeScript', extension: 'ts', monaco: 'typescript' },
] as const;

export type LanguageId = (typeof LANGUAGES)[number]['id'];

export function getLanguageById(id: string): (typeof LANGUAGES)[number] | undefined {
  return LANGUAGES.find((l) => l.id === id);
}

export const DEFAULT_CODE: Record<LanguageId, string> = {
  python: `# Welcome to CodeYaar! 🎉
# Yaar will help you learn coding in Hinglish

def greet(name: str) -> str:
    return f"Arre {name}, swagat hai coding ki duniya mein!"

# Try running this code!
if __name__ == "__main__":
    print(greet("dost"))

    # Yaar can explain any line - just ask!
    numbers = [1, 2, 3, 4, 5]
    doubled = [x * 2 for x in numbers]
    print(f"Doubled: {doubled}")`,
  c: `// Welcome to CodeYaar! 🎉
// Yaar will help you learn coding in Hinglish

#include <stdio.h>

int main() {
  printf("Arre dost, swagat hai coding ki duniya mein!\\n");

  // Yaar can explain any line - just ask!
  int numbers[] = {1, 2, 3, 4, 5};
  int n = sizeof(numbers) / sizeof(numbers[0]);
  printf("Doubled: ");
  for (int i = 0; i < n; i++) {
    printf("%d ", numbers[i] * 2);
  }
  printf("\\n");

  return 0;
}`,
  cpp: `// Welcome to CodeYaar! 🎉
// Yaar will help you learn coding in Hinglish

#include <iostream>
#include <vector>
#include <string>

std::string greet(const std::string& name) {
  return "Arre " + name + ", swagat hai coding ki duniya mein!";
}

int main() {
  std::cout << greet("dost") << std::endl;

  // Yaar can explain any line - just ask!
  std::vector<int> numbers = {1, 2, 3, 4, 5};
  std::vector<int> doubled;
  for (int x : numbers) {
    doubled.push_back(x * 2);
  }
  std::cout << "Doubled: ";
  for (int x : doubled) std::cout << x << " ";
  std::cout << std::endl;

  return 0;
}`,
  java: `// Welcome to CodeYaar! 🎉
// Yaar will help you learn coding in Hinglish

public class Main {
  public static String greet(String name) {
    return "Arre " + name + ", swagat hai coding ki duniya mein!";
  }

  public static void main(String[] args) {
    System.out.println(greet("dost"));

    // Yaar can explain any line - just ask!
    int[] numbers = {1, 2, 3, 4, 5};
    int[] doubled = new int[numbers.length];
    for (int i = 0; i < numbers.length; i++) {
      doubled[i] = numbers[i] * 2;
    }
    System.out.print("Doubled: ");
    for (int x : doubled) System.out.print(x + " ");
    System.out.println();
  }
}`,
  javascript: `// Welcome to CodeYaar! 🎉
// Yaar will help you learn coding in Hinglish

function greet(name) {
  return \`Arre \${name}, swagat hai coding ki duniya mein!\`;
}

// Try running this code!
console.log(greet("dost"));

// Yaar can explain any line - just ask!
const numbers = [1, 2, 3, 4, 5];
const doubled = numbers.map(x => x * 2);
console.log("Doubled:", doubled);`,
  typescript: `// Welcome to CodeYaar! 🎉
// Yaar will help you learn coding in Hinglish

function greet(name: string): string {
  return \`Arre \${name}, swagat hai coding ki duniya mein!\`;
}

// Try running this code!
console.log(greet("dost"));

// Yaar can explain any line - just ask!
const numbers: number[] = [1, 2, 3, 4, 5];
const doubled: number[] = numbers.map((x: number): number => x * 2);
console.log("Doubled:", doubled);`,
};