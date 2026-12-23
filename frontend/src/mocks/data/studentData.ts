import {
  filterSubjectsByGrade,
  type CanonicalStudentGrade,
} from '../../features/student/utils/gradeScope';
import type {
  AiCodeReviewResponse,
  AiTutorMessage,
  AssessmentAttemptResult,
  AssessmentDetail,
  AssessmentListItem,
  AssessmentQuestionItem,
  BadgeLevel,
  CommunityAnswer,
  DifficultyLevel,
  ExerciseStatus,
  ExerciseSubmissionRecord,
  GlossaryTermDto,
  LessonResource,
  LessonStatus,
  PointsTransactionItem,
  QuestionBankItem,
  ScorePolicy,
  VisibleTestCase,
} from '../../features/student/types';

export interface SeedSubject {
  id: string;
  title: string;
  titleAr: string;
  subtitle: string;
  subtitleAr: string;
  termLabel: string;
  grade: CanonicalStudentGrade;
  orderIndex: number;
}

export interface SeedUnit {
  id: string;
  subjectId: string;
  unitNumber: number;
  title: string;
  titleAr: string;
}

export interface SeedLesson {
  id: string;
  unitId: string;
  orderIndex: number;
  title: string;
  titleAr: string;
  estimatedMinutes: number;
  textbookPage: string;
  textbookReference: string;
  contentMarkdown: string;
  summaryMarkdown: string;
  keyTakeaways: string[];
  glossaryTermIds: string[];
  resources: LessonResource[];
}

export interface SeedExercise {
  id: string;
  lessonId: string;
  title: string;
  difficulty: DifficultyLevel;
  statementMarkdown: string;
  language: string;
  starterCode: string;
  solutionCode: string;
  hints: [string, string];
  visibleTestCases: VisibleTestCase[];
  hiddenTestCount: number;
  /** Evaluator used by MSW mock runner + submit grader. */
  expectedKeywords: string[];
  /** Default failing line if starter/buggy pattern matches. */
  buggyPattern?: RegExp;
  buggyLine?: number;
  buggyExplanation?: string;
}

export interface SeedQuizQuestion extends AssessmentQuestionItem {
  lessonId: string;
  lessonTitle: string;
  unitId: string;
  unitTitle: string;
  difficulty: DifficultyLevel;
  textbookReference: string;
  correctOptionId: string;
  explanation: string;
}

export interface SeedAssessment {
  id: string;
  kind: 'quiz' | 'mockExam';
  title: string;
  unitId: string;
  unitTitle: string;
  lessonId?: string;
  lessonTitle?: string;
  durationMinutes?: number;
  maxAttempts: number;
  scorePolicy: ScorePolicy;
  questionIds: string[];
  rules: string[];
}

export function computeBadgeFromPoints(totalPoints: number): {
  currentBadge: BadgeLevel;
  nextBadge: Exclude<BadgeLevel, 'Starter'> | null;
  nextThresholdPoints: number | null;
  pointsToNext: number;
  progressToNextPercent: number;
} {
  const tiers: Array<{ level: Exclude<BadgeLevel, 'Starter'>; threshold: number }> = [
    { level: 'Bronze', threshold: 100 },
    { level: 'Silver', threshold: 500 },
    { level: 'Gold', threshold: 1500 },
    { level: 'Platinum', threshold: 3000 },
  ];

  let currentBadge: BadgeLevel = 'Starter';
  let prevThreshold = 0;

  for (const tier of tiers) {
    if (totalPoints >= tier.threshold) {
      currentBadge = tier.level;
      prevThreshold = tier.threshold;
    } else {
      const span = tier.threshold - prevThreshold;
      const pct = Math.min(100, Math.round(((totalPoints - prevThreshold) / span) * 100));
      return {
        currentBadge,
        nextBadge: tier.level,
        nextThresholdPoints: tier.threshold,
        pointsToNext: tier.threshold - totalPoints,
        progressToNextPercent: Math.max(0, pct),
      };
    }
  }

  return {
    currentBadge: 'Platinum',
    nextBadge: null,
    nextThresholdPoints: null,
    pointsToNext: 0,
    progressToNextPercent: 100,
  };
}

export const SEED_SUBJECTS: SeedSubject[] = [
  {
    id: 'sub-sec1',
    title: 'Secondary 1',
    titleAr: 'الصف الأول الثانوي',
    subtitle: 'Python Foundations, Variables & Control Flow',
    subtitleAr: 'أساسيات بايثون والمتغيرات وهياكل التحكم',
    termLabel: 'Full Year',
    grade: 'First Baccalaureate',
    orderIndex: 1,
  },
  {
    id: 'sub-sec2-p1',
    title: 'Secondary 2 Part 1',
    titleAr: 'الصف الثاني الثانوي — الجزء الأول',
    subtitle: 'Algorithms, Searching & Recursion',
    subtitleAr: 'الخوارزميات والبحث والاستدعاء الذاتي',
    termLabel: 'Part 1',
    grade: 'Second Baccalaureate',
    orderIndex: 2,
  },
  {
    id: 'sub-sec2-p2',
    title: 'Secondary 2 Part 2',
    titleAr: 'الصف الثاني الثانوي — الجزء الثاني',
    subtitle: 'Relational Databases, SQL & Web Integration',
    subtitleAr: 'قواعد البيانات العلائقية و SQL وتطبيقات الويب',
    termLabel: 'Part 2',
    grade: 'Second Baccalaureate',
    orderIndex: 3,
  },
];

export const SEED_UNITS: SeedUnit[] = [
  {
    id: 'unit-1',
    subjectId: 'sub-sec1',
    unitNumber: 1,
    title: 'Python Basics & Conditional Logic',
    titleAr: 'أساسيات بايثون والجمل الشرطية',
  },
  {
    id: 'unit-2',
    subjectId: 'sub-sec1',
    unitNumber: 2,
    title: 'Loops & Modular Functions',
    titleAr: 'الحلقات التكرارية والدوال',
  },
  {
    id: 'unit-3',
    subjectId: 'sub-sec2-p1',
    unitNumber: 3,
    title: 'Searching Algorithms & Complexity',
    titleAr: 'خوارزميات البحث والتعقيد الزمني',
  },
  {
    id: 'unit-4',
    subjectId: 'sub-sec2-p2',
    unitNumber: 4,
    title: 'Relational Databases & SQL',
    titleAr: 'قواعد البيانات العلائقية و SQL',
  },
];

export const SEED_GLOSSARY: GlossaryTermDto[] = [
  {
    id: 'gl-var',
    termEn: 'Variable',
    termAr: 'المتغير',
    definitionEn:
      'A named container in memory that holds a value which can change while the program runs.',
    definitionAr: 'مساحة مسماة في الذاكرة تخزن قيمة قابلة للتغيير أثناء تشغيل البرنامج.',
  },
  {
    id: 'gl-cond',
    termEn: 'Conditional',
    termAr: 'الجملة الشرطية',
    definitionEn:
      'A decision statement (`if` / `elif` / `else`) that runs different code paths depending on a boolean condition.',
    definitionAr: 'تعليمة برمجية تختار مسار التنفيذ بناءً على تحقق شرط منطقي (صواب أو خطأ).',
  },
  {
    id: 'gl-loop',
    termEn: 'Iteration',
    termAr: 'التكرار',
    definitionEn:
      'Repeating a block of instructions using `for` or `while` loops until a stopping condition is reached.',
    definitionAr:
      'تكرار تنفيذ مجموعة من الأوامر باستخدام حلقات مثل for أو while حتى يتحقق شرط التوقف.',
  },
  {
    id: 'gl-rec',
    termEn: 'Base Case',
    termAr: 'شرط التوقف',
    definitionEn:
      'The simplest input condition in a recursive function that stops further self-calls.',
    definitionAr: 'أبسط حالة داخل الدالة الذاتية تمنع استمرار الاستدعاء إلى ما لا نهاية.',
  },
  {
    id: 'gl-bin',
    termEn: 'Binary Search',
    termAr: 'البحث الثنائي',
    definitionEn:
      'An O(log n) divide-and-conquer algorithm that halves a sorted list on each step.',
    definitionAr: 'خوارزمية بحث تقسم القائمة المرتبة إلى نصفين في كل خطوة بتعقيد زمني O(log n).',
  },
  {
    id: 'gl-join',
    termEn: 'INNER JOIN',
    termAr: 'الربط الداخلي',
    definitionEn: 'A SQL clause returning only rows where matching keys exist in both tables.',
    definitionAr: 'عبارة SQL تعيد فقط الصفوف المتطابقة في المفتاح المشترك بين جدولين.',
  },
];

