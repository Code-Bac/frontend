import { useState } from 'react';
import { Bell, Search, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LanguageToggle } from '../../components/layout/LanguageToggle';
import { ThemeSelector, ThemeToggle } from '../../components/layout/ThemeToggle';
import {
  BrandLogo,
  Button,
  Card,
  Checkbox,
  Chip,
  ClayAvatar,
  ConfirmModal,
  Drawer,
  EmptyState,
  ErrorState,
  GlossaryTermPopover,
  Input,
  Modal,
  Pagination,
  ProgressBar,
  Select,
  Skeleton,
  Switch,
  Table,
  Tabs,
  Textarea,
  Tooltip,
  type TableColumn,
} from '../../components/ui';
import { CodeEditor } from '../../components/ui/CodeEditor';
import { MarkdownContent } from '../../components/ui/MarkdownContent';
import { useToast } from '../../app/providers/ToastProvider';

interface SampleRow {
  id: string;
  name: string;
  unit: string;
  score: string;
  status: 'Solved' | 'Pending';
}

const SAMPLE_ROWS: SampleRow[] = [
  {
    id: '1',
    name: 'Salma Tarek',
    unit: 'Unit 21 • Binary Search',
    score: '95 pts',
    status: 'Solved',
  },
  { id: '2', name: 'Omar Khaled', unit: 'Unit 19 • Functions', score: '88 pts', status: 'Solved' },
  { id: '3', name: 'Mariam Hassan', unit: 'Unit 24 • Loops', score: '74 pts', status: 'Pending' },
];

