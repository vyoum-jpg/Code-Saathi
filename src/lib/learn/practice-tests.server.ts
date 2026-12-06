// Canonical Learn exercise tests. This module is imported only by the server route.
export interface LearnPracticeTestCase {
  input: string;
  expectedOutput: string;
  description: string;
}

export const learnPracticeTestCases: Record<string, LearnPracticeTestCase[]> = {
  "python-functions:0": [
    { input: "5 3", expectedOutput: "8", description: "Positive integers" },
    { input: "0 0", expectedOutput: "0", description: "Zero values" },
    { input: "-4 9", expectedOutput: "5", description: "Mixed signs" }
  ],
  "python-basics:0": [
    {
      "input": "5 3",
      "expectedOutput": "15",
      "description": "Standard rectangle"
    },
    {
      "input": "2.5 4",
      "expectedOutput": "10",
      "description": "Decimal dimensions"
    },
    {
      "input": "0 10",
      "expectedOutput": "0",
      "description": "Zero area"
    }
  ],
  "python-basics:1": [
    {
      "input": "0",
      "expectedOutput": "32",
      "description": "Freezing point"
    },
    {
      "input": "100",
      "expectedOutput": "212",
      "description": "Boiling point"
    },
    {
      "input": "-40",
      "expectedOutput": "-40",
      "description": "Negative temperature"
    }
  ],
  "python-control-flow:0": [
    {
      "input": "1",
      "expectedOutput": "1",
      "description": "Single number"
    },
    {
      "input": "5",
      "expectedOutput": "1\n2\nFizz\n4\nBuzz",
      "description": "First Buzz"
    },
    {
      "input": "16",
      "expectedOutput": "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz\n16",
      "description": "Passes 15"
    }
  ],
  "python-data-structures:0": [
    {
      "input": "6\n1 2 2 3 1 4",
      "expectedOutput": "1 2 3 4",
      "description": "Repeated values"
    },
    {
      "input": "5\n5 5 5 5 5",
      "expectedOutput": "5",
      "description": "All values equal"
    },
    {
      "input": "4\n-1 0 -1 2",
      "expectedOutput": "-1 0 2",
      "description": "Negative and zero values"
    }
  ],
  "python-data-structures:1": [
    {
      "input": "hello world hello",
      "expectedOutput": "hello 2\nworld 1",
      "description": "Repeated word"
    },
    {
      "input": "Code code yaar",
      "expectedOutput": "code 2\nyaar 1",
      "description": "Case-insensitive counting"
    },
    {
      "input": "one one two three two one",
      "expectedOutput": "one 3\nthree 1\ntwo 2",
      "description": "Several repeated words"
    }
  ],
  "python-oop:0": [
    {
      "input": "1 2 3",
      "expectedOutput": "3.14\n6.00",
      "description": "Circle and rectangle"
    },
    {
      "input": "2 4 5",
      "expectedOutput": "12.57\n20.00",
      "description": "Larger dimensions"
    },
    {
      "input": "0 1 1",
      "expectedOutput": "0.00\n1.00",
      "description": "Zero-radius circle"
    }
  ],
  "dsa-arrays:0": [
    {
      "input": "2\n2 3",
      "expectedOutput": "5",
      "description": "Two elements"
    },
    {
      "input": "3\n-5 -2 -10",
      "expectedOutput": "-7",
      "description": "All negative"
    },
    {
      "input": "5\n4 1 9 7 3",
      "expectedOutput": "16",
      "description": "Maximum pair sum"
    }
  ],
  "dsa-linked-lists:0": [
    {
      "input": "3\n10 20 30",
      "expectedOutput": "3",
      "description": "Three nodes"
    },
    {
      "input": "1\n42",
      "expectedOutput": "1",
      "description": "Single node"
    },
    {
      "input": "5\n1 2 3 4 5",
      "expectedOutput": "5",
      "description": "Five nodes"
    }
  ],
  "dsa-stacks-queues:0": [
    {
      "input": "([])",
      "expectedOutput": "Yes",
      "description": "Nested brackets"
    },
    {
      "input": "([)]",
      "expectedOutput": "No",
      "description": "Incorrect nesting"
    },
    {
      "input": "",
      "expectedOutput": "Yes",
      "description": "Empty sequence"
    }
  ],
  "dsa-trees:0": [
    {
      "input": "1\n8",
      "expectedOutput": "1",
      "description": "Single-node tree"
    },
    {
      "input": "7\n8 3 10 1 6 9 14",
      "expectedOutput": "3",
      "description": "Complete three-level tree"
    },
    {
      "input": "4\n1 2 3 4",
      "expectedOutput": "3",
      "description": "Last level is incomplete"
    }
  ],
  "dsa-graphs:0": [
    {
      "input": "5 3 1\n1 2\n2 3\n4 5",
      "expectedOutput": "3",
      "description": "One connected component"
    },
    {
      "input": "4 1 3\n1 2",
      "expectedOutput": "1",
      "description": "Isolated start node"
    },
    {
      "input": "3 2 2\n1 2\n2 3",
      "expectedOutput": "3",
      "description": "All vertices connected"
    }
  ],
  "dsa-dynamic-programming:0": [
    {
      "input": "0",
      "expectedOutput": "1",
      "description": "Zero steps"
    },
    {
      "input": "1",
      "expectedOutput": "1",
      "description": "One step"
    },
    {
      "input": "5",
      "expectedOutput": "8",
      "description": "Five steps"
    }
  ],
  "web-html-css:0": [
    {
      "input": "My Card\nA short description\nOpen",
      "expectedOutput": "My Card\nA short description\nOpen",
      "description": "Card fields"
    },
    {
      "input": "Profile\nStudent dashboard\nView",
      "expectedOutput": "Profile\nStudent dashboard\nView",
      "description": "Different content"
    },
    {
      "input": "Notice\nThree test cases\nRead",
      "expectedOutput": "Notice\nThree test cases\nRead",
      "description": "Longer description"
    }
  ],
  "web-javascript:0": [
    {
      "input": "5\n28 55 72 39 91",
      "expectedOutput": "55 72 91\n72.67",
      "description": "Several passing scores"
    },
    {
      "input": "4\n10 20 30 39",
      "expectedOutput": "None\n0.00",
      "description": "No passing scores"
    },
    {
      "input": "3\n40 60 80",
      "expectedOutput": "40 60 80\n60.00",
      "description": "All scores pass"
    }
  ],
  "web-react:0": [
    {
      "input": "0\n4\ninc\ninc\ndec\nget",
      "expectedOutput": "1\n2\n1\n1",
      "description": "Increment and decrement"
    },
    {
      "input": "10\n3\ndec\nreset\nget",
      "expectedOutput": "9\n0\n0",
      "description": "Reset counter"
    },
    {
      "input": "-2\n2\ninc\nget",
      "expectedOutput": "-1\n-1",
      "description": "Negative initial value"
    }
  ],
  "web-nextjs:0": [
    {
      "input": "3\napp/page.tsx\napp/learn/page.tsx\napp/api/chat/route.ts",
      "expectedOutput": "/\n/learn\n/api/chat",
      "description": "Page and API routes"
    },
    {
      "input": "2\napp/about/page.tsx\napp/contact/page.tsx",
      "expectedOutput": "/about\n/contact",
      "description": "Two pages"
    },
    {
      "input": "1\napp/dashboard/settings/page.tsx",
      "expectedOutput": "/dashboard/settings",
      "description": "Nested page"
    }
  ],
  "projects-calculator:0": [
    {
      "input": "2 ** 5",
      "expectedOutput": "32",
      "description": "Exponent operation"
    },
    {
      "input": "3 + 4",
      "expectedOutput": "7",
      "description": "Addition still works"
    },
    {
      "input": "5 ** 0",
      "expectedOutput": "1",
      "description": "Zero exponent"
    }
  ],
  "projects-todo:0": [
    {
      "input": "3\n1 2 3\n2",
      "expectedOutput": "1 3\nYes",
      "description": "Delete existing task"
    },
    {
      "input": "4\n7 8 9 10\n5",
      "expectedOutput": "7 8 9 10\nNo",
      "description": "Missing task ID"
    },
    {
      "input": "2\n10 20\n10",
      "expectedOutput": "20\nYes",
      "description": "Delete first task"
    }
  ],
  "projects-weather:0": [
    {
      "input": "0",
      "expectedOutput": "32.00",
      "description": "Freezing point"
    },
    {
      "input": "100",
      "expectedOutput": "212.00",
      "description": "Boiling point"
    },
    {
      "input": "-40",
      "expectedOutput": "-40.00",
      "description": "Equal Celsius and Fahrenheit"
    }
  ],
  "projects-chat-app:0": [
    {
      "input": "hello yaar",
      "expectedOutput": "Valid",
      "description": "Normal message"
    },
    {
      "input": "   ",
      "expectedOutput": "Invalid",
      "description": "Whitespace only"
    },
    {
      "input": "",
      "expectedOutput": "Invalid",
      "description": "Empty message"
    }
  ]
};
