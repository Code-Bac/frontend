export type LandingLocale = 'en' | 'ar';

export interface LocalizedText {
  en: string;
  ar: string;
}

export function resolveLocale(lang: string): LandingLocale {
  return lang.toLowerCase().startsWith('ar') ? 'ar' : 'en';
}

export function pickText(text: LocalizedText, lang: string): string {
  return text[resolveLocale(lang)];
}

export interface PeerCardItem {
  id: string;
  unit: string;
  unitLabel: LocalizedText;
  name: LocalizedText;
  role: LocalizedText;
  avatar: string;
  lesson: LocalizedText;
  duration: LocalizedText;
  pillTone: 'ice' | 'butter';
  progressWidth: string;
  desc: LocalizedText;
}

export interface LavenderFeatureCard {
  id: 'lavender';
  isLavender: true;
  title: LocalizedText;
  time: string;
  badge: LocalizedText;
  desc: LocalizedText;
}

export type WorkspaceCard = PeerCardItem | LavenderFeatureCard;

export const WORKSPACE_CARDS: WorkspaceCard[] = [
  {
    id: 'u19',
    unit: '19',
    unitLabel: { en: 'Unit', ar: 'الوحدة' },
    name: { en: 'Omar Khaled', ar: 'عمر خالد' },
    role: { en: 'Python Track', ar: 'مسار بايثون' },
    avatar: 'omar',
    lesson: { en: 'Functions & Scope', ar: 'الدوال ونطاق المتغيرات' },
    duration: { en: '45 min', ar: '45 د' },
    pillTone: 'ice',
    progressWidth: 'w-2/3',
    desc: {
      en: 'Master parameters, return values, and local vs. global scope with 6 guided Python exercises.',
      ar: 'أتقن المعاملات وقيم الإرجاع والفرق بين النطاق المحلي والعام مع 6 تمارين بايثون موجهة.',
    },
  },
  {
    id: 'u21',
    unit: '21',
    unitLabel: { en: 'Unit', ar: 'الوحدة' },
    name: { en: 'Salma Tarek', ar: 'سلمى طارق' },
    role: { en: 'Algorithms', ar: 'الخوارزميات' },
    avatar: 'salma',
    lesson: { en: 'Binary Search Trees', ar: 'البحث الثنائي' },
    duration: { en: '18 min', ar: '18 د' },
    pillTone: 'butter',
    progressWidth: 'w-1/2',
    desc: {
      en: 'Visual step-by-step trace of divide-and-conquer search and O(log n) complexity.',
      ar: 'تتبع مرئي خطوة بخطوة لخوارزمية البحث الثنائي وكفاءة O(log n).',
    },
  },
  {
    id: 'u22',
    unit: '22',
    unitLabel: { en: 'Unit', ar: 'الوحدة' },
    name: { en: 'Youssef Adel', ar: 'يوسف عادل' },
    role: { en: 'Web & JS', ar: 'الويب و JS' },
    avatar: 'youssef',
    lesson: { en: 'DOM & Async Events', ar: 'التفاعل مع DOM والأحداث' },
    duration: { en: '35 min', ar: '35 د' },
    pillTone: 'ice',
    progressWidth: 'w-4/5',
    desc: {
      en: 'Build interactive Baccalaureate web components using clean JavaScript event listeners.',
      ar: 'صمّم عناصر ويب تفاعلية لمشاريع البكالوريا باستخدام JavaScript بشكل منظم.',
    },
  },
  {
    id: 'u24',
    unit: '24',
    unitLabel: { en: 'Unit', ar: 'الوحدة' },
    name: { en: 'Mariam Hassan', ar: 'مريم حسن' },
    role: { en: 'Exam Prep', ar: 'تحضير الامتحان' },
    avatar: 'mariam',
    lesson: { en: 'Tracing Nested Loops', ar: 'تتبع الحلقات المتداخلة' },
    duration: { en: '45 min', ar: '45 د' },
    pillTone: 'butter',
    progressWidth: 'w-3/4',
    desc: {
      en: 'Interactive walkthrough of nested loop complexity & common Bac exam pitfalls.',
      ar: 'شرح تفاعلي لتعقيد الحلقات المتداخلة وأشهر الأخطاء في أسئلة امتحان البكالوريا.',
    },
  },
  {
    id: 'lavender',
    isLavender: true,
    title: { en: 'Data Structures & Loops', ar: 'هياكل البيانات والحلقات' },
    time: '08:30',
    badge: { en: 'Micro-Lesson • 08:30', ar: 'درس سريع • 08:30' },
    desc: {
      en: 'Learn how nested loops iterate over 2D lists and matrices—one of the highest-weighted topics in the Baccalaureate Computer Science exam.',
      ar: 'اتعلم إزاي الحلقات المتداخلة بتتعامل مع القوائم ثنائية الأبعاد والمصفوفات — من أهم موضوعات امتحان علوم الحاسب.',
    },
  },
  {
    id: 'u26',
    unit: '26',
    unitLabel: { en: 'Unit', ar: 'الوحدة' },
    name: { en: 'Karim Nabil', ar: 'كريم نبيل' },
    role: { en: 'Databases', ar: 'قواعد البيانات' },
    avatar: 'karim',
    lesson: { en: 'SQL Joins & Queries', ar: 'استعلامات SQL والربط' },
    duration: { en: '56 min', ar: '56 د' },
    pillTone: 'ice',
    progressWidth: 'w-3/5',
    desc: {
      en: 'Write clean SELECT, JOIN, and GROUP BY queries on real student enrollment tables.',
      ar: 'اكتب استعلامات SELECT و JOIN و GROUP BY على جداول طلاب حقيقية.',
    },
  },
];