export const SEED_LESSONS: SeedLesson[] = [
  {
    id: 'l-py-vars',
    unitId: 'unit-1',
    orderIndex: 1,
    title: 'Variables, Data Types & Print Formatting',
    titleAr: 'المتغيرات وأنواع البيانات وتنسيق الطباعة',
    estimatedMinutes: 15,
    textbookPage: 'p. 12',
    textbookReference: 'Secondary 1, Chapter 1, p. 12–16',
    glossaryTermIds: ['gl-var'],
    resources: [
      {
        id: 'res-vars-vid',
        resourceType: 'video',
        title: 'Python Variables in 5 Minutes',
        url: 'https://www.youtube-nocookie.com/embed/kqtD5dpn9C8',
        caption: 'Curated Baccalaureate CS walkthrough on Python variables & f-strings.',
      },
      {
        id: 'res-vars-diag',
        resourceType: 'diagram',
        title: 'Memory Assignment Model',
        url: 'memory-box',
        caption:
          'Visual diagram: variable label pointing to typed heap objects (`int`, `float`, `str`, `bool`).',
      },
    ],
    contentMarkdown: `# Variables & Data Types in Python

A **Variable** stores data your program reads, updates, and displays. Unlike lower-level languages, Python determines a variable's type dynamically at assignment time.

## Core Types You Must Know for the Baccalaureate
- \`int\`: Whole numbers such as \`student_count = 42\`
- \`float\`: Decimal values such as \`average = 94.5\`
- \`str\`: Text inside single or double quotes like \`name = "Salma"\`
- \`bool\`: Truth values \`True\` or \`False\`

\`\`\`python
student_name = "Youssef"
score = 96
is_distinction = score >= 90
print(f"{student_name}: {score} (Distinction={is_distinction})")
\`\`\`

> Remember: Variable names cannot start with a digit and are case-sensitive (\`Score\` and \`score\` are different).`,
    summaryMarkdown: `- A **Variable** links a name to an object in memory.\n- Four core Baccalaureate scalar types: \`int\`, \`float\`, \`str\`, and \`bool\`.\n- Use f-strings (\`f"{score}"\`) for clean formatted output.`,
    keyTakeaways: [
      'Use meaningful snake_case variable names (`total_marks`, not `x1`).',
      'Wrap text values in quotes so Python treats them as `str`.',
      'Division with `/` always produces a `float`; use `//` for integer division.',
    ],
  },
  {
    id: 'l-py-cond',
    unitId: 'unit-1',
    orderIndex: 2,
    title: 'Conditional Branching (if / elif / else)',
    titleAr: 'التفرع الشرطي باستخدام if و elif و else',
    estimatedMinutes: 20,
    textbookPage: 'p. 24',
    textbookReference: 'Secondary 1, Chapter 2, p. 24–30',
    glossaryTermIds: ['gl-cond', 'gl-var'],
    resources: [
      {
        id: 'res-cond-vid',
        resourceType: 'video',
        title: 'Ordering Conditions Properly in Python',
        url: 'https://www.youtube-nocookie.com/embed/Zp5MuPOtsSY',
        caption: 'Why top-down threshold ordering avoids unreachable `elif` branches.',
      },
    ],
    contentMarkdown: `# Conditional Branching

A **Conditional** statement controls which block executes based on boolean logic. Every branch relies on a Variable compared with \`>=\`, \`<=\`, \`==\`, or logical operators (\`and\`, \`or\`, \`not\`).

## Top-Down Order Matters!
Always check stricter conditions first. If you check \`score >= 50\` before \`score >= 90\`, a score of \`95\` stops at the first branch and misses Distinction!

\`\`\`python
def classify_grade(score):
    if score >= 90:
        return "Distinction"
    elif score >= 75:
        return "Very Good"
    return "Pass"
\`\`\`

This lesson includes an interactive coding exercise — finishing all exercises marks this lesson **Completed** automatically.`,
    summaryMarkdown: `- Check highest thresholds first in \`if / elif\` chains.\n- Indentation (4 spaces) defines which statements belong inside each branch.`,
    keyTakeaways: [
      'Order mutually exclusive ranges from highest to lowest (or lowest to highest without gaps).',
      'Use `==` for equality comparison; single `=` is assignment.',
    ],
  },
  {
    id: 'l-loops-nested',
    unitId: 'unit-2',
    orderIndex: 1,
    title: 'Tracing Loops & Factorial Iteration',
    titleAr: 'تتبع الحلقات التكرارية وحساب المضروب',
    estimatedMinutes: 25,
    textbookPage: 'p. 44',
    textbookReference: 'Secondary 1, Chapter 3, p. 44–50',
    glossaryTermIds: ['gl-loop', 'gl-var'],
    resources: [
      {
        id: 'res-loop-diag',
        resourceType: 'diagram',
        title: 'Trace Table (`range(1, n + 1)`)',
        url: 'trace-table',
        caption: 'Dry-run trace table showing accumulator updates across iterations 1..n.',
      },
    ],
    contentMarkdown: `# Loops & Trace Tables

**Iteration** lets us repeat calculations cleanly instead of copying statements. In Python, \`range(start, stop)\` includes \`start\` and **excludes** \`stop\`.

## Avoiding Off-By-One Bugs
To iterate from \`1\` through \`n\` inclusive, write \`range(1, n + 1)\`.

\`\`\`python
def factorial(n):
    result = 1
    for i in range(1, n + 1):
        result *= i
    return result
\`\`\`

> Exam Tip: On Baccalaureate trace-table questions, always double-check whether the upper bound is \`n\` or \`n + 1\`.`,
    summaryMarkdown: `- \`range(1, n)\` stops at \`n - 1\`; use \`range(1, n + 1)\` to include \`n\`.\n- Always initialize accumulator variables before the loop (\`result = 1\` for multiplication).`,
    keyTakeaways: [
      'Initialize additive accumulators to `0` and multiplicative ones to `1`.',
      'Watch upper-bound exclusions in Python `range()`.',
    ],
  },
  {
    id: 'l-func-scope',
    unitId: 'unit-2',
    orderIndex: 2,
    title: 'Functions, Parameters & Scope',
    titleAr: 'الدوال والمعاملات ونطاق المتغيرات',
    estimatedMinutes: 18,
    textbookPage: 'p. 58',
    textbookReference: 'Secondary 1, Chapter 4, p. 58–63',
    glossaryTermIds: ['gl-var', 'gl-rec'],
    resources: [],
    contentMarkdown: `# Functions & Scope

Functions break programs into testable, reusable blocks. Parameters accept inputs, and \`return\` sends back computed output without printing directly inside helper logic.

\`\`\`python
def calculate_total(lab, theory):
    bonus = 2
    return lab + theory + bonus
\`\`\`

Inside \`calculate_total\`, \`bonus\` is a local Variable and only exists while the function runs. Recursive functions also depend on a clear **Base Case**.`,
    summaryMarkdown: `- Local variables exist only inside the function frame.\n- Prefer \`return\` over \`print\` inside reusable calculation functions.`,
    keyTakeaways: [
      'Functions without a `return` statement implicitly return `None`.',
      'Pass data via parameters instead of mutating globals.',
    ],
  },
  {
    id: 'l-bin-search',
    unitId: 'unit-3',
    orderIndex: 1,
    title: 'Binary Search & Logarithmic Complexity',
    titleAr: 'البحث الثنائي والتعقيد اللوغاريتمي',
    estimatedMinutes: 30,
    textbookPage: 'p. 18',
    textbookReference: 'Secondary 2 Part 1, Unit 3, p. 18–25',
    glossaryTermIds: ['gl-bin', 'gl-loop'],
    resources: [],
    contentMarkdown: `# Binary Search

**Binary Search** locates a target value inside a **sorted** list by comparing the middle element and discarding half of the search range each iteration.

\`\`\`python
def binary_search(arr, target):
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1
\`\`\`

Because each comparison halves the remaining items, Binary Search runs in **O(log n)** worst-case time.`,
    summaryMarkdown: `- Precondition: input list **must** be sorted.\n- Loop invariant: \`low <= high\` and integer midpoint \`(low + high) // 2\`.`,
    keyTakeaways: [
      'Binary search requires random-access indexing + sorted order.',
      'Worst-case comparisons on 1,024 items is at most 11 checks.',
    ],
  },
  {
    id: 'l-sql-joins',
    unitId: 'unit-4',
    orderIndex: 1,
    title: 'SQL Queries, INNER JOIN & HAVING',
    titleAr: 'استعلامات SQL و INNER JOIN و HAVING',
    estimatedMinutes: 25,
    textbookPage: 'p. 32',
    textbookReference: 'Secondary 2 Part 2, Unit 4, p. 32–40',
    glossaryTermIds: ['gl-join'],
    resources: [],
    contentMarkdown: `# Relational Queries with SQL

Relational databases split entities cleanly across tables linked by foreign keys. Use **INNER JOIN** to combine matching records from two tables, and distinguish \`WHERE\` (row filter) from \`HAVING\` (group filter).

\`\`\`sql
SELECT s.full_name, u.title, COUNT(*) AS lessons_done
FROM students s
INNER JOIN progress p ON p.student_id = s.id
INNER JOIN units u ON u.id = p.unit_id
GROUP BY s.full_name, u.title
HAVING COUNT(*) >= 2;
\`\`\``,
    summaryMarkdown: `- **INNER JOIN** matches rows across primary/foreign keys.\n- \`WHERE\` runs before \`GROUP BY\`; \`HAVING\` filters aggregated groups afterwards.`,
    keyTakeaways: [
      'Use table aliases (`s`, `p`) to prevent ambiguous column names.',
      'Never use `WHERE` with aggregate functions like `COUNT(*)`.',
    ],
  },
];

