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

export type RoadmapYearKey = 'year1' | 'year2';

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

export const LANDING_ROADMAP_BY_YEAR: Record<RoadmapYearKey, LandingRoadmapStep[]> = {
  year1: [
    {
      num: '01',
      threshold: 0.16,
      tone: 'bezel',
      unit: { en: 'Units 1–3 • Security & Rights', ar: 'الوحدة 1–3 • الأمن والخصوصية' },
      title: { en: 'Digital Safety & Encryption', ar: 'أمان البيانات والـ Encryption' },
      desc: {
        en: 'Privacy laws, Malware threats, 2FA authentication, Digital Signatures & HTTPS / TLS.',
        ar: 'حماية البيانات الشخصية، أنواع الـ Malware، تفعيل الـ 2FA، والـ Encryption في HTTPS.',
      },
      chip: 'HTTPS / 2FA',
      meta: { en: 'Units 1–3 • Foundations', ar: '3 وحدات • الأساسيات' },
    },
    {
      num: '02',
      threshold: 0.38,
      tone: 'butter',
      unit: { en: 'Units 6–8 • Systems & Networks', ar: 'الوحدة 6–8 • الأنظمة والشبكات' },
      title: { en: 'Binary, Logic Gates & TCP/IP', ar: 'الـ Binary، الدوائر والشبكات' },
      desc: {
        en: 'Binary/Hex conversions, RGB images, Logic Adders, DNS, IPv4 & TCP vs UDP packets.',
        ar: 'تحويلات الـ Binary والـ Hex، ألوان RGB، بوابات الـ Logic، وعناوين IP و TCP/UDP.',
      },
      chip: 'TCP / UDP',
      meta: { en: 'Units 6–8 • Architecture', ar: '3 وحدات • البنية التحتية' },
    },
    {
      num: '03',
      threshold: 0.6,
      tone: 'lavender',
      unit: { en: 'Units 9–12 • SQL & Python', ar: 'الوحدة 9–12 • SQL و Python' },
      title: { en: 'Databases, Flowcharts & Python', ar: 'قواعد البيانات والـ Python' },
      desc: {
        en: 'Relational SQL queries, Flowcharts, loops (for/while), 1D/2D lists & Python functions.',
        ar: 'جداول SQL، رسم الـ Flowcharts، الحلقات والـ Lists، وكتابة Functions بـ Python.',
      },
      chip: 'def solve():',
      meta: { en: 'Units 9–12 • Core Coding', ar: '4 وحدات • برمجة و SQL' },
    },
    {
      num: '04',
      threshold: 0.8,
      tone: 'teal',
      unit: { en: 'Unit 13 • AI & Web Projects', ar: 'الوحدة 13 • مشاريع الويب والـ AI' },
      title: { en: 'GenAI Prompts & Web Apps', ar: 'بناء Web Apps بالـ JS و AI' },
      desc: {
        en: 'Prompt Engineering with Copilot and building interactive HTML/CSS/JS quiz & canvas game apps.',
        ar: 'توظيف الـ Generative AI مع HTML و CSS و JS عشان تبني تطبيق اختبارات ولعبة تفاعلية.',
      },
      chip: 'HTML / JS',
      meta: { en: 'Capstone • Web & GenAI', ar: 'المشروع العملي • ويب و AI' },
    },
  ],
  year2: [
    {
      num: '01',
      threshold: 0.16,
      tone: 'bezel',
      unit: { en: 'Part 1 • Ch. 1–2', ar: 'ترم 1 • الفصل 1–2' },
      title: { en: 'AI Ethics & Network Defense', ar: 'الـ AI والأمن السيبراني' },
      desc: {
        en: 'Explainable AI (XAI), algorithmic bias, TLS handshake, VPN, DMZ isolation & Zero Trust.',
        ar: 'فهم الـ Algorithmic Bias والـ XAI، وتأمين الشبكات بالـ TLS، الـ VPN، الـ DMZ و Zero Trust.',
      },
      chip: 'Zero Trust',
      meta: { en: 'Part 1 • Security & AI', ar: 'الترم الأول • أمن و AI' },
    },
    {
      num: '02',
      threshold: 0.38,
      tone: 'butter',
      unit: { en: 'Part 1 • Ch. 3–4', ar: 'ترم 1 • الفصل 3–4' },
      title: { en: '3-Tier Web Apps & CRAP UX', ar: 'تطبيقات الـ 3-Tier وتصميم الـ UX' },
      desc: {
        en: 'Frontend/Backend/DB tiers, HTTP GET/POST, JSON APIs, Wireframes, CRAP rules & A/B testing.',
        ar: 'الربط بين الـ Frontend والـ Backend بـ APIs و JSON، وتصميم UX بمبادئ CRAP و A/B Testing.',
      },
      chip: 'GET / POST',
      meta: { en: 'Part 1 • Web & UX', ar: 'الترم الأول • ويب و UX' },
    },
    {
      num: '03',
      threshold: 0.6,
      tone: 'lavender',
      unit: { en: 'Part 2 • Ch. 5–6', ar: 'ترم 2 • الفصل 5–6' },
      title: { en: 'Data Cleaning & Regression', ar: 'تنظيف الـ Data والـ Regression' },
      desc: {
        en: 'Min-Max & Z-score scaling, Open Data APIs, p-value hypothesis testing & R² / RMSE metrics.',
        ar: 'تطبيق الـ Min-Max Scaling، سحب الـ Data من APIs، اختبارات p-value وتقييم R² و RMSE.',
      },
      chip: 'R² / RMSE',
      meta: { en: 'Part 2 • Data Science', ar: 'الترم الثاني • علم البيانات' },
    },
    {
      num: '04',
      threshold: 0.8,
      tone: 'teal',
      unit: { en: 'Part 2 • Ch. 7', ar: 'ترم 2 • الفصل 7' },
      title: { en: 'Machine Learning & LLMs', ar: 'الـ Machine Learning ونماذج LLMs' },
      desc: {
        en: 'Supervised vs Unsupervised ML, Neural Networks backpropagation, next-token prediction & RLHF.',
        ar: 'الفرق بين Supervised و Unsupervised ML، تدريب الـ Neural Networks، وضبط LLMs بـ RLHF.',
      },
      chip: 'ML / RLHF',
      meta: { en: 'Part 2 • AI Frontiers', ar: 'الترم الثاني • ذكاء اصطناعي' },
    },
  ],
};