export const LANDING_LEADERBOARD = {
  week: {
    champion: {
      name: { en: 'Kamal Tarek', ar: 'كمال طارق' },
      avatar: 'kamal',
      pctNum: 100,
    },
    rows: [
      {
        rank: 2,
        name: { en: 'Omar Khaled', ar: 'عمر خالد' },
        pctNum: 92,
        avatar: 'omar',
        tone: 'lavender' as const,
      },
      {
        rank: 3,
        name: { en: 'Salma Tarek', ar: 'سلمى طارق' },
        pctNum: 89,
        avatar: 'salma',
        tone: 'butter' as const,
      },
      {
        rank: 4,
        name: { en: 'Youssef Adel', ar: 'يوسف عادل' },
        pctNum: 84,
        avatar: 'youssef',
        tone: 'ice' as const,
      },
      {
        rank: 5,
        name: { en: 'Mariam Hassan', ar: 'مريم حسن' },
        pctNum: 78,
        avatar: 'mariam',
        tone: 'success' as const,
      },
      {
        rank: 6,
        name: { en: 'Karim Nabil', ar: 'كريم نبيل' },
        pctNum: 71,
        avatar: 'karim',
        tone: 'danger' as const,
      },
    ],
  },
  all: {
    champion: {
      name: { en: 'Nourhan Ali', ar: 'نورهان علي' },
      avatar: 'nourhan',
      pctNum: 100,
    },
    rows: [
      {
        rank: 2,
        name: { en: 'Kamal Tarek', ar: 'كمال طارق' },
        pctNum: 98,
        avatar: 'kamal',
        tone: 'lavender' as const,
      },
      {
        rank: 3,
        name: { en: 'Mariam Hassan', ar: 'مريم حسن' },
        pctNum: 95,
        avatar: 'mariam',
        tone: 'butter' as const,
      },
      {
        rank: 4,
        name: { en: 'Omar Khaled', ar: 'عمر خالد' },
        pctNum: 91,
        avatar: 'omar',
        tone: 'ice' as const,
      },
      {
        rank: 5,
        name: { en: 'Salma Tarek', ar: 'سلمى طارق' },
        pctNum: 88,
        avatar: 'salma',
        tone: 'success' as const,
      },
      {
        rank: 6,
        name: { en: 'Youssef Adel', ar: 'يوسف عادل' },
        pctNum: 86,
        avatar: 'youssef',
        tone: 'danger' as const,
      },
    ],
  },
};

export interface LandingRoadmapStep {
  num: string;
  threshold: number;
  tone: 'bezel' | 'butter' | 'lavender' | 'teal';
  unit: LocalizedText;
  title: LocalizedText;
  desc: LocalizedText;
  chip: string;
  meta: LocalizedText;
}

