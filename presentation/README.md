# `<CodeBac/>` — UI/UX Presentation Export Package

حزمة العرض الكاملة لتجربة المستخدم ونظام التصميم لمنصة **CodeBac**، مولّدة مباشرة من التطبيق الحيّ بدون أي تعديل على كود `frontend/`.

## محتويات الحزمة

1. **نسخة مناقشة مشروع التخرج (`defense/`)**
   - `defense/index.html` — عرض تفاعلي 16:9 من 25 شريحة، عربي أولًا (`RTL`)، يدعم الكيبورد (`←` / `→`)، الفهرس (`G`)، ملاحظات المتحدث (`N`)، الوضع الداكن، ملء الشاشة (`F`)، ومؤشرات مقارنة حيّة.
   - `defense/CodeBac-Defense-Deck-AR.pdf` — نسخة PDF جاهزة للعرض أو الطباعة (25 صفحة بنسبة 16:9).

2. **نسخة البورتفوليو / Behance (`portfolio/`)**
   - `portfolio/index.html` — دراسة حالة تحريرية طولية مع إطارات أجهزة، لوحة ألوان تفاعلية (اضغط للنسخ)، 4 مقارنات بالسحب (`Light ↔ Dark` و`AR ↔ EN`)، ومعرض قابل للتصفية لكل الشاشات.
   - `portfolio/CodeBac-Case-Study-AR.pdf` — نسخة PDF تحريرية متعددة الصفحات (تتحول فيها المقارنات تلقائيًا لصور جنب بعض للطباعة).

3. **الأصول واللقطات (`assets/`)**
   - `assets/screenshots/` — معرض PNG عالي الدقة مقسّم في 8 مجلدات (`01-landing` حتى `08-mobile`) مع ملف `manifest.json`.
   - `assets/fonts/` — خط `Thmanyah Sans` محلي (`woff2`) لضمان عرض عربي سليم حتى بدون إنترنت.

## فتح العروض

تقدر تفتح `defense/index.html` أو `portfolio/index.html` مباشرة في المتصفح (Double-Click / `file://`) بدون أي سيرفر.

## إعادة توليد اللقطات أو الـ PDF بعد أي تحديث في الواجهة

```bash
cd presentation/scripts
npm install
npm run capture      # يعيد التقاط كل الشاشات في assets/screenshots/
npm run export-pdf   # يتحقق من الروابط ويحدّث manifest-data.js وملفي PDF
```

لتجديد شاشة معينة فقط بسرعة:

```bash
node capture.mjs --only=dashboard
```