export const SEED_EXERCISES: SeedExercise[] = [
  {
    id: 'ex-grade',
    lessonId: 'l-py-cond',
    title: 'Bac Grade Classifier',
    difficulty: 'Easy',
    statementMarkdown: `Write a function \`classify_grade(score)\` that returns:
- \`"Distinction"\` when \`score >= 90\`
- \`"Very Good"\` when \`75 <= score < 90\`
- \`"Pass"\` otherwise

Print the result of \`classify_grade(92)\`.`,
    language: 'python',
    starterCode: `def classify_grade(score):\n    if score >= 90:\n        return "Distinction"\n    elif score >= 75:\n        return "Very Good"\n    return "Pass"\n\nprint(classify_grade(92))`,
    solutionCode: `def classify_grade(score):\n    if score >= 90:\n        return "Distinction"\n    elif score >= 75:\n        return "Very Good"\n    return "Pass"\n\nprint(classify_grade(92))`,
    hints: [
      'Hint 1: Check `score >= 90` before `score >= 75` so distinction scores match the first branch.',
      'Hint 2: Call `print(classify_grade(92))` on the final line and keep the exact strings `"Distinction"`, `"Very Good"`, `"Pass"`.',
    ],
    visibleTestCases: [
      {
        id: 'tc-g1',
        input: '92',
        expectedOutput: 'Distinction',
        description: 'Top tier threshold',
      },
      { id: 'tc-g2', input: '80', expectedOutput: 'Very Good', description: 'Upper merit score' },
      { id: 'tc-g3', input: '62', expectedOutput: 'Pass', description: 'Standard passing score' },
    ],
    hiddenTestCount: 2,
    expectedKeywords: ['score >= 90', 'Distinction', 'Very Good'],
    buggyPattern: /score\s*>\s*90\b/,
    buggyLine: 2,
    buggyExplanation:
      'Boundary value 90 itself should return "Distinction" — use `score >= 90` instead of `score > 90`.',
  },
  {
    id: 'ex-factorial',
    lessonId: 'l-loops-nested',
    title: 'Trace & Fix Factorial Loop',
    difficulty: 'Medium',
    statementMarkdown: `Complete the \`factorial(n)\` function so it returns the product of all integers from \`1\` up to and including \`n\`.

Verify edge case \`factorial(0) == 1\` and print \`factorial(5)\` (\`120\`).`,
    language: 'python',
    starterCode: `def factorial(n):\n    result = 1\n    for i in range(1, n):\n        result *= i\n    return result\n\nprint(factorial(5))`,
    solutionCode: `def factorial(n):\n    result = 1\n    for i in range(1, n + 1):\n        result *= i\n    return result\n\nprint(factorial(5))`,
    hints: [
      'Hint 1: Look carefully at line 3 — `range(1, n)` excludes `n`, stopping at `n - 1`.',
      'Hint 2: Change `range(1, n)` to `range(1, n + 1)` so `n` itself is multiplied.',
    ],
    visibleTestCases: [
      { id: 'tc-f1', input: '0', expectedOutput: '1', description: 'Base case n = 0' },
      { id: 'tc-f2', input: '5', expectedOutput: '120', description: 'Includes n = 5 in product' },
    ],
    hiddenTestCount: 1,
    expectedKeywords: ['n + 1', 'result *= i'],
    buggyPattern: /range\(\s*1\s*,\s*n\s*\)/,
    buggyLine: 3,
    buggyExplanation:
      'Your loop stops one step early because `range(1, n)` excludes `n`. Use `range(1, n + 1)` so the final number is multiplied.',
  },
  {
    id: 'ex-binary',
    lessonId: 'l-bin-search',
    title: 'Binary Search Target Index',
    difficulty: 'Hard',
    statementMarkdown: `Implement \`binary_search(arr, target)\` returning the 0-based index of \`target\` in sorted list \`arr\`, or \`-1\` if absent.`,
    language: 'python',
    starterCode: `def binary_search(arr, target):\n    low, high = 0, len(arr) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        # TODO: compare arr[mid] with target\n    return -1\n\nprint(binary_search([10, 24, 35, 48, 62], 48))`,
    solutionCode: `def binary_search(arr, target):\n    low, high = 0, len(arr) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if arr[mid] == target:\n            return mid\n        elif arr[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1\n\nprint(binary_search([10, 24, 35, 48, 62], 48))`,
    hints: [
      'Hint 1: Check `if arr[mid] == target: return mid` first inside the `while` loop.',
      'Hint 2: When `arr[mid] < target`, shift `low = mid + 1`; otherwise shift `high = mid - 1`.',
    ],
    visibleTestCases: [
      {
        id: 'tc-b1',
        input: '[10, 24, 35, 48, 62], 48',
        expectedOutput: '3',
        description: 'Found in upper half',
      },
      {
        id: 'tc-b2',
        input: '[10, 24, 35, 48, 62], 99',
        expectedOutput: '-1',
        description: 'Missing element',
      },
    ],
    hiddenTestCount: 2,
    expectedKeywords: ['arr[mid] == target', 'low = mid + 1', 'high = mid - 1'],
    buggyPattern: /TODO|mid\s*\+\s*1.*low\s*=.*high\s*=/,
    buggyLine: 5,
    buggyExplanation:
      'Implement the three comparison branches (`==`, `<`, and `else`) using `low = mid + 1` and `high = mid - 1`.',
  },
];