export const LANDING_ROADMAP_STEPS: LandingRoadmapStep[] = [
  {
    num: '01',
    threshold: 0.16,
    tone: 'bezel',
    unit: { en: 'Unit 01 • Python Core', ar: 'الوحدة 01 • بايثون الأساسي' },
    title: { en: 'Python Foundations & Loops', ar: 'أساسيات بايثون والحلقات' },
    desc: {
      en: 'Variables, lists, functions & dry-run loop tracing directly from the official textbook.',
      ar: 'المتغيرات، القوائم، الدوال وتتبع الحلقات مباشرة من الكتاب المدرسي.',
    },
    chip: 'def solve():',
    meta: { en: 'Textbook p. 34 • 6 Labs', ar: 'الكتاب ص 34 • 6 تمارين' },
  },
  {
    num: '02',
    threshold: 0.38,
    tone: 'butter',
    unit: { en: 'Unit 04 • Algorithms', ar: 'الوحدة 04 • الخوارزميات' },
    title: { en: 'Binary Search & Recursion', ar: 'البحث الثنائي والاستدعاء الذاتي' },
    desc: {
      en: 'Master O(log n) divide-and-conquer search, sorting steps, and call stack frames.',
      ar: 'أتقن البحث الثنائي O(log n)، خوارزميات الترتيب، وتتبع مكدّس الاستدعاء.',
    },
    chip: 'O(log n)',
    meta: { en: 'Textbook p. 54 • 5 Labs', ar: 'الكتاب ص 54 • 5 تمارين' },
  },
  {
    num: '03',
    threshold: 0.6,
    tone: 'lavender',
    unit: { en: 'Unit 11 • Web & SQL', ar: 'الوحدة 11 • الويب وقواعد البيانات' },
    title: { en: 'JS DOM & Relational SQL', ar: 'أحداث DOM واستعلامات SQL' },
    desc: {
      en: 'Wire interactive browser events and filter grouped database tables with HAVING.',
      ar: 'برمج أحداث المتصفح التفاعلية وصفّ الجداول العلائقية بـ GROUP BY و HAVING.',
    },
    chip: 'SELECT *',
    meta: { en: 'Textbook p. 71 • 5 Labs', ar: 'الكتاب ص 71 • 5 تمارين' },
  },
  {
    num: '04',
    threshold: 0.8,
    tone: 'teal',
    unit: { en: 'Unit 20 • Exam Prep', ar: 'الوحدة 20 • الاستعداد للامتحان' },
    title: { en: 'Timed Baccalaureate Mocks', ar: 'امتحانات البكالوريا التجريبية' },
    desc: {
      en: '60-minute Ministry-style timed mocks with instant weak-topic AI study paths.',
      ar: 'امتحانات موقوتة على نمط الوزارة مع تشخيص فوري لنقاط الضعف وخطة مراجعة.',
    },
    chip: '60:00 TIMED',
    meta: { en: '3 Attempts • +5 pts / Q', ar: '3 محاولات • +5 نقاط للسؤال' },
  },
];

export interface LandingTrack {
  unitNum: string;
  unitLabel: LocalizedText;
  cat: 'python' | 'algorithms' | 'web' | 'exam';
  title: LocalizedText;
  duration: LocalizedText;
  pct: string;
  tone: 'ice' | 'butter' | 'lavender';
  icon: string;
  desc: LocalizedText;
}

