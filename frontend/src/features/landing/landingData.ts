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
  walkthroughSnippet: string;
}

export interface LavenderFeatureCard {
  id: 'lavender';
  isLavender: true;
  title: LocalizedText;
  time: string;
  badge: LocalizedText;
  desc: LocalizedText;
  walkthroughSnippet: string;
}

export type WorkspaceCard = PeerCardItem | LavenderFeatureCard;

export const WORKSPACE_CARDS: WorkspaceCard[] = [
  {
    id: 'c1',
    unit: '12',
    unitLabel: { en: 'Unit', ar: 'الوحدة' },
    name: { en: 'Omar Khaled', ar: 'عمر خالد' },
    role: { en: '1st Bac • Python', ar: 'سنة أولى • Python' },
    avatar: 'omar',
    lesson: { en: 'Python Basics & if', ar: 'أساسيات Python و if' },
    duration: { en: '30 min', ar: '30 د' },
    pillTone: 'ice',
    progressWidth: 'w-2/3',
    desc: {
      en: 'Learn variables, print(), and if/else conditions in Python with simple beginner examples.',
      ar: 'اتعلّم المتغيرات والطباعة وشروط if و else في Python بأمثلة بسيطة من البداية.',
    },
    walkthroughSnippet: `score = 88\n\nif score >= 50:\n    print("Passed! 🎉")\nelse:\n    print("Try again!")`,
  },
  {
    id: 'c2',
    unit: '01',
    unitLabel: { en: 'Unit', ar: 'الوحدة' },
    name: { en: 'Salma Tarek', ar: 'سلمى طارق' },
    role: { en: '2nd Bac • AI Basics', ar: 'سنة تانية • الذكاء الاصطناعي' },
    avatar: 'salma',
    lesson: { en: 'How AI Works', ar: 'إزاي الـ AI بيشتغل؟' },
    duration: { en: '20 min', ar: '20 د' },
    pillTone: 'butter',
    progressWidth: 'w-1/2',
    desc: {
      en: 'Understand simply how AI learns from data and how to use it smartly in daily life.',
      ar: 'افهم ببساطة إزاي الذكاء الاصطناعي بيتعلم من البيانات وإزاي نستخدمه صح في المذاكرة والحياة.',
    },
    walkthroughSnippet: `1. Input Data  ->  10,000 labeled photos (Cat / Dog)\n2. AI Model    ->  Learns patterns (ears, eyes, fur)\n3. New Photo   ->  Predicts: "Cat" (96% sure)\n4. Human Check ->  Always verify AI answers!`,
  },
  {
    id: 'c3',
    unit: '13',
    unitLabel: { en: 'Unit', ar: 'الوحدة' },
    name: { en: 'Youssef Adel', ar: 'يوسف عادل' },
    role: { en: '1st Bac • Web Design', ar: 'سنة أولى • تصميم الويب' },
    avatar: 'youssef',
    lesson: { en: 'HTML & CSS Basics', ar: 'صفحة ويب بـ HTML و CSS' },
    duration: { en: '35 min', ar: '35 د' },
    pillTone: 'ice',
    progressWidth: 'w-4/5',
    desc: {
      en: 'Build your first web page with HTML and CSS, and add simple interactivity with JavaScript.',
      ar: 'اعمل أول صفحة ويب بنفسك باستخدام HTML و CSS وضيف عليها تفاعل بسيط بـ JavaScript.',
    },
    walkthroughSnippet: `<h1 style="color: #0d9488;">Hello CodeBac!</h1>\n<button onclick="alert('Welcome! 👋')">\n  Click Me\n</button>`,
  },
  {
    id: 'c4',
    unit: '03',
    unitLabel: { en: 'Unit', ar: 'الوحدة' },
    name: { en: 'Mariam Hassan', ar: 'مريم حسن' },
    role: { en: '1st Bac • Online Safety', ar: 'سنة أولى • أمن المعلومات' },
    avatar: 'mariam',
    lesson: { en: 'Protecting Your Account', ar: 'حماية حسابك وبياناتك' },
    duration: { en: '25 min', ar: '25 د' },
    pillTone: 'butter',
    progressWidth: 'w-3/4',
    desc: {
      en: 'Learn how to protect your accounts from viruses and hacking with encryption and 2FA.',
      ar: 'اعرف إزاي تحمي حساباتك من الاختراق والفيروسات باستخدام التشفير وخطوة التحقق الثنائية.',
    },
    walkthroughSnippet: `Password :  S3cur3#Bac2026  ✓ Strong\n2FA Code :  482-910 (SMS)   ✓ Verified\nWebsite  :  https://codebac.eg (Locked 🔒)\nStatus   :  Account Protected!`,
  },
  {
    id: 'lavender',
    isLavender: true,
    title: { en: 'Loops in Python', ar: 'التكرار (Loops) في Python' },
    time: '08:30',
    badge: { en: 'Micro-Lesson • 08:30', ar: 'درس سريع • 08:30' },
    desc: {
      en: 'A beginner-friendly walkthrough of repeating code with for and while loops in Python.',
      ar: 'شرح بسيط لإزاي تكرر أوامر الكود بـ for و while في Python خطوة بخطوة للمبتدئين.',
    },
    walkthroughSnippet: `for step in range(1, 5):\n    print("Step", step)\n\n# Output: Step 1, Step 2, Step 3, Step 4`,
  },
  {
    id: 'c6',
    unit: '09',
    unitLabel: { en: 'Unit', ar: 'الوحدة' },
    name: { en: 'Karim Nabil', ar: 'كريم نبيل' },
    role: { en: '1st Bac • Databases', ar: 'سنة أولى • قواعد البيانات' },
    avatar: 'karim',
    lesson: { en: 'Tables & SQL', ar: 'الجداول و SQL' },
    duration: { en: '30 min', ar: '30 د' },
    pillTone: 'ice',
    progressWidth: 'w-3/5',
    desc: {
      en: 'Learn how to organize data into tables and search it easily using simple SQL commands.',
      ar: 'اتعلّم إزاي ننظم البيانات في جداول وندوّر فيها بسهولة بأوامر SQL البسيطة.',
    },
    walkthroughSnippet: `SELECT name, score\nFROM students\nWHERE score >= 90\nORDER BY score DESC;`,
  },
];

