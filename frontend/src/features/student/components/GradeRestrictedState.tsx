import { Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Button, EmptyState } from '../../../components/ui';

export function GradeRestrictedState() {
  const { t } = useTranslation('student');
  const navigate = useNavigate();

  return (
    <EmptyState
      icon={<Lock className="h-6 w-6" aria-hidden="true" />}
      title={t('curriculum.gradeRestrictedTitle')}
      description={t('curriculum.gradeRestrictedDesc')}
      action={
        <Button onClick={() => navigate('/app/curriculum')}>
          {t('curriculum.backToCurriculum')}
        </Button>
      }
    />
  );
}