export const LANDING_TRACKS: LandingTrack[] = [
  {
    unitNum: '01',
    unitLabel: { en: 'Unit 01', ar: 'الوحدة 01' },
    cat: 'python',
    title: { en: 'Python Variables, Loops & Lists', ar: 'متغيرات بايثون والحلقات والقوائم' },
    duration: { en: '40 min', ar: '40 د' },
    pct: '85%',
    tone: 'ice',
    icon: '🐍',
    desc: {
      en: 'Build rock-solid foundations in Python syntax, list slicing, and loop invariants.',
      ar: 'ابنِ أساس قوي في قواعد بايثون وتقطيع القوائم وتتبع الحلقات.',
    },
  },
  {
    unitNum: '04',
    unitLabel: { en: 'Unit 04', ar: 'الوحدة 04' },
    cat: 'algorithms',
    title: { en: 'Sorting & Searching Algorithms', ar: 'خوارزميات الترتيب والبحث' },
    duration: { en: '35 min', ar: '35 د' },
    pct: '70%',
    tone: 'butter',
    icon: '⚡',
    desc: {
      en: 'Compare Bubble, Insertion, and Binary Search with interactive step counters.',
      ar: 'قارن بين الترتيب الفقاعي والإدراج والبحث الثنائي بعدّاد خطوات تفاعلي.',
    },
  },
  {
    unitNum: '07',
    unitLabel: { en: 'Unit 07', ar: 'الوحدة 07' },
    cat: 'web',
    title: { en: 'HTML5, CSS Grid & JS DOM', ar: 'HTML5 و CSS Grid و JS DOM' },
    duration: { en: '50 min', ar: '50 د' },
    pct: '90%',
    tone: 'lavender',
    icon: '🌐',
    desc: {
      en: 'Create responsive interfaces and handle real-time user input in the browser.',
      ar: 'صمّم واجهات متجاوبة واتعامل مع تفاعل المستخدم لحظياً في المتصفح.',
    },
  },
  {
    unitNum: '11',
    unitLabel: { en: 'Unit 11', ar: 'الوحدة 11' },
    cat: 'web',
    title: { en: 'Relational Databases & SQL', ar: 'قواعد البيانات العلائقية و SQL' },
    duration: { en: '45 min', ar: '45 د' },
    pct: '60%',
    tone: 'ice',
    icon: '🗄️',
    desc: {
      en: 'Design normalized schemas and master SELECT, WHERE, and INNER JOIN queries.',
      ar: 'صمّم جداول منظمة واتقن استعلامات SELECT و WHERE و INNER JOIN.',
    },
  },
  {
    unitNum: '15',
    unitLabel: { en: 'Unit 15', ar: 'الوحدة 15' },
    cat: 'algorithms',
    title: { en: 'Recursion & Call Stack Tracing', ar: 'الاستدعاء الذاتي وتتبع المكدس' },
    duration: { en: '30 min', ar: '30 د' },
    pct: '75%',
    tone: 'butter',
    icon: '🔁',
    desc: {
      en: 'Visualize recursive function frames and never miss a base-case question again.',
      ar: 'اتابع إطارات الاستدعاء الذاتي بوضوح وماتغلطش في شرط التوقف تاني.',
    },
  },
  {
    unitNum: '20',
    unitLabel: { en: 'Unit 20', ar: 'الوحدة 20' },
    cat: 'exam',
    title: { en: 'Baccalaureate Timed Mock Exams', ar: 'امتحانات البكالوريا التجريبية الموقوتة' },
    duration: { en: '60 min', ar: '60 د' },
    pct: '50%',
    tone: 'lavender',
    icon: '🏆',
    desc: {
      en: 'Full-length simulated exams with instant rubric scoring and peer rankings.',
      ar: 'امتحانات محاكية للامتحان النهائي مع تصحيح فوري حسب نموذج الإجابة.',
    },
  },
];

export type SandboxPresetKey = 'grade' | 'binary' | 'recursion';

export const SANDBOX_PRESETS: Record<
  SandboxPresetKey,
  {
    title: LocalizedText;
    unit: LocalizedText;
    summary: LocalizedText;
    unitTone: 'ice' | 'lavender' | 'bezel';
    file: string;
    hints: { en: [string, string]; ar: [string, string] };
    code: string;
    lines: string[];
  }