export const LANDING_ROADMAP_STEPS = LANDING_ROADMAP_BY_YEAR.year1;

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
    title: { en: 'Python: Grade Calculator', ar: 'Python: حاسبة الدرجات (if / elif)' },
    unit: { en: '1st Bac • Unit 12', ar: '1st Bac • Logic' },
    summary: {
      en: 'Compute weighted Bac CS score & assign distinction tier.',
      ar: 'احسب التقدير حسب الدرجة بشروط if / elif في Python.',
    },
    unitTone: 'bezel',
    file: 'grade_calculator.py',
    hints: {
      en: [
        '💡 Hint 1/2: Check the highest threshold (score >= 90) first before checking lower tiers so high scores do not match earlier branches.',
        '✨ Hint 2/2: Use elif score >= 75: return "Very Good (B)" and fall back to return "Pass (C)" for all other scores.',
      ],
      ar: [
        '💡 Hint 1/2: اختبر الشرط الأعلى (score >= 90) الأول عشان الدرجات الكبيرة ما تدخلش في شرط أقل بالغلط.',
        '✨ Hint 2/2: استخدم elif score >= 75: return "Very Good (B)" وبعدها return "Pass (C)" لباقي الدرجات.',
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
    title: { en: 'Algorithms: Binary Search', ar: 'Algorithms: البحث بـ Binary Search' },
    unit: { en: '1st Bac • Algorithms', ar: '1st Bac • Algorithms' },
    summary: {
      en: 'Find target student ID in O(log n) sorted list steps.',
      ar: 'دوّر على رقم الطالب جوه List مترتبة بسرعة O(log n).',
    },
    unitTone: 'ice',
    file: 'binary_search.py',
    hints: {
      en: [
        '💡 Hint 1/2: On each step, compute mid = (low + high) // 2 and compare arr[mid] with target.',
        '✨ Hint 2/2: If arr[mid] < target, move low = mid + 1; otherwise move high = mid - 1 until low > high.',
      ],
      ar: [
        '💡 Hint 1/2: في كل خطوة احسب النص mid = (low + high) // 2 وقارن arr[mid] بالرقم اللي بتدور عليه.',
        '✨ Hint 2/2: لو arr[mid] < target حرّك low = mid + 1، غير كده حرّك high = mid - 1 لحد ما low > high.',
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
    title: { en: 'Logic: Recursion & Base Case', ar: 'Logic: تتبع الـ Recursion والـ Base Case' },
    unit: { en: '1st Bac • Functions', ar: '1st Bac • Functions' },
    summary: {
      en: 'Trace factorial call stack & verify base-case termination.',
      ar: 'تتبع الـ Call Stack بتاع دالة Factorial واتأكد من الـ Base Case.',
    },
    unitTone: 'lavender',
    file: 'recursion_trace.py',
    hints: {
      en: [
        '💡 Hint 1/2: Every recursive function needs a base case that stops the call stack from growing infinitely.',
        '✨ Hint 2/2: Return 1 when n <= 1, and multiply n * factorial(n - 1) for the recursive step.',
      ],
      ar: [
        '💡 Hint 1/2: أي Function بتعمل Recursion لازم يكون عندها Base Case يوقفها قبل ما تلف إلى ما لا نهاية.',
        '✨ Hint 2/2: رجّع 1 لما n <= 1، واضرب n * factorial(n - 1) في خطوة الـ Recursion.',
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
    tag: { en: '1st Bac • TCP vs UDP • 1/4', ar: '1st Bac • TCP vs UDP • 1/4' },
    q: {
      en: 'When do networks use TCP instead of UDP during data transmission?',
      ar: 'إمتى الشبكة بتستخدم TCP وإمتى بتستخدم UDP في نقل الـ Data؟',
    },
    a: {
      en: 'TCP guarantees reliable, ordered delivery (web/email), while UDP prioritizes real-time speed (video calls & streaming).',
      ar: 'TCP بيضمن وصول الـ Packets كاملة ومترتبة زي الويب والـ Email، إنما UDP أسرع للـ Real-time زي مكالمات الفيديو والـ Streaming.',
    },
    code: 'protocol = "TCP"  # reliable & ordered (HTTP, Email)\nstream   = "UDP"  # fast real-time (Video, Gaming)',
  },
  {
    tag: { en: '1st Bac • Python • 2/4', ar: '1st Bac • Python • 2/4' },
    q: {
      en: 'How do you add a new score to a Python list and loop over all items?',
      ar: 'إزاي نضيف درجة جديدة جوه List في Python ونلف على كل الدرجات بـ Loop؟',
    },
    a: {
      en: 'Use .append() to add an element to the end of the list, then iterate through it with a for loop.',
      ar: 'بنستخدم .append() عشان نضيف عنصر في آخر الـ List، وبعدها نلف عليهم بـ for Loop عادية.',
    },
    code: 'scores = [88, 92]\nscores.append(95)\nfor s in scores:\n    print(s)',
  },
  {
    tag: { en: '2nd Bac • Web APIs • 3/4', ar: '2nd Bac • Web APIs • 3/4' },
    q: {
      en: 'What is the difference between HTTP GET and POST requests in a 3-Tier Web App?',
      ar: 'إيه الفرق بين HTTP GET و POST لما الـ Frontend يكلم الـ Backend API؟',
    },
    a: {
      en: 'GET retrieves data from the server, while POST submits new data and returns structured JSON with a status code (like 200).',
      ar: 'GET بنجيب بيها Data من الـ Server، إنما POST بنبعت بيها Data جديدة وبيرد علينا بـ JSON و Status Code زي 200.',
    },
    code: 'GET  /api/lessons     -> 200 OK (fetch data)\nPOST /api/submissions -> 200 OK { "status": "saved" }',
  },
  {
    tag: { en: '2nd Bac • ML & AI • 4/4', ar: '2nd Bac • ML & AI • 4/4' },
    q: {
      en: 'What is the main difference between Supervised and Unsupervised Learning?',
      ar: 'إيه الفرق الأساسي بين الـ Supervised Learning والـ Unsupervised Learning؟',
    },
    a: {
      en: 'Supervised Learning trains on labeled data for Classification, while Unsupervised Learning groups unlabeled data via Clustering.',
      ar: 'الـ Supervised بيتدرب على Data ليها Labels للتصنيف والتوقع، إنما الـ Unsupervised بيعمل Clustering للـ Data من غير Labels.',
    },
    code: '# Supervised:   (features, label) -> Classification\n# Unsupervised: (features only)   -> Clustering',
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
    city: { en: 'Cairo • Bac CS', ar: 'القاهرة • CS' },
    avatar: 'salma',
    badge: { en: '99% Mock Score', ar: '99% في التجريبي' },
    quote: {
      en: 'The 15-minute micro-lessons and instant Python sandbox turned recursion from my hardest unit into my favorite topic.',
      ar: 'الدروس القصيرة وإني بطبّق الـ Code بإيدي خلّوا الـ Recursion من أصعب درس عندي لأكتر حاجة بحب أحلها.',
    },
  },
  {
    name: { en: 'Omar Khaled', ar: 'عمر خالد' },
    city: { en: 'Alexandria • Bac CS', ar: 'الإسكندرية • CS' },
    avatar: 'omar',
    badge: { en: '42-Day Streak', ar: '42 يوم Streak' },
    quote: {
      en: 'Competing on the weekly peer leaderboard kept me coding every single evening. My parents love the weekly mastery ring!',
      ar: 'التحدي على الـ Leaderboard كل أسبوع شجعني أحل Code كل يوم، وأهلي بيتابعوا الـ Progress بتاعي بسهولة.',
    },
  },
  {
    name: { en: 'Mariam Hassan', ar: 'مريم حسن' },
    city: { en: 'Minya • Bac CS', ar: 'المنيا • CS' },
    avatar: 'mariam',
    badge: { en: 'Top 3 Cohort', ar: 'ضمن أول 3' },
    quote: {
      en: 'I practice 3D bilingual flashcards on my phone on the bus. Everything matches our Egyptian Baccalaureate CS syllabus.',
      ar: 'براجع بالـ Flashcards من موبايلي في أي وقت، وكل حاجة ماشية بالظبط مع منهج البكالوريا المصرية.',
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