export function ComponentsShowcasePage() {
  const { t } = useTranslation('common');
  const { pushToast, pushRateLimitToast } = useToast();

  const [tabVal, setTabVal] = useState<'all' | 'python' | 'sql'>('all');
  const [segVal, setSegVal] = useState<'week' | 'all'>('week');
  const [switchOn, setSwitchOn] = useState(true);
  const [checked, setChecked] = useState(true);
  const [page, setPage] = useState(2);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [code, setCode] = useState(
    `def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)`,
  );

  const columns: TableColumn<SampleRow>[] = [
    { key: 'name', header: 'Student', render: (r) => r.name, isPrimaryMobile: true },
    { key: 'unit', header: 'Unit', render: (r) => r.unit },
    {
      key: 'score',
      header: 'Score',
      render: (r) => <span className="font-mono font-bold">{r.score}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <Chip variant={r.status === 'Solved' ? 'success' : 'butter'}>{r.status}</Chip>,
    },
  ];

  return (
    <div className="min-h-dvh bg-[var(--bg)] px-4 py-6 text-[var(--text)] sm:px-6">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] border border-[var(--bezel-border)] bg-[var(--bezel)] px-6 py-4 text-[var(--text-on-bezel)] shadow-bezel">
          <div className="flex items-center gap-3">
            <Link to="/" className="hover:text-[var(--ice-halo)]">
              <BrandLogo />
            </Link>
            <h1 className="sr-only">Component Showcase</h1>
            <Chip variant="ice" mono>
              /dev/components
            </Chip>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <ThemeSelector />
            <ThemeToggle variant="bezel" />
            <LanguageToggle variant="bezel" />
            <Link
              to="/login"
              className="rounded-full bg-[var(--child-of-light)] px-4 py-1.5 text-xs font-bold text-[var(--vantablack)]"
            >
              /login
            </Link>
          </div>
        </header>

        {/* 1. Buttons */}
        <Card className="space-y-4">
          <h2 className="text-xl font-extrabold">Buttons (All Variants &amp; States)</h2>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" shimmer>
              Primary Shimmer
            </Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="bezel">Bezel Pill</Button>
            <Button variant="pastel">Pastel</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="primary" loading>
              Loading
            </Button>
            <Button variant="primary" disabled>
              Disabled
            </Button>
          </div>
        </Card>

        {/* 2. Form Inputs */}
        <Card className="space-y-5">
          <h2 className="text-xl font-extrabold">
            Form Controls (Default, Disabled, Error, Password)
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Input
              label="Search Pill Input"
              variant="pill"
              startIcon={<Search className="h-4 w-4" />}
              placeholder="Search lessons..."
            />
            <Input
              label="Password Field"
              showPasswordToggle
              defaultValue="BacStudent@2026"
              hint="Minimum 8 chars with upper, lower, number, special."
            />
            <Input
              label="Input with Error"
              defaultValue="bad-email"
              error="Enter a valid email address."
            />
            <Input label="Disabled Input" disabled defaultValue="Read-only email@codebac.eg" />
            <Select
              label="Unit Filter Select"
              defaultValue="u19"
              options={[
                { value: 'u19', label: 'Unit 19 — Functions & Scope' },
                { value: 'u21', label: 'Unit 21 — Binary Search' },
              ]}
            />
            <Select
              label="Select with Error"
              defaultValue=""
              placeholder="Choose difficulty..."
              error="Please select a difficulty."
              options={[
                { value: 'easy', label: 'Easy' },
                { value: 'hard', label: 'Hard' },
              ]}
            />
            <Textarea
              label="Lesson Markdown Summary"
              showCount
              maxLength={140}
              defaultValue="Loops let you repeat a block of Python statements cleanly."
            />
            <Textarea
              label="Textarea Error & Disabled"
              error="Content cannot be empty."
              disabled
              defaultValue=""
            />
          </div>

          <div className="flex flex-wrap items-center gap-8 pt-2">
            <Checkbox
              label="Include hidden test cases"
              description="Only pass/fail counts are shown to students."
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
            />
            <Checkbox label="Disabled checkbox" disabled checked={false} onChange={() => {}} />
            <Switch
              label="Leaderboard Opt-In"
              description="Show rank & points publicly"
              checked={switchOn}
              onCheckedChange={setSwitchOn}
            />
            <Switch label="Loading switch" loading checked onCheckedChange={() => {}} />
          </div>
        </Card>

        {/* 3. Cards, Chips, Tabs, Progress */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="text-xl font-extrabold">Chips &amp; Clay Avatars</h2>
            <div className="flex flex-wrap gap-2">
              <Chip variant="neutral">Neutral</Chip>
              <Chip variant="ice">Ice Halo</Chip>
              <Chip variant="butter">Butter Pill</Chip>
              <Chip variant="lavender">Lavender</Chip>
              <Chip variant="success">Solved</Chip>
              <Chip variant="warning">Pending</Chip>
              <Chip variant="danger">Suspended</Chip>
              <Chip variant="bezel" tilted>
                14-Day Streak 🔥
              </Chip>
              <Chip variant="ice" onRemove={() => pushToast({ title: 'Removed chip' })}>
                Removable
              </Chip>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {(['omar', 'salma', 'youssef', 'mariam', 'karim', 'kamal', 'nourhan'] as const).map(
                (avatar) => (
                  <div
                    key={avatar}
                    className="h-12 w-12 overflow-hidden rounded-full bg-[var(--surface-subtle)] border border-[var(--border)]"
                  >
                    <ClayAvatar avatarKey={avatar} className="h-12 w-12" />
                  </div>
                ),
              )}
            </div>
          </Card>

          <Card className="space-y-4">
            <h2 className="text-xl font-extrabold">Tabs &amp; Progress Indicators</h2>
            <Tabs
              ariaLabel="Track tabs"
              variant="pills"
              value={tabVal}
              onChange={setTabVal}
              items={[
                { value: 'all', label: 'All Tracks' },
                { value: 'python', label: 'Python Core', badge: 6 },
                { value: 'sql', label: 'Web & SQL' },
              ]}
            />
            <Tabs
              ariaLabel="Leaderboard window"
              variant="segmented"
              value={segVal}
              onChange={setSegVal}
              items={[
                { value: 'week', label: 'This Week' },
                { value: 'all', label: 'All Time' },
              ]}
            />
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <ProgressBar variant="ring" value={84} label="Syllabus mastery" />
              <div className="flex-1 space-y-3 min-w-44">
                <ProgressBar
                  variant="linear"
                  value={72}
                  tone="ice"
                  label="Linear progress"
                  showValue
                />
                <ProgressBar
                  variant="segmented"
                  value={60}
                  segments={5}
                  tone="butter"
                  label="Unit segments"
                />
              </div>
            </div>
          </Card>
        </div>

        {/* 4. Card Variants */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card variant="default" interactive>
            <p className="font-extrabold">Default Bento Card</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">Hover to lift cleanly.</p>
          </Card>
          <Card variant="tilted">
            <p className="font-extrabold">Tilted Peer Card</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">Signature -3deg highlight.</p>
          </Card>
          <Card variant="lavender">
            <p className="font-extrabold">Lavender Featured</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Micro-lesson video highlight.
            </p>
          </Card>
          <Card variant="teal">
            <p className="font-extrabold">Cascades Teal</p>
            <p className="mt-1 text-xs text-[var(--text-muted-on-bezel)]">
              Active preset &amp; card back.
            </p>
          </Card>
        </div>

        {/* 5. Table & Pagination */}
        <Card className="space-y-4">
          <h2 className="text-xl font-extrabold">Responsive Table &amp; Pagination</h2>
          <Table
            caption="Sample student activity"
            columns={columns}
            data={SAMPLE_ROWS}
            keyExtractor={(r) => r.id}
          />
          <Pagination page={page} pageSize={10} totalCount={42} onPageChange={setPage} />
        </Card>

        {/* 6. Overlays, Tooltips, Skeleton, Empty, Error */}
        <Card className="space-y-5">
          <h2 className="text-xl font-extrabold">Modals, Drawers, Toasts, Tooltips &amp; States</h2>
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => setModalOpen(true)}>Open Modal</Button>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
              Open Confirm Modal
            </Button>
            <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
              Open Drawer
            </Button>
            <Button
              variant="pastel"
              leftIcon={<Bell className="h-4 w-4" />}
              onClick={() =>
                pushToast({
                  tone: 'success',
                  title: 'Correct, +20 points',
                  description: 'First solved submission recorded.',
                })
              }
            >
              Trigger Toast
            </Button>
            <Button variant="outline" onClick={() => pushRateLimitToast(12)}>
              Trigger Rate Limit Toast
            </Button>
            <Tooltip content="Keyboard shortcut: Ctrl+K">
              <Button variant="ghost" leftIcon={<Sparkles className="h-4 w-4" />}>
                Hover or Focus Me
              </Button>
            </Tooltip>
          </div>

          <div className="text-sm text-[var(--text-secondary)]">
            Glossary term inline:{' '}
            <GlossaryTermPopover
              term="Recursion"
              termEn="Recursion"
              termAr="الاستدعاء الذاتي"
              definitionEn="A function that calls itself until a base case terminates the calls."
              definitionAr="دالة تستدعي نفسها حتى تصل إلى شرط التوقف."
            />{' '}
            (click dotted term).
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card className="space-y-2.5">
              <div className="flex items-center gap-3">
                <Skeleton variant="circle" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="w-2/3" />
                  <Skeleton className="w-1/2" />
                </div>
              </div>
              <Skeleton variant="card" className="h-20" />
            </Card>

            <EmptyState
              title={t('noResults')}
              description={t('noResultsHint')}
              action={<Button size="sm">{t('actions.getStarted')}</Button>}
            />

            <ErrorState
              message={t('somethingWentWrong')}
              onRetry={() => pushToast({ title: 'Retrying...' })}
            />
          </div>
        </Card>

        {/* 7. CodeMirror 6 + Markdown */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="space-y-3">
            <h2 className="text-xl font-extrabold">CodeMirror 6 (Python)</h2>
            <CodeEditor value={code} onChange={setCode} language="python" />
          </Card>

          <Card className="space-y-3">
            <h2 className="text-xl font-extrabold">Markdown Renderer (No Raw HTML, LTR Code)</h2>
            <MarkdownContent
              content={`### Tracing Loops\nUse **for** loops with \`range(1, n + 1)\`.\n\n\`\`\`python\nfor i in range(1, 4):\n    print(i * i)\n\`\`\``}
            />
          </Card>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Bento Modal Preview"
        badge={<Chip variant="lavender">Preview</Chip>}
        footer={
          <Button size="sm" onClick={() => setModalOpen(false)}>
            {t('close')}
          </Button>
        }
      >
        <p>Built on the native top-layer &lt;dialog&gt; element with full keyboard support.</p>
      </Modal>

      <ConfirmModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          pushToast({ tone: 'danger', title: 'Confirmed action' });
        }}
        title={t('confirmDelete')}
        description="Safe Cancel button receives initial focus automatically."
      />

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Slide-over Drawer"
        subtitle="Used for Lesson Summary, AI Tutor & Create Reviewer"
      >
        <p className="text-sm text-[var(--text-secondary)]">
          Responsive drawer adapted to RTL logical alignment and mobile sheets.
        </p>
      </Drawer>
    </div>
  );
}