> = {
  grade: {
    title: { en: 'Python: Grade Calculator', ar: 'بايثون: حاسبة التقديرات' },
    unit: { en: 'Unit 19', ar: 'الوحدة 19' },
    summary: {
      en: 'Compute weighted Bac CS score & assign distinction tier.',
      ar: 'احسب تقدير علوم الحاسب وطابق الشروط حسب الدرجة.',
    },
    unitTone: 'bezel',
    file: 'grade_calculator.py',
    hints: {
      en: [
        '💡 Hint 1/2: Check the highest threshold (score >= 90) first before checking lower tiers so high scores do not match earlier branches.',
        '✨ Hint 2/2: Use elif score >= 75: return "Very Good (B)" and fall back to return "Pass (C)" for all other scores.',
      ],
      ar: [
        '💡 تلميحة 1/2: اختبر الشرط الأعلى (score >= 90) الأول عشان الدرجات الكبيرة ماتدخلش في شرط أقل بالخطأ.',
        '✨ تلميحة 2/2: استخدم elif score >= 75: return "Very Good (B)" وبعدها return "Pass (C)" لباقي الدرجات.',
      ],
    },
    code: `def bac_grade(score):\n    if score >= 90:\n        return "Distinction (A+)"\n    elif score >= 75:\n        return "Very Good (B)"\n    return "Pass (C)"\n\nprint("Student Result:", bac_grade(94))`,
    lines: [
      '> Running grade_calculator.py...',
      'Student Result: Distinction (A+)',
      '✓ Test 1 (score=94) -> Distinction (A+)',
      '✓ Test 2 (score=82) -> Very Good (B)',
      '✓ Test 3 (score=68) -> Pass (C)',
      '✓ Test 4 (edge=90)  -> Distinction (A+)',
      '0.02s • All 4 test cases passed (+50 XP)',
    ],
  },
  binary: {
    title: { en: 'Algorithms: Binary Search', ar: 'الخوارزميات: البحث الثنائي' },
    unit: { en: 'Unit 21', ar: 'الوحدة 21' },
    summary: {
      en: 'Find target student ID in O(log n) sorted array steps.',
      ar: 'ابحث عن رقم الطالب في مصفوفة مرتبة بتعقيد O(log n).',
    },
    unitTone: 'ice',
    file: 'binary_search.py',
    hints: {
      en: [
        '💡 Hint 1/2: On each step, compute mid = (low + high) // 2 and compare arr[mid] with target.',
        '✨ Hint 2/2: If arr[mid] < target, move low = mid + 1; otherwise move high = mid - 1 until low > high.',
      ],
      ar: [
        '💡 تلميحة 1/2: في كل خطوة احسب المنتصف mid = (low + high) // 2 وقارن arr[mid] بالقيمة المطلوبة.',
        '✨ تلميحة 2/2: لو arr[mid] < target حرّك low = mid + 1، غير كده حرّك high = mid - 1 لحد ما low > high.',
      ],
    },
    code: `def binary_search(arr, target):\n    low, high = 0, len(arr) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if arr[mid] == target:\n            return mid\n        elif arr[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1\n\nprint("Index:", binary_search([10, 24, 35, 48, 62], 48))`,
    lines: [
      '> Running binary_search.py...',
      'Index: 3',
      '✓ Test 1 (target=48) -> index 3 (2 steps)',
      '✓ Test 2 (target=10) -> index 0 (2 steps)',
      '✓ Test 3 (target=99) -> -1 (not found)',
      '✓ Test 4 (O(log n))  -> Verified',
      '0.01s • All 4 test cases passed (+50 XP)',
    ],
  },
  recursion: {
    title: { en: 'Logic: Recursion Trace', ar: 'المنطق: تتبع الاستدعاء الذاتي' },
    unit: { en: 'Unit 24', ar: 'الوحدة 24' },
    summary: {
      en: 'Trace factorial call stack & verify base-case termination.',
      ar: 'تتبع مكدس دالة المضروب واتأكد من شرط التوقف.',
    },
    unitTone: 'lavender',
    file: 'recursion_trace.py',
    hints: {
      en: [
        '💡 Hint 1/2: Every recursive function needs a base case that stops the call stack from growing infinitely.',
        '✨ Hint 2/2: Return 1 when n <= 1, and multiply n * factorial(n - 1) for the recursive step.',
      ],
      ar: [
        '💡 تلميحة 1/2: أي دالة تستدعي نفسها لازم يكون عندها Base Case يوقف الاستدعاء قبل ما يكبر إلى ما لا نهاية.',
        '✨ تلميحة 2/2: رجّع 1 لما n <= 1، واضرب n * factorial(n - 1) في خطوة الاستدعاء الذاتي.',
      ],
    },
    code: `def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\n\nfor k in range(1, 6):\n    print(f"{k}! = {factorial(k)}")`,
    lines: [
      '> Running recursion_trace.py...',
      '1! = 1  |  2! = 2  |  3! = 6  |  4! = 24  |  5! = 120',
      '✓ Base case n <= 1 verified',
      '✓ Stack depth optimal (5 frames)',
      '0.02s • All test cases passed (+50 XP)',
    ],
  },
};