export const SEED_QUESTIONS: SeedQuizQuestion[] = [
  {
    id: 'q-1',
    lessonId: 'l-py-vars',
    lessonTitle: 'Variables, Data Types & Print Formatting',
    unitId: 'unit-1',
    unitTitle: 'Unit 1: Python Basics & Conditional Logic',
    topicTitle: 'Python Data Types',
    questionText: 'What is the result data type of `10 / 2` in Python 3?',
    questionType: 'MultipleChoice',
    difficulty: 'Easy',
    textbookReference: 'Secondary 1, p. 14',
    options: [
      { id: 'q-1-a', optionText: 'int (5)' },
      { id: 'q-1-b', optionText: 'float (5.0)' },
      { id: 'q-1-c', optionText: 'str ("5.0")' },
    ],
    correctOptionId: 'q-1-b',
    explanation:
      'True division (`/`) in Python 3 always evaluates to a `float`, even when dividing evenly.',
  },
  {
    id: 'q-2',
    lessonId: 'l-py-vars',
    lessonTitle: 'Variables, Data Types & Print Formatting',
    unitId: 'unit-1',
    unitTitle: 'Unit 1: Python Basics & Conditional Logic',
    topicTitle: 'Variable Naming',
    questionText: 'True or False: `2nd_score` is a valid Python variable name.',
    questionType: 'TrueFalse',
    difficulty: 'Easy',
    textbookReference: 'Secondary 1, p. 13',
    options: [
      { id: 'q-2-t', optionText: 'True' },
      { id: 'q-2-f', optionText: 'False' },
    ],
    correctOptionId: 'q-2-f',
    explanation:
      'Python identifiers cannot start with a numeric digit (`0–9`); use `second_score` instead.',
  },
  {
    id: 'q-3',
    lessonId: 'l-py-cond',
    lessonTitle: 'Conditional Branching (if / elif / else)',
    unitId: 'unit-1',
    unitTitle: 'Unit 1: Python Basics & Conditional Logic',
    topicTitle: 'Boolean Precedence',
    questionText:
      'If `x = 85`, what does `if x >= 90: print("A") elif x >= 75: print("B") else: print("C")` output?',
    questionType: 'MultipleChoice',
    difficulty: 'Easy',
    textbookReference: 'Secondary 1, p. 26',
    options: [
      { id: 'q-3-a', optionText: 'A' },
      { id: 'q-3-b', optionText: 'B' },
      { id: 'q-3-c', optionText: 'C' },
    ],
    correctOptionId: 'q-3-b',
    explanation: '85 fails `>= 90`, matches `>= 75`, prints `B`, and skips `else`.',
  },
  {
    id: 'q-4',
    lessonId: 'l-loops-nested',
    lessonTitle: 'Tracing Loops & Factorial Iteration',
    unitId: 'unit-2',
    unitTitle: 'Unit 2: Loops & Modular Functions',
    topicTitle: 'Loops & range()',
    questionText: 'What numbers are printed by `for i in range(1, 4): print(i, end=" ")`?',
    questionType: 'MultipleChoice',
    difficulty: 'Easy',
    textbookReference: 'Secondary 1, p. 45',
    options: [
      { id: 'q-4-a', optionText: '1 2 3' },
      { id: 'q-4-b', optionText: '1 2 3 4' },
      { id: 'q-4-c', optionText: '0 1 2 3' },
    ],
    correctOptionId: 'q-4-a',
    explanation:
      '`range(1, 4)` starts at `1` and stops strictly before `4`, producing `1`, `2`, `3`.',
  },
  {
    id: 'q-5',
    lessonId: 'l-loops-nested',
    lessonTitle: 'Tracing Loops & Factorial Iteration',
    unitId: 'unit-2',
    unitTitle: 'Unit 2: Loops & Modular Functions',
    topicTitle: 'Loops & range()',
    questionText:
      'How many total times does the inner `print("*")` run in `for i in range(3): for j in range(2): print("*")`?',
    questionType: 'MultipleChoice',
    difficulty: 'Medium',
    textbookReference: 'Secondary 1, p. 48',
    options: [
      { id: 'q-5-a', optionText: '5 times' },
      { id: 'q-5-b', optionText: '6 times' },
      { id: 'q-5-c', optionText: '8 times' },
    ],
    correctOptionId: 'q-5-b',
    explanation:
      'The outer loop executes 3 times and the inner loop executes 2 times per outer pass (`3 * 2 = 6`).',
  },
  {
    id: 'q-6',
    lessonId: 'l-bin-search',
    lessonTitle: 'Binary Search & Logarithmic Complexity',
    unitId: 'unit-3',
    unitTitle: 'Unit 3: Searching Algorithms & Complexity',
    topicTitle: 'Binary Search',
    questionText: 'True or False: Binary search works correctly on an unsorted Python list.',
    questionType: 'TrueFalse',
    difficulty: 'Medium',
    textbookReference: 'Secondary 2 Part 1, p. 19',
    options: [
      { id: 'q-6-t', optionText: 'True' },
      { id: 'q-6-f', optionText: 'False' },
    ],
    correctOptionId: 'q-6-f',
    explanation: 'Discarding half the list relies strictly on monotonic sorted order.',
  },
  {
    id: 'q-7',
    lessonId: 'l-bin-search',
    lessonTitle: 'Binary Search & Logarithmic Complexity',
    unitId: 'unit-3',
    unitTitle: 'Unit 3: Searching Algorithms & Complexity',
    topicTitle: 'Complexity Analysis',
    questionText: 'What is the worst-case time complexity of Binary Search on `n` elements?',
    questionType: 'MultipleChoice',
    difficulty: 'Medium',
    textbookReference: 'Secondary 2 Part 1, p. 22',
    options: [
      { id: 'q-7-a', optionText: 'O(n)' },
      { id: 'q-7-b', optionText: 'O(log n)' },
      { id: 'q-7-c', optionText: 'O(n²)' },
    ],
    correctOptionId: 'q-7-b',
    explanation:
      'Halving the search interval each iteration yields logarithmic `O(log n)` complexity.',
  },
  {
    id: 'q-8',
    lessonId: 'l-sql-joins',
    lessonTitle: 'SQL Queries, INNER JOIN & HAVING',
    unitId: 'unit-4',
    unitTitle: 'Unit 4: Relational Databases & SQL',
    topicTitle: 'SQL Aggregation',
    questionText: 'Which SQL clause filters groups AFTER `GROUP BY` has been applied?',
    questionType: 'MultipleChoice',
    difficulty: 'Hard',
    textbookReference: 'Secondary 2 Part 2, p. 36',
    options: [
      { id: 'q-8-a', optionText: 'WHERE' },
      { id: 'q-8-b', optionText: 'HAVING' },
      { id: 'q-8-c', optionText: 'ORDER BY' },
    ],
    correctOptionId: 'q-8-b',
    explanation:
      '`WHERE` filters individual rows before grouping; `HAVING` filters grouped rows afterwards.',
  },
];

