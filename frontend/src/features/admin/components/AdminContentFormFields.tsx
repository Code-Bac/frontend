import type {
  AdminContentDataMap,
  AdminContentType,
  AdminReferenceOptions,
  ExerciseContentData,
  GlossaryContentData,
  LessonContentData,
  MockExamContentData,
  QuestionContentData,
  QuizContentData,
  ResourceContentData,
  SubjectContentData,
  SummaryContentData,
  UnitContentData,
} from '../types';
import {
  AssessmentFormFields,
  ExerciseFormFields,
  QuestionFormFields,
} from './AssessmentFormSections';
import {
  GlossaryFormFields,
  LessonFormFields,
  ResourceFormFields,
  SubjectFormFields,
  SummaryFormFields,
  UnitFormFields,
} from './CurriculumFormSections';

export interface AdminContentFormFieldsProps {
  type: AdminContentType;
  value: AdminContentDataMap[AdminContentType];
  onChange: (next: AdminContentDataMap[AdminContentType]) => void;
  refs: AdminReferenceOptions;
  errors: Record<string, string>;
}

export function AdminContentFormFields({
  type,
  value,
  onChange,
  refs,
  errors,
}: AdminContentFormFieldsProps) {
  switch (type) {
    case 'subjects':
      return (
        <SubjectFormFields
          value={value as SubjectContentData}
          onChange={onChange}
          errors={errors}
        />
      );
    case 'units':
      return (
        <UnitFormFields
          value={value as UnitContentData}
          onChange={onChange}
          refs={refs}
          errors={errors}
        />
      );
    case 'lessons':
      return (
        <LessonFormFields
          value={value as LessonContentData}
          onChange={onChange}
          refs={refs}
          errors={errors}
        />
      );
    case 'questions':
      return (
        <QuestionFormFields
          value={value as QuestionContentData}
          onChange={onChange}
          refs={refs}
          errors={errors}
        />
      );
    case 'resources':
      return (
        <ResourceFormFields
          value={value as ResourceContentData}
          onChange={onChange}
          refs={refs}
          errors={errors}
        />
      );
    case 'summaries':
      return (
        <SummaryFormFields
          value={value as SummaryContentData}
          onChange={onChange}
          refs={refs}
          errors={errors}
        />
      );
    case 'exercises':
      return (
        <ExerciseFormFields
          value={value as ExerciseContentData}
          onChange={onChange}
          refs={refs}
          errors={errors}
        />
      );
    case 'quizzes':
    case 'mock-exams':
      return (
        <AssessmentFormFields
          kind={type}
          value={value as QuizContentData | MockExamContentData}
          onChange={onChange}
          refs={refs}
          errors={errors}
        />
      );
    case 'glossary':
      return (
        <GlossaryFormFields
          value={value as GlossaryContentData}
          onChange={onChange}
          errors={errors}
        />
      );
  }
}