export interface LandingLeaderboardEntry {
  rank: number;
  name: LocalizedText;
  avatar: string;
  points: number;
  highlight?: boolean;
}

export const LANDING_LEADERBOARD: Record<'week' | 'all', LandingLeaderboardEntry[]> = {
  week: [
    { rank: 1, name: { en: 'Kamal Tarek', ar: 'كمال طارق' }, avatar: 'kamal', points: 1490 },
    { rank: 2, name: { en: 'Omar Khaled', ar: 'عمر خالد' }, avatar: 'omar', points: 1380 },
    { rank: 3, name: { en: 'Salma Tarek', ar: 'سلمى طارق' }, avatar: 'salma', points: 1240 },
    {
      rank: 4,
      name: { en: 'Youssef Adel', ar: 'يوسف عادل' },
      avatar: 'youssef',
      points: 1120,
      highlight: true,
    },
    { rank: 5, name: { en: 'Mariam Hassan', ar: 'مريم حسن' }, avatar: 'mariam', points: 960 },
    { rank: 6, name: { en: 'Karim Nabil', ar: 'كريم نبيل' }, avatar: 'karim', points: 840 },
    { rank: 7, name: { en: 'Nourhan Ali', ar: 'نورهان علي' }, avatar: 'nourhan', points: 790 },
    { rank: 8, name: { en: 'Ziad Ashraf', ar: 'زياد أشرف' }, avatar: 'omar', points: 720 },
  ],
  all: [
    { rank: 1, name: { en: 'Nourhan Ali', ar: 'نورهان علي' }, avatar: 'nourhan', points: 3420 },
    { rank: 2, name: { en: 'Kamal Tarek', ar: 'كمال طارق' }, avatar: 'kamal', points: 3290 },
    { rank: 3, name: { en: 'Mariam Hassan', ar: 'مريم حسن' }, avatar: 'mariam', points: 3110 },
    { rank: 4, name: { en: 'Omar Khaled', ar: 'عمر خالد' }, avatar: 'omar', points: 2890 },
    { rank: 5, name: { en: 'Salma Tarek', ar: 'سلمى طارق' }, avatar: 'salma', points: 2640 },
    {
      rank: 6,
      name: { en: 'Youssef Adel', ar: 'يوسف عادل' },
      avatar: 'youssef',
      points: 2480,
      highlight: true,
    },
    { rank: 7, name: { en: 'Karim Nabil', ar: 'كريم نبيل' }, avatar: 'karim', points: 2310 },
    { rank: 8, name: { en: 'Ziad Ashraf', ar: 'زياد أشرف' }, avatar: 'omar', points: 2150 },
  ],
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
  walkthroughSnippet: string;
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
      walkthroughSnippet: `Plain Text  :  "MySecretNote"\nHTTPS / TLS :  "9f8e7a2c... (Encrypted 🔒)"\n2FA Login   :  Password + One-Time Code ✓`,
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
      walkthroughSnippet: `Decimal 13  ->  Binary: 1101\nAND Gate    ->  1 AND 1 = 1\nDNS Lookup  ->  codebac.eg -> 192.168.1.10`,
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
      walkthroughSnippet: `grades = [90, 85, 95]\nfor g in grades:\n    print("Score:", g)`,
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
      walkthroughSnippet: `<button id="quizBtn">Check Answer</button>\n<script>\n  quizBtn.onclick = () => alert("Correct! ✅");\n</script>`,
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
      walkthroughSnippet: `Request -> Firewall -> DMZ -> Verify (Zero Trust)\nAI Check: Fair Data ✓ | Private ✓ | Explainable ✓`,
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
      walkthroughSnippet: `GET /api/lessons/1 HTTP/1.1\nResponse 200 OK:\n{ "title": "Web Apps", "status": "done" }`,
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
      walkthroughSnippet: `# Predict exam score with y = ax + b\nhours = 5\npredicted_score = 8 * hours + 55  # 95%`,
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
      walkthroughSnippet: `Prompt : "Write a Python loop:"\nLLM    : Predicts next tokens step by step\nRule   : Always check & test AI answers!`,
    },
  ],
};