export const SEED_ASSESSMENTS: SeedAssessment[] = [
  {
    id: 'quiz-1',
    kind: 'quiz',
    title: 'Unit 1 Checkup: Variables & Types',
    unitId: 'unit-1',
    unitTitle: 'Unit 1: Python Basics & Conditional Logic',
    lessonId: 'l-py-vars',
    lessonTitle: 'Variables, Data Types & Print Formatting',
    maxAttempts: 3,
    scorePolicy: 'Highest',
    questionIds: ['q-1', 'q-2', 'q-3'],
    rules: [
      '3 attempts allowed. Highest attempt determines your counted score.',
      'Each newly earned counted correct answer awards +5 points (once per question).',
    ],
  },
  {
    id: 'quiz-2',
    kind: 'quiz',
    title: 'Conditional Branching Quiz',
    unitId: 'unit-1',
    unitTitle: 'Unit 1: Python Basics & Conditional Logic',
    lessonId: 'l-py-cond',
    lessonTitle: 'Conditional Branching (if / elif / else)',
    maxAttempts: 3,
    scorePolicy: 'Latest',
    questionIds: ['q-3', 'q-1'],
    rules: [
      '3 attempts allowed. Your Latest attempt determines your counted score.',
      'Review feedback and explanations immediately after submission.',
    ],
  },
  {
    id: 'quiz-3',
    kind: 'quiz',
    title: 'Loops & Functions Quiz',
    unitId: 'unit-2',
    unitTitle: 'Unit 2: Loops & Modular Functions',
    lessonId: 'l-loops-nested',
    lessonTitle: 'Tracing Loops & Factorial Iteration',
    maxAttempts: 3,
    scorePolicy: 'Highest',
    questionIds: ['q-4', 'q-5', 'q-1'],
    rules: [
      'Locked until "Tracing Loops & Factorial Iteration" is marked Completed.',
      '3 attempts allowed; Highest score counts.',
    ],
  },
  {
    id: 'quiz-4',
    kind: 'quiz',
    title: 'SQL & Relational Joins Quiz',
    unitId: 'unit-4',
    unitTitle: 'Unit 4: Relational Databases & SQL',
    lessonId: 'l-sql-joins',
    lessonTitle: 'SQL Queries, INNER JOIN & HAVING',
    maxAttempts: 3,
    scorePolicy: 'Highest',
    questionIds: ['q-8', 'q-7'],
    rules: ['Locked until lesson completion.'],
  },
  {
    id: 'mock-1',
    kind: 'mockExam',
    title: 'Baccalaureate CS Timed Mock #1 (Python & Loops)',
    unitId: 'unit-1',
    unitTitle: 'Secondary 1 Cumulative',
    durationMinutes: 15,
    maxAttempts: 3,
    scorePolicy: 'Highest',
    questionIds: ['q-1', 'q-2', 'q-3', 'q-4', 'q-5'],
    rules: [
      '15-minute server-enforced timer. Exam auto-submits automatically at 00:00.',
      'Navigation menus are hidden during the live exam.',
      'Up to 3 attempts allowed; Highest score is kept.',
    ],
  },
  {
    id: 'mock-2',
    kind: 'mockExam',
    title: 'Baccalaureate CS Timed Mock #2 (Algorithms & SQL)',
    unitId: 'unit-3',
    unitTitle: 'Secondary 2 Comprehensive',
    durationMinutes: 6,
    maxAttempts: 3,
    scorePolicy: 'Latest',
    questionIds: ['q-6', 'q-7', 'q-8'],
    rules: [
      '6-minute rapid mock exam (timer highlights warning in final 5 minutes).',
      'Latest attempt sets counted score and awards +5 points per counted correct answer.',
    ],
  },
];

export interface UserExerciseState {
  status: ExerciseStatus;
  submissions: ExerciseSubmissionRecord[];
  hintsUsed: number;
  pointsAwarded: boolean;
  reviews: Record<string, AiCodeReviewResponse>;
}

export interface ActiveAttemptRuntime {
  attemptId: string;
  assessmentId: string;
  attemptNo: number;
  startedAt: string;
  expiresAt: string | null;
  savedAnswers: Record<string, string>;
}

export interface StudentProgressStore {
  lessonStatus: Record<string, { status: LessonStatus; completionPercent: number }>;
  lessonPointsAwarded: Record<string, boolean>;
  lastOpenedLessonId: string | null;
  lastOpenedAt: string | null;
  exerciseState: Record<string, UserExerciseState>;
  assessmentAttempts: Record<string, AssessmentAttemptResult[]>;
  assessmentAwardedCountedCorrect: Record<string, number>;
  activeAttempts: Record<string, ActiveAttemptRuntime>;
  tutorHistory: AiTutorMessage[];
  pointsHistory: PointsTransactionItem[];
  linkingCode: { code: string; used: boolean; linkedParentName?: string | null };
  weakTopicAccuracy: Record<string, number>;
}

export interface StoredCommunityAnswer extends CommunityAnswer {
  likedByUserIds?: string[];
  isModeratorReply?: boolean;
}

export interface StoredCommunityReport {
  id: string;
  reporterId: string;
  reason: string;
  answerId?: string;
  createdAt: string;
}

export interface StoredCommunityPost {
  id: string;
  title: string;
  content: string;
  lessonId: string | null;
  lessonTitle: string | null;
  authorId: string;
  authorName: string;
  authorAvatarKey: string;
  createdAt: string;
  bestAnswerId: string | null;
  likedByUserIds?: string[];
  reports?: StoredCommunityReport[];
  answers: StoredCommunityAnswer[];
}

const RETURNING_STUDENT_ID = '11111111-1111-4111-8111-111111111111';
const SECOND_GRADE_STUDENT_ID = '99999999-9999-4999-8999-222222222222';

let studentStores = new Map<string, StudentProgressStore>();
let communityPosts: StoredCommunityPost[] = [];
let mockFailFlags = {
  runnerUnavailable: false,
  aiUnavailable: false,
  aiRateLimited: false,
  recommendationsUnavailable: false,
};

