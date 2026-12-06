import fs from 'fs';

// Helper to replace starterCode for a problem
function replaceProblemStarterCode(content, problemId, pythonCode, cCode) {
  // Find the problem section and replace its starterCode
  const problemStart = content.indexOf(`id: '${problemId}'`);
  if (problemStart === -1) {
    console.log(`Problem ${problemId} not found`);
    return content;
  }

  // Find the starterCode block for this problem
  const starterCodeStart = content.indexOf('starterCode: {', problemStart);
  if (starterCodeStart === -1) {
    console.log(`starterCode not found for ${problemId}`);
    return content;
  }

  // Find the matching closing brace for starterCode
  let braceCount = 0;
  let starterCodeEnd = starterCodeStart;
  for (let i = starterCodeStart; i < content.length; i++) {
    if (content[i] === '{') braceCount++;
    if (content[i] === '}') {
      braceCount--;
      if (braceCount === 0) {
        starterCodeEnd = i + 1;
        break;
      }
    }
  }

  const newStarterCode = `starterCode: {
      python: \`${pythonCode}\`,
      c: \`${cCode}\`,
    },`;

  return content.slice(0, starterCodeStart) + newStarterCode + content.slice(starterCodeEnd);
}

// Update all remaining problems
const updates = [
  {
    id: 'count-vowels',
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
}`
  },
  {
    id: 'array-sum',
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
}`
  },
  {
    id: 'array-max',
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
}`
  },
  {
    id: 'find-element',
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
}`
  },
  {
    id: 'binary-search',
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
}`
  },
  {
    id: 'two-sum',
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
}`
  },
  {
    id: 'prime-check',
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
}`
  },
  {
    id: 'gcd',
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
}`
  },
  {
    id: 'lcm',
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
}`
  },
  {
    id: 'power-function',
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
}`
  },
  {
    id: 'count-digits',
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
}`
  },
  {
    id: 'sum-of-digits',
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
}`
  },
  {
    id: 'reverse-number',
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
}`
  },
  {
    id: 'fizzbuzz',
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
}`
  },
  {
    id: 'pattern-printing',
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
}`
  },
  {
    id: 'string-length',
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
}`
  },
  {
    id: 'linear-search',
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
}`
  },
  {
    id: 'selection-sort',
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
}`
  },
  {
    id: 'insertion-sort',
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
}`
  }
];

// Read the file content
const fileContent = fs.readFileSync('src/lib/arena/problems.ts', 'utf8');
let content = fileContent;

for (const update of updates) {
  const problemStart = content.indexOf(`id: '${update.id}'`);
  if (problemStart === -1) {
    console.log(`Problem ${update.id} not found`);
    continue;
  }

  const starterCodeStart = content.indexOf('starterCode: {', problemStart);
  if (starterCodeStart === -1) {
    console.log(`starterCode not found for ${update.id}`);
    continue;
  }

  let braceCount = 0;
  let starterCodeEnd = starterCodeStart;
  for (let i = starterCodeStart; i < content.length; i++) {
    if (content[i] === '{') braceCount++;
    if (content[i] === '}') {
      braceCount--;
      if (braceCount === 0) {
        starterCodeEnd = i + 1;
        break;
      }
    }
  }

  const newStarterCode = `starterCode: {
      python: \`${update.python}\`,
      c: \`${update.c}\`,
    },`;

  content = content.slice(0, starterCodeStart) + newStarterCode + content.slice(starterCodeEnd);
  console.log(`Updated ${update.id}`);
}

fs.writeFileSync('src/lib/arena/problems.ts', content);
console.log('All starter codes updated!');

fs.writeFileSync('src/lib/arena/problems.ts', content);
console.log('All starter codes updated!');