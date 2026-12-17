import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../../app/providers/ToastProvider';
import { readSavedPostIds, writeSavedPostIds } from './communityUtils';

export function useCommunityBookmarks(userId: string) {
  const { t } = useTranslation('student');
  const { pushToast } = useToast();
  const [bookmarkState, setBookmarkState] = useState<{ ownerId: string; ids: string[] }>(() => ({
    ownerId: userId,
    ids: readSavedPostIds(userId),
  }));

  const savedIds = bookmarkState.ownerId === userId ? bookmarkState.ids : readSavedPostIds(userId);

  const toggleSave = useCallback(
    (postId: string) => {
      const current = readSavedPostIds(userId);
      const exists = current.includes(postId);
      const next = exists ? current.filter((id) => id !== postId) : [postId, ...current];
      setBookmarkState({ ownerId: userId, ids: next });
      writeSavedPostIds(userId, next);
      pushToast({
        tone: 'info',
        title: exists
          ? t('community.actions.removedSavedToast')
          : t('community.actions.savedToast'),
      });
    },
    [pushToast, t, userId],
  );

  return { savedIds, toggleSave };
}