function createInitialReturningStore(): StudentProgressStore {
  const pastHistory: PointsTransactionItem[] = [
    {
      id: 'pt-14',
      reason: 'Solved exercise: Bac Grade Classifier',
      points: 20,
      createdAt: '2026-12-08T16:40:00Z',
    },
    {
      id: 'pt-13',
      reason: 'Completed lesson: Conditional Branching',
      points: 10,
      createdAt: '2026-12-08T16:40:00Z',
    },
    {
      id: 'pt-12',
      reason: 'Mock #1 correct answers (+4 counted)',
      points: 20,
      createdAt: '2026-12-08T14:15:00Z',
    },
    {
      id: 'pt-11',
      reason: 'Quiz: Unit 1 Checkup (+3 counted)',
      points: 15,
      createdAt: '2026-12-07T19:00:00Z',
    },
    {
      id: 'pt-10',
      reason: 'Completed lesson: Variables & Data Types',
      points: 10,
      createdAt: '2026-12-07T18:20:00Z',
    },
    {
      id: 'pt-9',
      reason: 'Practice streak milestone bonus',
      points: 45,
      createdAt: '2026-12-06T20:10:00Z',
    },
    {
      id: 'pt-8',
      reason: 'Unit 1 Python exercises mastery',
      points: 60,
      createdAt: '2026-12-05T17:30:00Z',
    },
    {
      id: 'pt-7',
      reason: 'Baccalaureate diagnostic quiz',
      points: 40,
      createdAt: '2026-12-04T15:00:00Z',
    },
    {
      id: 'pt-6',
      reason: 'Loops foundation exercise',
      points: 20,
      createdAt: '2026-12-03T18:45:00Z',
    },
    { id: 'pt-5', reason: 'Algorithm trace lab', points: 40, createdAt: '2026-12-02T16:20:00Z' },
    {
      id: 'pt-4',
      reason: 'Arrays & indexing checkpoint',
      points: 50,
      createdAt: '2026-12-01T14:10:00Z',
    },
    { id: 'pt-3', reason: 'Early starter bonus', points: 50, createdAt: '2026-11-29T12:00:00Z' },
    { id: 'pt-2', reason: 'First lesson milestone', points: 20, createdAt: '2026-11-28T10:30:00Z' },
    {
      id: 'pt-1',
      reason: 'Welcome onboarding reward',
      points: 20,
      createdAt: '2026-11-27T09:00:00Z',
    },
  ];

  const exGradeSubId = 'sub-grade-1';
  const exFactSubId = 'sub-fact-1';

  const mockQuizAttempt: AssessmentAttemptResult = {
    attemptId: 'att-q1-seed',
    assessmentId: 'quiz-1',
    kind: 'quiz',
    title: 'Unit 1 Checkup: Variables & Types',
    score: 2,
    maxScore: 3,
    countedScore: 2,
    scorePolicy: 'Highest',
    attemptNo: 1,
    attemptsRemaining: 2,
    pointsAwarded: 10,
    totalPoints: 420,
    newBadge: null,
    submittedAt: '2026-12-07T19:00:00Z',
    questions: [
      {
        questionId: 'q-1',
        questionText: SEED_QUESTIONS[0]!.questionText,
        chosenOptionId: 'q-1-b',
        chosenOptionText: 'float (5.0)',
        correctOptionId: 'q-1-b',
        correctOptionText: 'float (5.0)',
        correct: true,
        explanation: SEED_QUESTIONS[0]!.explanation,
      },
      {
        questionId: 'q-2',
        questionText: SEED_QUESTIONS[1]!.questionText,
        chosenOptionId: 'q-2-f',
        chosenOptionText: 'False',
        correctOptionId: 'q-2-f',
        correctOptionText: 'False',
        correct: true,
        explanation: SEED_QUESTIONS[1]!.explanation,
      },
      {
        questionId: 'q-3',
        questionText: SEED_QUESTIONS[2]!.questionText,
        chosenOptionId: 'q-3-a',
        chosenOptionText: 'A',
        correctOptionId: 'q-3-b',
        correctOptionText: 'B',
        correct: false,
        explanation: SEED_QUESTIONS[2]!.explanation,
      },
    ],
    weakTopics: [
      {
        unitId: 'unit-1',
        unitTitle: 'Unit 1: Python Basics & Conditional Logic',
        lessonId: 'l-py-cond',
        lessonTitle: 'Conditional Branching (if / elif / else)',
        accuracyPercent: 55,
      },
    ],
    recommendationsStatus: 'available',
    recommendations: [
      {
        lessonId: 'l-loops-nested',
        lessonTitle: 'Tracing Loops & Factorial Iteration',
        unitTitle: 'Unit 2: Loops & Modular Functions',
        reason: 'Finish the factorial exercise to unlock the Unit 2 Quiz.',
      },
    ],
  };

  const mockExamAttempt: AssessmentAttemptResult = {
    attemptId: 'att-m1-seed',
    assessmentId: 'mock-1',
    kind: 'mockExam',
    title: 'Baccalaureate CS Timed Mock #1 (Python & Loops)',
    score: 4,
    maxScore: 5,
    countedScore: 4,
    scorePolicy: 'Highest',
    attemptNo: 1,
    attemptsRemaining: 2,
    pointsAwarded: 20,
    totalPoints: 420,
    newBadge: null,
    submittedAt: '2026-12-08T14:15:00Z',
    questions: SEED_QUESTIONS.slice(0, 5).map((q, idx) => ({
      questionId: q.id,
      questionText: q.questionText,
      chosenOptionId: idx === 4 ? 'q-5-a' : q.correctOptionId,
      chosenOptionText:
        idx === 4 ? '5 times' : q.options.find((o) => o.id === q.correctOptionId)?.optionText || '',
      correctOptionId: q.correctOptionId,
      correctOptionText: q.options.find((o) => o.id === q.correctOptionId)?.optionText || '',
      correct: idx !== 4,
      explanation: q.explanation,
    })),
    topicBreakdown: [
      { topicTitle: 'Python Data Types', correct: 1, total: 1 },
      { topicTitle: 'Variable Naming', correct: 1, total: 1 },
      { topicTitle: 'Boolean Precedence', correct: 1, total: 1 },
      { topicTitle: 'Loops & range()', correct: 1, total: 2 },
    ],
    weakTopics: [
      {
        unitId: 'unit-2',
        unitTitle: 'Unit 2: Loops & Modular Functions',
        lessonId: 'l-loops-nested',
        lessonTitle: 'Tracing Loops & Factorial Iteration',
        accuracyPercent: 50,
      },
    ],
    recommendationsStatus: 'available',
    recommendations: [
      {
        lessonId: 'l-loops-nested',
        lessonTitle: 'Tracing Loops & Factorial Iteration',
        unitTitle: 'Unit 2: Loops & Modular Functions',
        reason: 'Strengthen nested loop trace accuracy before your next timed mock.',
      },
    ],
  };

  return {
    lessonStatus: {
      'l-py-vars': { status: 'Completed', completionPercent: 100 },
      'l-py-cond': { status: 'Completed', completionPercent: 100 },
      'l-loops-nested': { status: 'InProgress', completionPercent: 50 },
    },
    lessonPointsAwarded: {
      'l-py-vars': true,
      'l-py-cond': true,
    },
    lastOpenedLessonId: 'l-loops-nested',
    lastOpenedAt: '2026-12-08T18:10:00Z',
    exerciseState: {
      'ex-grade': {
        status: 'Solved',
        hintsUsed: 0,
        pointsAwarded: true,
        submissions: [
          {
            id: exGradeSubId,
            attemptNo: 1,
            status: 'Solved',
            passedTests: 5,
            totalTests: 5,
            submittedAt: '2026-12-08T16:40:00Z',
            sourceCode: SEED_EXERCISES[0]!.solutionCode,
          },
        ],
        reviews: {
          [exGradeSubId]: {
            submissionId: exGradeSubId,
            status: 'completed',
            whatWentWell: [
              'Checked thresholds cleanly from highest (90) to lowest (75).',
              'Used clear return statements without unnecessary nesting.',
            ],
            howToImprove: ['Consider adding input bounds validation if score can exceed 100.'],
          },
        },
      },
      'ex-factorial': {
        status: 'NotStarted',
        hintsUsed: 0,
        pointsAwarded: false,
        submissions: [
          {
            id: exFactSubId,
            attemptNo: 1,
            status: 'NotStarted',
            passedTests: 1,
            totalTests: 3,
            submittedAt: '2026-12-08T18:05:00Z',
            sourceCode: SEED_EXERCISES[1]!.starterCode,
          },
        ],
        reviews: {},
      },
    },
    assessmentAttempts: {
      'quiz-1': [mockQuizAttempt],
      'mock-1': [mockExamAttempt],
    },
    assessmentAwardedCountedCorrect: {
      'quiz-1': 2,
      'mock-1': 4,
    },
    activeAttempts: {},
    tutorHistory: [
      {
        id: 'tut-1',
        role: 'student',
        content: 'Why does `range(1, n)` stop before `n`?',
        createdAt: '2026-12-08T18:00:00Z',
      },
      {
        id: 'tut-2',
        role: 'assistant',
        content:
          'In Python, `range(start, stop)` uses a half-open interval `[start, stop)` — it includes `start` and excludes `stop`. To multiply `n` itself inside your factorial loop, write `range(1, n + 1)`.',
        outOfScope: false,
        sources: [
          {
            sourceType: 'Lesson',
            sourceId: 'l-loops-nested',
            title: 'Tracing Loops & Factorial Iteration',
          },
          { sourceType: 'Glossary', sourceId: 'gl-loop', title: 'Iteration' },
        ],
        createdAt: '2026-12-08T18:00:02Z',
      },
    ],
    pointsHistory: pastHistory,
    linkingCode: { code: 'CB-4829-EG', used: false, linkedParentName: null },
    weakTopicAccuracy: {
      'l-loops-nested': 50,
      'l-bin-search': 62,
      'l-sql-joins': 65,
    },
  };
}