export const LANDING_FLASHCARDS: {
  tag: LocalizedText;
  q: LocalizedText;
  a: LocalizedText;
  code: string;
}[] = [
  {
    tag: { en: 'Binary Search • 1/4', ar: 'البحث الثنائي • 1/4' },
    q: {
      en: 'What is the worst-case time complexity of Binary Search on a sorted list of n elements?',
      ar: 'ما هو التعقيد الزمني لأسوأ حالة في البحث الثنائي (Binary Search) لقائمة مرتبة من n عنصر؟',
    },
    a: {
      en: 'O(log n) — Each comparison eliminates half of the remaining search space.',
      ar: 'O(log n) — كل مقارنة تستبعد نصف العناصر المتبقية في مساحة البحث.',
    },
    code: 'mid = (low + high) // 2',
  },
  {
    tag: { en: 'List vs Tuple • 2/4', ar: 'القوائم والصفوف • 2/4' },
    q: {
      en: 'What is the difference between a Python list and a tuple?',
      ar: 'ما الفرق بين القائمة (List) والصف (Tuple) في بايثون؟',
    },
    a: {
      en: 'Lists are mutable (can be modified in place), whereas tuples are immutable and faster for fixed records.',
      ar: 'القوائم قابلة للتعديل (Mutable)، أما الصفوف فهي غير قابلة للتعديل (Immutable) وأسرع للبيانات الثابتة.',
    },
    code: 'scores = [95, 88]     # mutable\ncoords = (30.0, 31.2) # immutable',
  },
  {
    tag: { en: 'SQL HAVING • 3/4', ar: 'قواعد البيانات • 3/4' },
    q: {
      en: 'Which SQL clause filters grouped aggregate results like COUNT(*) > 5?',
      ar: 'أي جملة في SQL تُستخدم لتصفية نتائج التجميع مثل COUNT(*) > 5؟',
    },
    a: {
      en: 'HAVING — WHERE filters individual rows before grouping; HAVING filters groups after GROUP BY.',
      ar: 'HAVING — جملة WHERE تصفّي الصفوف قبل التجميع، بينما HAVING تصفّي المجموعات بعد GROUP BY.',
    },
    code: 'SELECT track, COUNT(*) FROM students\nGROUP BY track HAVING COUNT(*) > 5;',
  },
  {
    tag: { en: 'Base Case • 4/4', ar: 'الاستدعاء الذاتي • 4/4' },
    q: {
      en: 'What happens if a recursive function is missing a valid base case?',
      ar: 'ماذا يحدث إذا غاب شرط التوقف (Base Case) عن دالة الاستدعاء الذاتي؟',
    },
    a: {
      en: 'Infinite recursion occurs until Python raises a RecursionError (stack overflow).',
      ar: 'يحدث استدعاء ذاتي لا نهائي حتى يُظهر بايثون خطأ RecursionError بسبب امتلاء المكدس.',
    },
    code: 'if n == 0: return 1  # essential base case',
  },
];

export const LANDING_TESTIMONIALS: {
  name: LocalizedText;
  city: LocalizedText;
  avatar: string;
  badge: LocalizedText;
  quote: LocalizedText;
}[] = [
  {
    name: { en: 'Salma Tarek', ar: 'سلمى طارق' },
    city: { en: 'Cairo • Bac CS', ar: 'القاهرة • علوم الحاسب' },
    avatar: 'salma',
    badge: { en: '99% Mock Score', ar: '99% في التجريبي' },
    quote: {
      en: 'The 15-minute micro-lessons and instant Python sandbox turned recursion from my hardest unit into my favorite topic.',
      ar: 'الدروس السريعة والمحرر المباشر حولوا الاستدعاء الذاتي من أصعب وحدة عندي لأكتر درس بحبه.',
    },
  },
  {
    name: { en: 'Omar Khaled', ar: 'عمر خالد' },
    city: { en: 'Alexandria • Bac CS', ar: 'الإسكندرية • علوم الحاسب' },
    avatar: 'omar',
    badge: { en: '42-Day Streak', ar: 'سلسلة 42 يوم' },
    quote: {
      en: 'Competing on the weekly peer leaderboard kept me coding every single evening. My parents love the weekly mastery ring!',
      ar: 'المنافسة في لوحة المتصدرين الأسبوعية خلتني أتدرب كل يوم، وأهلي بيتابعوا تقرير الإتقان الأسبوعي بسهولة.',
    },
  },
  {
    name: { en: 'Mariam Hassan', ar: 'مريم حسن' },
    city: { en: 'Minya • Bac CS', ar: 'المنيا • علوم الحاسب' },
    avatar: 'mariam',
    badge: { en: 'Top 3 Cohort', ar: 'ضمن أول 3' },
    quote: {
      en: 'I practice 3D bilingual flashcards on my phone on the bus. Everything matches our Egyptian Baccalaureate CS syllabus.',
      ar: 'براجع بالبطاقات التفاعلية من موبايلي في أي وقت، وكل كلمة متطابقة مع منهج البكالوريا المصرية.',
    },
  },
];

