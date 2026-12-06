// Central language configuration for all supported programming languages
// Maps internal language IDs to Monaco Editor, OnlineCompiler, and display properties

export interface LanguageConfig {
  id: string;                    // Internal identifier
  name: string;                  // Display name
  monaco: string;                // Monaco Editor language ID
  compilerId: string;            // OnlineCompiler.io compiler ID
  extension: string;             // File extension
  defaultCode: string;           // Starter template code
}

export const SUPPORTED_LANGUAGES: LanguageConfig[] = [
  {
    id: 'python',
    name: 'Python',
    monaco: 'python',
    compilerId: 'python-3.14',
    extension: 'py',
    defaultCode: `# Welcome to CodeYaar! 🎉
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
  },
  {
    id: 'c',
    name: 'C',
    monaco: 'c',
    compilerId: 'gcc-15',
    extension: 'c',
    defaultCode: `// Welcome to CodeYaar! 🎉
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
  },
  {
    id: 'cpp',
    name: 'C++',
    monaco: 'cpp',
    compilerId: 'g++-15',
    extension: 'cpp',
    defaultCode: `// Welcome to CodeYaar! 🎉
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
  },
  {
    id: 'java',
    name: 'Java',
    monaco: 'java',
    compilerId: 'openjdk-25',
    extension: 'java',
    defaultCode: `// Welcome to CodeYaar! 🎉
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
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    monaco: 'javascript',
    compilerId: 'nodejs-24',
    extension: 'js',
    defaultCode: `// Welcome to CodeYaar! 🎉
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
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    monaco: 'typescript',
    compilerId: 'typescript-deno',
    extension: 'ts',
    defaultCode: `// Welcome to CodeYaar! 🎉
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
  },
];

export function getLanguageById(id: string): LanguageConfig | undefined {
  return SUPPORTED_LANGUAGES.find((l) => l.id === id);
}

export function getLanguageByCompilerId(compilerId: string): LanguageConfig | undefined {
  return SUPPORTED_LANGUAGES.find((l) => l.compilerId === compilerId);
}

export const LANGUAGE_IDS = SUPPORTED_LANGUAGES.map((l) => l.id);
export type LanguageId = (typeof LANGUAGE_IDS)[number];

// For backward compatibility with existing code
export const LANGUAGES = SUPPORTED_LANGUAGES.map((l) => ({
  id: l.id,
  name: l.name,
  extension: l.extension,
  monaco: l.monaco,
}));

export const DEFAULT_CODE: Record<LanguageId, string> = SUPPORTED_LANGUAGES.reduce(
  (acc, lang) => {
    acc[lang.id] = lang.defaultCode;
    return acc;
  },
  {} as Record<LanguageId, string>
);