function createInitialBlankStore(code: string): StudentProgressStore {
  return {
    lessonStatus: {},
    lessonPointsAwarded: {},
    lastOpenedLessonId: null,
    lastOpenedAt: null,
    exerciseState: {},
    assessmentAttempts: {},
    assessmentAwardedCountedCorrect: {},
    activeAttempts: {},
    tutorHistory: [],
    pointsHistory: [],
    linkingCode: { code, used: false, linkedParentName: null },
    weakTopicAccuracy: {},
  };
}

function createInitialCommunityPosts(): StoredCommunityPost[] {
  const now = Date.now();
  const hoursAgo = (h: number) => new Date(now - h * 60 * 60 * 1000).toISOString();

  return [
    {
      id: 'post-1',
      title: 'ليه اللوب بتاعة المضروب (factorial) بتطلع 24 بدل 120 لما n = 5؟',
      content:
        'كتبت اللوب دي في تمرين Python واختبار رقم 2 طلع غلط.. هو `range()` مش بتحسب الرقم الأخير معاها؟\n\n```python\ndef factorial(n):\n    result = 1\n    for i in range(1, n):\n        result *= i\n    return result\n```',
      lessonId: 'l-loops-nested',
      lessonTitle: 'Tracing Loops & Factorial Iteration',
      authorId: RETURNING_STUDENT_ID,
      authorName: 'يوسف عادل',
      authorAvatarKey: 'youssef',
      createdAt: hoursAgo(2),
      bestAnswerId: 'ans-1',
      likedByUserIds: [
        '22222222-2222-4222-8222-222222222222',
        '44444444-4444-4444-8444-444444444444',
        '66666666-6666-4666-8666-666666666666',
      ],
      answers: [
        {
          id: 'ans-1',
          authorId: '22222222-2222-4222-8222-222222222222',
          authorName: 'سلمى طارق',
          authorAvatarKey: 'salma',
          content:
            'أيوه بالظبط! `range(1, n)` بتقف عند `n - 1`. لو غيرتها لـ `range(1, n + 1)` هتحسب الـ 5 معاها والناتج هيطلع `120`:\n\n```python\nfor i in range(1, n + 1):\n    result *= i\n```',
          isBestAnswer: true,
          createdAt: hoursAgo(1.5),
          likedByUserIds: [RETURNING_STUDENT_ID, '44444444-4444-4444-8444-444444444444'],
        },
        {
          id: 'ans-2',
          authorId: '44444444-4444-4444-8444-444444444444',
          authorName: 'عمر خالد',
          authorAvatarKey: 'omar',
          content:
            'وخد بالك كمان تتأكد إن `factorial(0)` بترجع `1`، لأن `range(1, 1)` مش بتلف ولا مرة فبتسيب `result = 1` زي ما هي.',
          isBestAnswer: false,
          createdAt: hoursAgo(1),
          likedByUserIds: [RETURNING_STUDENT_ID],
        },
      ],
    },
    {
      id: 'post-2',
      title: 'إمتى أستخدم HAVING بدل WHERE في أسئلة SQL بتاعة المنهج؟',
      content:
        'بتلخبط بينهم دايماً لما السؤال يطلب أعد الطلبة في كل مسار وأعرض المسارات اللي فيها أكتر من 5 طلبة بس.\n\n```sql\nSELECT track, COUNT(*) AS total\nFROM students\nGROUP BY track\nHAVING COUNT(*) > 5;\n```',
      lessonId: 'l-sql-joins',
      lessonTitle: 'SQL Queries, INNER JOIN & HAVING',
      authorId: '22222222-2222-4222-8222-222222222222',
      authorName: 'سلمى طارق',
      authorAvatarKey: 'salma',
      createdAt: hoursAgo(6),
      bestAnswerId: 'ans-3',
      likedByUserIds: [
        RETURNING_STUDENT_ID,
        '44444444-4444-4444-8444-444444444444',
        '66666666-6666-4666-8666-666666666666',
        '77777777-7777-4777-8777-777777777777',
      ],
      answers: [
        {
          id: 'ans-3',
          authorId: '66666666-6666-4666-8666-666666666666',
          authorName: 'مريم حسن',
          authorAvatarKey: 'mariam',
          content:
            'خدها قاعدة بسيطة: لو بتفلتر صفوف عادية قبل التجميع استخدم `WHERE track = "Python"`، ولو بتفلتر على نتيجة التجميع زي `COUNT` أو `SUM` بعد `GROUP BY` استخدم `HAVING`.',
          isBestAnswer: true,
          createdAt: hoursAgo(5),
          likedByUserIds: [RETURNING_STUDENT_ID, '22222222-2222-4222-8222-222222222222'],
        },
      ],
    },
    {
      id: 'post-3',
      title: 'إزاي أخلي الزرار في نص الكارت بالظبط باستخدام CSS Flexbox؟',
      content:
        'عملت كارت الطالب بتاع الوحدة 13 بـ HTML و CSS بس الزرار لازق في الجنب مش في النص، هل `align-items: center` لوحدها كفاية؟\n\n```css\n.card {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n}\n```',
      lessonId: null,
      lessonTitle: null,
      authorId: '44444444-4444-4444-8444-444444444444',
      authorName: 'عمر خالد',
      authorAvatarKey: 'omar',
      createdAt: hoursAgo(14),
      bestAnswerId: null,
      likedByUserIds: ['22222222-2222-4222-8222-222222222222'],
      reports: [
        {
          id: 'rep-seed-1',
          reporterId: '22222222-2222-4222-8222-222222222222',
          reason: 'السؤال محتاج توضيح أكتر وتحديد الدرس المرتبط بيه',
          createdAt: hoursAgo(4),
        },
      ],
      answers: [],
    },
    {
      id: 'post-4',
      title: 'ليه دالة print بتطبع النتيجة لكن return مش بتطبع حاجة؟',
      content:
        'وأنا بجرّب أكتب Function في Python لاحظت إن `return` مش بتظهر حاجة في الـ Output غير لما أحط جواها أو براها `print()`، إيه الفرق العملي بينهم؟\n\n```python\ndef add(a, b):\n    return a + b\n\nprint(add(3, 4))\n```',
      lessonId: 'l-func-scope',
      lessonTitle: 'Functions, Parameters & Scope',
      authorId: '66666666-6666-4666-8666-666666666666',
      authorName: 'مريم حسن',
      authorAvatarKey: 'mariam',
      createdAt: hoursAgo(26),
      bestAnswerId: 'ans-4',
      likedByUserIds: [
        RETURNING_STUDENT_ID,
        '22222222-2222-4222-8222-222222222222',
        '44444444-4444-4444-8444-444444444444',
      ],
      answers: [
        {
          id: 'ans-4',
          authorId: '22222222-2222-4222-8222-222222222222',
          authorName: 'سلمى طارق',
          authorAvatarKey: 'salma',
          content:
            '`print()` بس بتعرض الكلام على الشاشة للمستخدم، لكن `return` بترجّع القيمة للبرنامج عشان تقدر تخزّنها في متغير وتكمل عليها حسابات بعدين.',
          isBestAnswer: true,
          createdAt: hoursAgo(24),
          likedByUserIds: [RETURNING_STUDENT_ID, '66666666-6666-4666-8666-666666666666'],
        },
      ],
    },
  ];
}

function createInitialSecondGradeStore(): StudentProgressStore {
  return {
    lessonStatus: {
      'l-bin-search': { status: 'InProgress', completionPercent: 50 },
    },
    lessonPointsAwarded: {},
    lastOpenedLessonId: 'l-bin-search',
    lastOpenedAt: '2026-12-08T17:30:00Z',
    exerciseState: {},
    assessmentAttempts: {},
    assessmentAwardedCountedCorrect: {},
    activeAttempts: {},
    tutorHistory: [],
    pointsHistory: [
      {
        id: 'pt-sec2-1',
        reason: 'Practice streak milestone bonus',
        points: 60,
        createdAt: '2026-12-08T17:00:00Z',
      },
    ],
    linkingCode: {
      code: 'CB-ZIAD-2026',
      used: false,
      linkedParentName: null,
    },
    weakTopicAccuracy: {},
  };
}

