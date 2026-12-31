import { getSafeExternalUrl } from '../../../lib/security/urls';
import { getSafeYoutubeEmbedUrl } from '../../../lib/utils/format';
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

export function isValidHttpUrl(rawUrl: string): boolean {
  const safe = getSafeExternalUrl(rawUrl);
  return Boolean(safe && (safe.startsWith('https://') || safe.startsWith('http://')));
}

export function createDefaultContentData<T extends AdminContentType>(
  type: T,
  refs?: AdminReferenceOptions,
): AdminContentDataMap[T] {
  const firstSubId = refs?.subjects[0]?.id ?? '';
  const firstUnitId = refs?.units[0]?.id ?? '';
  const firstLessonId = refs?.lessons[0]?.id ?? '';

  const defaults: AdminContentDataMap = {
    subjects: { title: '', titleAr: '', description: '', termLabel: 'Full Year' },
    units: {
      subjectId: firstSubId,
      unitNumber: (refs?.units.length ?? 0) + 1,
      orderNumber: (refs?.units.length ?? 0) + 1,
      title: '',
      titleAr: '',
      description: '',
    },
    lessons: {
      unitId: firstUnitId,
      title: '',
      titleAr: '',
      orderNumber: 1,
      estimatedDuration: 15,
      textbookReference: '',
      content: '',
      youtubeUrl: '',
      glossaryTermIds: [],
    },
    questions: {
      lessonId: firstLessonId,
      questionType: 'MultipleChoice',
      difficulty: 'Medium',
      questionText: '',
      textbookReference: '',
      explanation: '',
      options: [
        { optionText: '', isCorrect: true },
        { optionText: '', isCorrect: false },
      ],
    },
    resources: {
      lessonId: firstLessonId,
      title: '',
      resourceType: 'video',
      url: '',
    },
    summaries: {
      scope: 'Lesson',
      lessonId: firstLessonId,
      unitId: undefined,
      content: '',
    },
    exercises: {
      lessonId: firstLessonId,
      title: '',
      difficulty: 'Easy',
      description: '',
      starterCode: '# Write your Python solution below\n',
      solutionCode: '',
      testCases: [{ input: '', expectedOutput: '', isHidden: false }],
      hints: [''],
    },
    quizzes: {
      lessonId: firstLessonId,
      title: '',
      maxAttempts: 3,
      scorePolicy: 'Highest',
      questionIds: [],
    },
    'mock-exams': {
      title: '',
      durationMinutes: 30,
      maxAttempts: 3,
      scorePolicy: 'Highest',
      questionIds: [],
    },
    glossary: {
      termEn: '',
      termAr: '',
      definitionEn: '',
      definitionAr: '',
    },
  };

  return defaults[type] as AdminContentDataMap[T];
}

export function sanitizeContentForSubmit(
  type: AdminContentType,
  data: AdminContentDataMap[AdminContentType],
): AdminContentDataMap[AdminContentType] {
  if (type === 'exercises') {
    const d = data as ExerciseContentData;
    return {
      ...d,
      hints: d.hints.map((h) => h.trim()).filter(Boolean),
    };
  }
  if (type === 'summaries') {
    const d = data as SummaryContentData;
    return d.scope === 'Lesson'
      ? { scope: 'Lesson', lessonId: d.lessonId, content: d.content }
      : { scope: 'Unit', unitId: d.unitId, content: d.content };
  }
  return data;
}

export function validateAdminContentForm(
  type: AdminContentType,
  data: AdminContentDataMap[AdminContentType],
  t: (key: string) => string,
): Record<string, string> {
  const errors: Record<string, string> = {};
  const req = (field: string, val?: string) => {
    if (!val || !val.trim()) errors[field] = t('editor.validation.requiredField');
  };
  const posInt = (field: string, val?: number | null) => {
    if (typeof val !== 'number' || !Number.isFinite(val) || val < 1) {
      errors[field] = t('editor.validation.positiveNumber');
    }
  };

  switch (type) {
    case 'subjects': {
      const d = data as SubjectContentData;
      req('title', d.title);
      req('description', d.description);
      break;
    }
    case 'units': {
      const d = data as UnitContentData;
      req('subjectId', d.subjectId);
      req('title', d.title);
      posInt('unitNumber', d.unitNumber);
      posInt('orderNumber', d.orderNumber);
      break;
    }
    case 'lessons': {
      const d = data as LessonContentData;
      req('unitId', d.unitId);
      req('title', d.title);
      req('content', d.content);
      posInt('orderNumber', d.orderNumber);
      posInt('estimatedDuration', d.estimatedDuration);
      if (d.youtubeUrl && d.youtubeUrl.trim() && !getSafeYoutubeEmbedUrl(d.youtubeUrl.trim())) {
        errors.youtubeUrl = t('editor.validation.invalidYoutubeUrl');
      }
      break;
    }
    case 'questions': {
      const d = data as QuestionContentData;
      req('lessonId', d.lessonId);
      req('questionText', d.questionText);
      const valid = d.options.filter((o) => o.optionText.trim().length > 0);
      if (valid.length < 2) errors.options = t('editor.validation.optionsMin');
      else if (valid.filter((o) => o.isCorrect).length !== 1) {
        errors.options = t('editor.validation.oneCorrectOption');
      }
      break;
    }
    case 'resources': {
      const d = data as ResourceContentData;
      req('lessonId', d.lessonId);
      req('title', d.title);
      if (!d.url.trim()) {
        errors.url = t('editor.validation.requiredField');
      } else if (
        d.resourceType === 'video' ? !getSafeYoutubeEmbedUrl(d.url.trim()) : !isValidHttpUrl(d.url)
      ) {
        errors.url =
          d.resourceType === 'video'
            ? t('editor.validation.invalidYoutubeUrl')
            : t('editor.validation.invalidUrl');
      }
      break;
    }
    case 'summaries': {
      const d = data as SummaryContentData;
      if (d.scope === 'Lesson') req('lessonId', d.lessonId);
      else req('unitId', d.unitId);
      req('content', d.content);
      break;
    }
    case 'exercises': {
      const d = data as ExerciseContentData;
      req('lessonId', d.lessonId);
      req('title', d.title);
      req('description', d.description);
      req('starterCode', d.starterCode);
      const validTests = d.testCases.filter((tc) => tc.expectedOutput.trim().length > 0);
      if (validTests.length === 0) errors.testCases = t('editor.validation.atLeastOneTestCase');
      break;
    }
    case 'quizzes': {
      const d = data as QuizContentData;
      req('lessonId', d.lessonId);
      req('title', d.title);
      if (d.maxAttempts !== null) posInt('maxAttempts', d.maxAttempts);
      if (!d.questionIds || d.questionIds.length === 0) {
        errors.questionIds = t('editor.validation.atLeastOneQuestion');
      }
      break;
    }
    case 'mock-exams': {
      const d = data as MockExamContentData;
      req('title', d.title);
      posInt('durationMinutes', d.durationMinutes);
      if (d.maxAttempts !== null) posInt('maxAttempts', d.maxAttempts);
      if (!d.questionIds || d.questionIds.length === 0) {
        errors.questionIds = t('editor.validation.atLeastOneQuestion');
      }
      break;
    }
    case 'glossary': {
      const d = data as GlossaryContentData;
      req('termEn', d.termEn);
      req('termAr', d.termAr);
      req('definitionEn', d.definitionEn);
      req('definitionAr', d.definitionAr);
      break;
    }
  }
  return errors;
}
