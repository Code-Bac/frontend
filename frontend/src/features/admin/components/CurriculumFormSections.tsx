import { useState } from 'react';
import { Check, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Input, Select, Textarea } from '../../../components/ui';
import { cn } from '../../../lib/utils/cn';
import type {
  AdminReferenceOptions,
  GlossaryContentData,
  LessonContentData,
  ResourceContentData,
  SubjectContentData,
  SummaryContentData,
  UnitContentData,
} from '../types';
import { MarkdownEditorField } from './MarkdownEditorField';

function parseNullableIntInput(raw: string): number {
  if (raw.trim() === '') return 0;
  const parsed = Number.parseInt(raw, 10);
  return Number.isNaN(parsed) ? 0 : Math.max(0, parsed);
}

export function SubjectFormFields({
  value: d,
  onChange,
  errors,
}: {
  value: SubjectContentData;
  onChange: (next: SubjectContentData) => void;
  errors: Record<string, string>;
}) {
  const { t } = useTranslation('admin');
  const set = (patch: Partial<SubjectContentData>) => onChange({ ...d, ...patch });
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label={t('editor.fields.title')}
          required
          value={d.title}
          error={errors.title}
          onChange={(e) => set({ title: e.target.value })}
        />
        <Input
          label={t('editor.fields.titleAr')}
          dir="rtl"
          value={d.titleAr || ''}
          onChange={(e) => set({ titleAr: e.target.value })}
        />
      </div>
      <Input
        label={t('editor.fields.termLabel')}
        value={d.termLabel || ''}
        onChange={(e) => set({ termLabel: e.target.value })}
      />
      <Textarea
        label={t('editor.fields.description')}
        required
        rows={4}
        value={d.description}
        error={errors.description}
        onChange={(e) => set({ description: e.target.value })}
      />
    </div>
  );
}