export const LANDING_FAQS: { q: LocalizedText; a: LocalizedText }[] = [
  {
    q: {
      en: 'Is <CodeBac/> aligned with the Egyptian Baccalaureate CS syllabus?',
      ar: 'هل منصة <CodeBac/> متوافقة مع منهج علوم الحاسب للبكالوريا المصرية؟',
    },
    a: {
      en: 'Yes! Every unit, coding challenge, and mock exam is mapped directly to the official Egyptian Baccalaureate Computer Science curriculum (Python, Algorithms, Web, and SQL).',
      ar: 'نعم! كل وحدة وتمرين برمجي وامتحان تجريبي مربوط مباشرة بالمنهج الرسمي لعلوم الحاسب في البكالوريا المصرية (Python والخوارزميات والويب وSQL).',
    },
  },
  {
    q: {
      en: 'Can I code on my phone or tablet without installing anything?',
      ar: 'هل أقدر أكتب وأجرب الكود من الموبايل أو التابلت من غير أي تثبيت؟',
    },
    a: {
      en: 'Absolutely. Our cloud browser IDE runs smoothly on mobile phones, tablets, and laptops with zero setup required.',
      ar: 'طبعاً، المحرر المباشر بيشتغل مباشرة في المتصفح على الموبايل والتابلت واللابتوب من غير تحميل أي برامج.',
    },
  },
  {
    q: {
      en: 'What is included in the free tier?',
      ar: 'إيه الموجود مجاناً على المنصة؟',
    },
    a: {
      en: 'You get free access to core micro-lessons, the interactive Python/Algorithms sandbox, 3D bilingual flashcards, and the weekly peer leaderboard.',
      ar: 'تقدر تدخل مجاناً على الدروس الأساسية، محرر بايثون المباشر، بطاقات المراجعة ثنائية اللغة، ولوحة المتصدرين الأسبوعية.',
    },
  },
  {
    q: {
      en: 'How does parent progress tracking work?',
      ar: 'متابعة ولي الأمر بتشتغل إزاي؟',
    },
    a: {
      en: 'Parents link via a one-time student code to view a clean, read-only weekly mastery snapshot showing completed units, daily streaks, and mock exam readiness.',
      ar: 'ولي الأمر بيربط حسابه بكود الطالب لمرة واحدة عشان يشوف ملخص أسبوعي واضح للدروس المكتملة والسلسلة اليومية وجاهزية الامتحانات.',
    },
  },
];

export const HERO_PARTICLES = Array.from({ length: 22 }).map((_, i) => {
  const symbols = ['0', '1', '+', '•', '•', '0', '1'];
  const tones = [
    'var(--brand-teal)',
    'var(--text-secondary)',
    'var(--brand-teal)',
    'var(--lavender-card)',
    'var(--butter-pill)',
  ];
  const sym = symbols[i % symbols.length] ?? '0';
  return {
    id: i,
    left: `${(3 + ((i * 37) % 92)).toFixed(1)}%`,
    dur: `${(5.5 + ((i * 1.3) % 5)).toFixed(2)}s`,
    delay: `${(-((i * 1.7) % 8.5)).toFixed(2)}s`,
    drift: `${((i % 5) - 2) * 11}px`,
    sym,
    isDot: sym === '•',
    color: tones[i % tones.length] ?? 'var(--brand-teal)',
  };
});