export function resetMockStudentState(): void {
  studentStores = new Map();
  studentStores.set(RETURNING_STUDENT_ID, createInitialReturningStore());
  studentStores.set(SECOND_GRADE_STUDENT_ID, createInitialSecondGradeStore());
  communityPosts = createInitialCommunityPosts();
  mockFailFlags = {
    runnerUnavailable: false,
    aiUnavailable: false,
    aiRateLimited: false,
    recommendationsUnavailable: false,
  };
}

resetMockStudentState();

export function getOrCreateStudentStore(accountId: string): StudentProgressStore {
  const existing = studentStores.get(accountId);
  if (existing) return existing;
  const suffix = accountId.slice(-4).toUpperCase();
  const blank = createInitialBlankStore(`CB-${suffix}-EG`);
  studentStores.set(accountId, blank);
  return blank;
}

export function getCommunityPostsStore(): StoredCommunityPost[] {
  return communityPosts;
}

export function getMockFailFlags() {
  return mockFailFlags;
}

export function setMockFailFlags(patch: Partial<typeof mockFailFlags>): void {
  mockFailFlags = { ...mockFailFlags, ...patch };
}

export function isLessonCompletedForStore(lessonId: string, store: StudentProgressStore): boolean {
  const exercises = SEED_EXERCISES.filter((e) => e.lessonId === lessonId);
  if (exercises.length === 0) {
    return store.lessonStatus[lessonId]?.status === 'Completed';
  }
  return exercises.every((e) => {
    const st = store.exerciseState[e.id]?.status;
    return st === 'Solved' || st === 'Attempted';
  });
}

export function computeLessonStatusForStore(
  lessonId: string,
  store: StudentProgressStore,
): { status: LessonStatus; completionPercent: number } {
  const exercises = SEED_EXERCISES.filter((e) => e.lessonId === lessonId);
  if (exercises.length === 0) {
    return store.lessonStatus[lessonId] ?? { status: 'NotStarted', completionPercent: 0 };
  }
  const doneCount = exercises.filter((e) => {
    const st = store.exerciseState[e.id]?.status;
    return st === 'Solved' || st === 'Attempted';
  }).length;
  if (doneCount === exercises.length) {
    return { status: 'Completed', completionPercent: 100 };
  }
  const anyStarted =
    store.lessonStatus[lessonId]?.status === 'InProgress' ||
    exercises.some((e) => (store.exerciseState[e.id]?.submissions.length ?? 0) > 0);
  if (anyStarted) {
    return {
      status: 'InProgress',
      completionPercent: Math.max(25, Math.round((doneCount / exercises.length) * 100)),
    };
  }
  return { status: 'NotStarted', completionPercent: 0 };
}

export function toQuestionBankItem(q: SeedQuizQuestion): QuestionBankItem {
  return {
    id: q.id,
    lessonId: q.lessonId,
    lessonTitle: q.lessonTitle,
    unitId: q.unitId,
    unitTitle: q.unitTitle,
    questionText: q.questionText,
    questionType: q.questionType,
    difficulty: q.difficulty,
    textbookReference: q.textbookReference,
    options: q.options,
  };
}

export function buildAssessmentListItem(
  assessment: SeedAssessment,
  store: StudentProgressStore,
): AssessmentListItem {
  const attempts = store.assessmentAttempts[assessment.id] ?? [];
  const lastAttempt = attempts[attempts.length - 1];
  const countedScore =
    attempts.length === 0
      ? null
      : assessment.scorePolicy === 'Highest'
        ? Math.max(...attempts.map((a) => a.score))
        : (lastAttempt?.score ?? null);
  const lesson = assessment.lessonId
    ? SEED_LESSONS.find((l) => l.id === assessment.lessonId)
    : undefined;
  const locked = Boolean(
    assessment.lessonId && !isLessonCompletedForStore(assessment.lessonId, store),
  );

  return {
    id: assessment.id,
    title: assessment.title,
    unitId: assessment.unitId,
    unitTitle: assessment.unitTitle,
    lessonId: assessment.lessonId,
    lessonTitle: lesson?.title,
    questionCount: assessment.questionIds.length,
    durationMinutes: assessment.durationMinutes,
    attemptsUsed: attempts.length,
    maxAttempts: assessment.maxAttempts,
    countedScore,
    maxScore: assessment.questionIds.length,
    scorePolicy: assessment.scorePolicy,
    locked,
  };
}

export function buildAssessmentDetail(
  assessment: SeedAssessment,
  store: StudentProgressStore,
): AssessmentDetail {
  const summary = buildAssessmentListItem(assessment, store);
  const attempts = store.assessmentAttempts[assessment.id] ?? [];
  return {
    id: assessment.id,
    kind: assessment.kind,
    title: assessment.title,
    unitTitle: assessment.unitTitle,
    lessonTitle: summary.lessonTitle,
    questionCount: summary.questionCount,
    durationMinutes: assessment.durationMinutes,
    attemptsUsed: summary.attemptsUsed,
    maxAttempts: assessment.maxAttempts,
    countedScore: summary.countedScore,
    maxScore: summary.maxScore,
    scorePolicy: assessment.scorePolicy,
    locked: summary.locked,
    latestAttemptId: attempts[attempts.length - 1]?.attemptId ?? null,
    attemptsHistory: attempts.map((a) => ({
      attemptId: a.attemptId,
      attemptNo: a.attemptNo,
      score: a.score,
      maxScore: a.maxScore,
      submittedAt: a.submittedAt,
    })),
    rules: assessment.rules,
  };
}

export interface ScopedSeedCatalog {
  subjects: SeedSubject[];
  units: SeedUnit[];
  lessons: SeedLesson[];
  exercises: SeedExercise[];
  assessments: SeedAssessment[];
  questions: SeedQuizQuestion[];
  glossary: GlossaryTermDto[];
  subjectIds: Set<string>;
  unitIds: Set<string>;
  lessonIds: Set<string>;
  exerciseIds: Set<string>;
  assessmentIds: Set<string>;
  questionIds: Set<string>;
  glossaryIds: Set<string>;
}

export function getScopedSeedCatalog(grade?: string | null): ScopedSeedCatalog {
  const subjects = filterSubjectsByGrade(SEED_SUBJECTS, grade);
  const subjectIds = new Set(subjects.map((s) => s.id));
  const units = SEED_UNITS.filter((u) => subjectIds.has(u.subjectId));
  const unitIds = new Set(units.map((u) => u.id));
  const lessons = SEED_LESSONS.filter((l) => unitIds.has(l.unitId));
  const lessonIds = new Set(lessons.map((l) => l.id));
  const exercises = SEED_EXERCISES.filter((e) => lessonIds.has(e.lessonId));
  const exerciseIds = new Set(exercises.map((e) => e.id));
  const assessments = SEED_ASSESSMENTS.filter((a) => unitIds.has(a.unitId));
  const assessmentIds = new Set(assessments.map((a) => a.id));
  const questions = SEED_QUESTIONS.filter((q) => unitIds.has(q.unitId));
  const questionIds = new Set(questions.map((q) => q.id));
  const glossaryIds = new Set(lessons.flatMap((l) => l.glossaryTermIds));
  const glossary = SEED_GLOSSARY.filter((g) => glossaryIds.has(g.id));

  return {
    subjects,
    units,
    lessons,
    exercises,
    assessments,
    questions,
    glossary,
    subjectIds,
    unitIds,
    lessonIds,
    exerciseIds,
    assessmentIds,
    questionIds,
    glossaryIds,
  };
}