export function UnitFormFields({
  value: d,
  onChange,
  refs,
  errors,
}: {
  value: UnitContentData;
  onChange: (next: UnitContentData) => void;
  refs: AdminReferenceOptions;
  errors: Record<string, string>;
}) {
  const { t } = useTranslation('admin');
  const set = (patch: Partial<UnitContentData>) => onChange({ ...d, ...patch });
  const subjectOptions = refs.subjects.map((s) => ({ value: s.id, label: s.title }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Select
          label={t('editor.fields.subjectId')}
          value={d.subjectId}
          error={errors.subjectId}
          options={subjectOptions}
          onChange={(e) => set({ subjectId: e.target.value })}
        />
        <Input
          label={t('editor.fields.unitNumber')}
          type="number"
          min={1}
          value={d.unitNumber <= 0 ? '' : d.unitNumber}
          error={errors.unitNumber}
          onChange={(e) => {
            const nextNum = parseNullableIntInput(e.target.value);
            set({ unitNumber: nextNum, orderNumber: nextNum });
          }}
        />
        <Input
          label={t('editor.fields.orderNumber')}
          type="number"
          min={1}
          value={d.orderNumber <= 0 ? '' : d.orderNumber}
          error={errors.orderNumber}
          onChange={(e) => set({ orderNumber: parseNullableIntInput(e.target.value) })}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label={t('editor.fields.title')}
          required
          value={d.title}
          error={errors.title}
          onChange={(e) => set({ title: e.target.value })}
        />
        <Input
          label={t('editor.fields.titleAr')}
          dir="rtl"
          value={d.titleAr || ''}
          onChange={(e) => set({ titleAr: e.target.value })}
        />
      </div>
      <Textarea
        label={t('editor.fields.description')}
        rows={4}
        value={d.description}
        onChange={(e) => set({ description: e.target.value })}
      />
    </div>
  );
}

export function LessonFormFields({
  value: d,
  onChange,
  refs,
  errors,
}: {
  value: LessonContentData;
  onChange: (next: LessonContentData) => void;
  refs: AdminReferenceOptions;
  errors: Record<string, string>;
}) {
  const { t, i18n } = useTranslation('admin');
  const [glossaryFilter, setGlossaryFilter] = useState('');
  const set = (patch: Partial<LessonContentData>) => onChange({ ...d, ...patch });

  const unitOptions = refs.units.map((u) => ({
    value: u.id,
    label: `Unit ${u.unitNumber}: ${u.title}`,
  }));

  const filteredGlossary = refs.glossaryTerms.filter(
    (g) =>
      !glossaryFilter.trim() ||
      g.termEn.toLowerCase().includes(glossaryFilter.toLowerCase()) ||
      g.termAr.includes(glossaryFilter),
  );

  const toggleGlossary = (termId: string) => {
    const exists = d.glossaryTermIds.includes(termId);
    set({
      glossaryTermIds: exists
        ? d.glossaryTermIds.filter((x) => x !== termId)
        : [...d.glossaryTermIds, termId],
    });
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Select
          label={t('editor.fields.unitId')}
          value={d.unitId}
          error={errors.unitId}
          options={unitOptions}
          onChange={(e) => set({ unitId: e.target.value })}
        />
        <Input
          label={t('editor.fields.orderNumber')}
          type="number"
          min={1}
          value={d.orderNumber <= 0 ? '' : d.orderNumber}
          error={errors.orderNumber}
          onChange={(e) => set({ orderNumber: parseNullableIntInput(e.target.value) })}
        />
        <Input
          label={t('editor.fields.estimatedDuration')}
          type="number"
          min={1}
          value={d.estimatedDuration <= 0 ? '' : d.estimatedDuration}
          error={errors.estimatedDuration}
          onChange={(e) => set({ estimatedDuration: parseNullableIntInput(e.target.value) })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label={t('editor.fields.title')}
          required
          value={d.title}
          error={errors.title}
          onChange={(e) => set({ title: e.target.value })}
        />
        <Input
          label={t('editor.fields.titleAr')}
          dir="rtl"
          value={d.titleAr || ''}
          onChange={(e) => set({ titleAr: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label={t('editor.fields.textbookReference')}
          value={d.textbookReference}
          onChange={(e) => set({ textbookReference: e.target.value })}
        />
        <Input
          label={t('editor.fields.youtubeUrl')}
          hint={t('editor.fields.youtubeHint')}
          dir="ltr"
          placeholder="https://www.youtube.com/watch?v=..."
          value={d.youtubeUrl || ''}
          error={errors.youtubeUrl}
          onChange={(e) => set({ youtubeUrl: e.target.value })}
        />
      </div>

      <MarkdownEditorField
        label={t('editor.fields.contentMarkdown')}
        required
        value={d.content}
        error={errors.content}
        rows={10}
        onChange={(next) => set({ content: next })}
      />

      {/* Separate Glossary Term Picker */}
      <div className="space-y-3 rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-[var(--text)]">
            {t('editor.fields.glossaryTerms')} ({d.glossaryTermIds.length})
          </span>
          <div className="w-full sm:w-56">
            <Input
              aria-label={t('editor.fields.glossarySearch')}
              placeholder={t('editor.fields.glossarySearch')}
              startIcon={<Search className="h-3.5 w-3.5" aria-hidden="true" />}
              value={glossaryFilter}
              onChange={(e) => setGlossaryFilter(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {filteredGlossary.map((term) => {
            const selected = d.glossaryTermIds.includes(term.id);
            return (
              <button
                key={term.id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleGlossary(term.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                  selected
                    ? 'border-[var(--brand-teal)] bg-[var(--surface-teal)] text-[var(--text-on-bezel)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--brand-teal)]',
                )}
              >
                {selected && <Check className="h-3 w-3" aria-hidden="true" />}
                <span>{i18n.language === 'ar' ? term.termAr : term.termEn}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ResourceFormFields({
  value: d,
  onChange,
  refs,
  errors,
}: {
  value: ResourceContentData;
  onChange: (next: ResourceContentData) => void;
  refs: AdminReferenceOptions;
  errors: Record<string, string>;
}) {
  const { t } = useTranslation('admin');
  const set = (patch: Partial<ResourceContentData>) => onChange({ ...d, ...patch });
  const lessonOptions = refs.lessons.map((l) => ({ value: l.id, label: l.title }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label={t('editor.fields.lessonId')}
          value={d.lessonId}
          error={errors.lessonId}
          options={lessonOptions}
          onChange={(e) => set({ lessonId: e.target.value })}
        />
        <Select
          label={t('editor.fields.resourceType')}
          value={d.resourceType}
          options={[
            { value: 'video', label: t('editor.fields.resourceTypes.video') },
            { value: 'diagram', label: t('editor.fields.resourceTypes.diagram') },
            { value: 'file', label: t('editor.fields.resourceTypes.file') },
          ]}
          onChange={(e) =>
            set({ resourceType: e.target.value as ResourceContentData['resourceType'] })
          }
        />
      </div>
      <Input
        label={t('editor.fields.title')}
        required
        value={d.title}
        error={errors.title}
        onChange={(e) => set({ title: e.target.value })}
      />
      <Input
        label={t('editor.fields.url')}
        required
        dir="ltr"
        value={d.url}
        error={errors.url}
        onChange={(e) => set({ url: e.target.value })}
      />
    </div>
  );
}

export function SummaryFormFields({
  value: d,
  onChange,
  refs,
  errors,
}: {
  value: SummaryContentData;
  onChange: (next: SummaryContentData) => void;
  refs: AdminReferenceOptions;
  errors: Record<string, string>;
}) {
  const { t } = useTranslation('admin');
  const lessonOptions = refs.lessons.map((l) => ({ value: l.id, label: l.title }));
  const unitOptions = refs.units.map((u) => ({
    value: u.id,
    label: `Unit ${u.unitNumber}: ${u.title}`,
  }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label={t('editor.fields.summaryScope')}
          value={d.scope}
          options={[
            { value: 'Lesson', label: t('editor.fields.scopes.Lesson') },
            { value: 'Unit', label: t('editor.fields.scopes.Unit') },
          ]}
          onChange={(e) => {
            const nextScope = e.target.value as 'Lesson' | 'Unit';
            if (nextScope === 'Lesson') {
              onChange({
                scope: 'Lesson',
                lessonId: d.lessonId || lessonOptions[0]?.value || '',
                unitId: undefined,
                content: d.content,
              });
            } else {
              onChange({
                scope: 'Unit',
                unitId: d.unitId || unitOptions[0]?.value || '',
                lessonId: undefined,
                content: d.content,
              });
            }
          }}
        />
        {d.scope === 'Lesson' ? (
          <Select
            label={t('editor.fields.lessonId')}
            value={d.lessonId || ''}
            error={errors.lessonId}
            options={lessonOptions}
            onChange={(e) => onChange({ ...d, lessonId: e.target.value, unitId: undefined })}
          />
        ) : (
          <Select
            label={t('editor.fields.unitId')}
            value={d.unitId || ''}
            error={errors.unitId}
            options={unitOptions}
            onChange={(e) => onChange({ ...d, unitId: e.target.value, lessonId: undefined })}
          />
        )}
      </div>
      <MarkdownEditorField
        label={t('editor.fields.summaryContent')}
        required
        value={d.content}
        error={errors.content}
        rows={8}
        onChange={(next) => onChange({ ...d, content: next })}
      />
    </div>
  );
}

export function GlossaryFormFields({
  value: d,
  onChange,
  errors,
}: {
  value: GlossaryContentData;
  onChange: (next: GlossaryContentData) => void;
  errors: Record<string, string>;
}) {
  const { t } = useTranslation('admin');
  const set = (patch: Partial<GlossaryContentData>) => onChange({ ...d, ...patch });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label={t('editor.fields.termEn')}
          required
          dir="ltr"
          value={d.termEn}
          error={errors.termEn}
          onChange={(e) => set({ termEn: e.target.value })}
        />
        <Input
          label={t('editor.fields.termAr')}
          required
          dir="rtl"
          value={d.termAr}
          error={errors.termAr}
          onChange={(e) => set({ termAr: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Textarea
          label={t('editor.fields.definitionEn')}
          required
          dir="ltr"
          rows={4}
          value={d.definitionEn}
          error={errors.definitionEn}
          onChange={(e) => set({ definitionEn: e.target.value })}
        />
        <Textarea
          label={t('editor.fields.definitionAr')}
          required
          dir="rtl"
          rows={4}
          value={d.definitionAr}
          error={errors.definitionAr}
          onChange={(e) => set({ definitionAr: e.target.value })}
        />
      </div>
    </div>
  );
}