export const LANDING_ROADMAP_STEPS = LANDING_ROADMAP_BY_YEAR.year1;

export type SandboxPresetKey = 'grade' | 'web' | 'webList' | 'js';

export const SANDBOX_PRESETS: Record<
  SandboxPresetKey,
  {
    title: LocalizedText;
    unit: LocalizedText;
    summary: LocalizedText;
    unitTone: 'ice' | 'lavender' | 'bezel' | 'butter';
    file: string;
    isHtml?: boolean;
    hints: { en: [string, string]; ar: [string, string] };
    code: string;
    lines: string[];
  }
> = {
  grade: {
    title: { en: 'Python: Grade Calculator', ar: 'Python: حاسبة الدرجات (if / elif)' },
    unit: { en: '1st Bac • Python', ar: '1st Bac • Python' },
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
  web: {
    title: { en: 'HTML & CSS: Student Card', ar: 'HTML & CSS: تصميم كارت طالب' },
    unit: { en: '1st Bac • HTML & CSS', ar: '1st Bac • HTML & CSS' },
    summary: {
      en: 'Build a simple card with a heading and button styled with HTML & CSS.',
      ar: 'اعمل كارت بسيط فيه عنوان وزرار ونسّق ألوانه بـ HTML و CSS.',
    },
    unitTone: 'ice',
    file: 'student_card.html',
    isHtml: true,
    hints: {
      en: [
        '💡 Hint 1/2: Try editing the heading text inside <h2> or changing the button background color from #0d9488 to #2563eb.',
        '✨ Hint 2/2: Adjust border-radius or padding inside .card and click Run Code to see your live preview update.',
      ],
      ar: [
        '💡 Hint 1/2: جرّب تغيّر العنوان جوه <h2> أو تغيّر لون الزرار من #0d9488 لـ #2563eb وشوف التغيير.',
        '✨ Hint 2/2: عدّل border-radius أو padding جوه .card ودوس "شغّل الكود" عشان تشوف المعاينة.',
      ],
    },
    code: `<div class="card">\n  <span class="tag">1st Bac</span>\n  <h2>Welcome to CodeBac</h2>\n  <p>My first styled web card using HTML &amp; CSS.</p>\n  <button class="btn">Start Learning</button>\n</div>\n\n<style>\n  .card { padding: 16px; border-radius: 14px; background: #f0fdfa; border: 1px solid #99f6e4; }\n  .tag  { font-size: 11px; font-weight: 700; color: #0f766e; background: #ccfbf1; padding: 3px 10px; border-radius: 99px; }\n  h2    { margin: 8px 0 4px; font-size: 17px; color: #134e4a; }\n  p     { margin: 0 0 12px; font-size: 13px; color: #475569; }\n  .btn  { background: #0d9488; color: #fff; border: none; padding: 8px 16px; border-radius: 99px; font-weight: 700; }\n</style>`,
    lines: ['> Rendering student_card.html...', '✓ Preview updated (+50 XP)'],
  },
  webList: {
    title: { en: 'HTML & CSS: Lessons List', ar: 'HTML & CSS: قائمة دروس ملونة' },
    unit: { en: '1st Bac • HTML & CSS', ar: '1st Bac • HTML & CSS' },
    summary: {
      en: 'Organize curriculum units in a clean styled list using HTML & CSS.',
      ar: 'رتّب دروس المنهج في قائمة منظمة وألوان واضحة باستخدام HTML و CSS.',
    },
    unitTone: 'butter',
    file: 'lessons_list.html',
    isHtml: true,
    hints: {
      en: [
        '💡 Hint 1/2: Add a new <li> item inside <ul class="list"> to add another Baccalaureate unit to the list.',
        '✨ Hint 2/2: Change display: flex spacing or badge background color (#ccfbf1) in <style> to customize the look.',
      ],
      ar: [
        '💡 Hint 1/2: ضيف سطر <li> جديد جوه <ul class="list"> عشان تزوّد وحدة جديدة في القائمة.',
        '✨ Hint 2/2: جرّب تغيّر لون البادج (#ccfbf1) أو المسافات في <style> وشوف الشكل الجديد في المعاينة.',
      ],
    },
    code: `<ul class="list">\n  <li><span>🐍 Python Basics</span><b>Unit 12</b></li>\n  <li><span>🌐 HTML &amp; CSS</span><b>Unit 13</b></li>\n  <li><span>🔒 Online Safety</span><b>Unit 03</b></li>\n</ul>\n\n<style>\n  .list { list-style: none; padding: 0; margin: 0; display: grid; gap: 8px; }\n  .list li { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; border-radius: 10px; background: #f8fafc; border: 1px solid #e2e8f0; font-size: 13px; font-weight: 600; }\n  .list b { font-size: 11px; color: #0f766e; background: #ccfbf1; padding: 2px 8px; border-radius: 99px; }\n</style>`,
    lines: ['> Rendering lessons_list.html...', '✓ Preview updated (+50 XP)'],
  },
  js: {
    title: { en: 'JavaScript: Interactive Quiz Button', ar: 'JavaScript: زرار تفاعلي للاختبار' },
    unit: { en: '1st Bac • JavaScript', ar: '1st Bac • JavaScript' },
    summary: {
      en: 'Make a button respond to clicks and update the score using JavaScript.',
      ar: 'خلّي الزرار يرد على الطالب ويحسب درجته باستخدام JavaScript.',
    },
    unitTone: 'lavender',
    file: 'quiz_button.js',
    hints: {
      en: [
        '💡 Hint 1/2: Start with let score = 0 so you can increase it every time the student picks the right answer.',
        '✨ Hint 2/2: Compare answer === "Python" inside an if statement, then add 10 to score and return the message.',
      ],
      ar: [
        '💡 Hint 1/2: ابدأ بمتغير let score = 0 عشان تزوّده كل مرة الطالب يختار الإجابة الصح.',
        '✨ Hint 2/2: قارن answer === "Python" جوه if، ولو صح زوّد 10 على score ورجّع رسالة التشجيع.',
      ],
    },
    code: `let score = 0;\n\nfunction checkAnswer(answer) {\n  if (answer === "Python") {\n    score += 10;\n    return "Correct! Score: " + score;\n  }\n  return "Try again!";\n}\n\nconsole.log(checkAnswer("Python"));`,
    lines: [
      '> Running quiz_button.js...',
      'Correct! Score: 10',
      '✓ Test 1 ("Python") -> "Correct! Score: 10"',
      '✓ Test 2 ("HTML")   -> "Try again!"',
      '✓ Score variable updated cleanly',
      '0.01s • All 3 test cases passed (+50 XP)',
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
    badge: { en: 'Top 3 Cohort', ar: 'توب 3' },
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
