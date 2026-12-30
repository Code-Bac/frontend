import { lazy, Suspense, useCallback, useMemo, useState, type ReactNode } from 'react';
import { useMatch } from 'react-router-dom';
import { isSaveDataEnabled } from '../../../app/router/prefetchRoutes';
import type { CodoPromptRequest } from './CodoChatDrawer';
import {
  CodoContext,
  useIsCodoHiddenRoute,
  type CodoContextValue,
  type OpenCodoOptions,
} from './codoStore';

const loadCodoChatDrawer = () =>
  import('./CodoChatDrawer').then((m) => ({ default: m.CodoChatDrawer }));

const LazyCodoChatDrawer = lazy(loadCodoChatDrawer);

// eslint-disable-next-line react-refresh/only-export-components
export function preloadCodoChatDrawer(): void {
  if (isSaveDataEnabled()) return;
  void loadCodoChatDrawer().catch(() => {});
}

export function CodoProvider({ children }: { children: ReactNode }) {
  const lessonMatch = useMatch('/app/lessons/:lessonId');
  const routeLessonId = lessonMatch?.params.lessonId;
  const isHiddenRoute = useIsCodoHiddenRoute();

  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [explicitLessonId, setExplicitLessonId] = useState<string | undefined>(undefined);
  const [promptRequest, setPromptRequest] = useState<CodoPromptRequest | undefined>(undefined);

  const openCodo = useCallback(
    (options?: OpenCodoOptions) => {
      if (isHiddenRoute) return;
      setHasOpened(true);
      setExplicitLessonId(options?.lessonId);
      if (options?.prompt !== undefined) {
        setPromptRequest((prev) => ({
          id: (prev?.id ?? 0) + 1,
          text: options.prompt ?? '',
        }));
      }
      setIsOpen(true);
    },
    [isHiddenRoute],
  );

  const closeCodo = useCallback(() => {
    setIsOpen(false);
    setExplicitLessonId(undefined);
    setPromptRequest(undefined);
  }, []);

  const effectiveOpen = isOpen && !isHiddenRoute;
  const activeLessonId = explicitLessonId ?? routeLessonId;

  const value = useMemo<CodoContextValue>(
    () => ({ isOpen: effectiveOpen, openCodo, closeCodo }),
    [effectiveOpen, openCodo, closeCodo],
  );

  return (
    <CodoContext.Provider value={value}>
      {children}
      {(hasOpened || effectiveOpen) && (
        <Suspense fallback={null}>
          <LazyCodoChatDrawer
            open={effectiveOpen}
            onClose={closeCodo}
            lessonId={activeLessonId}
            promptRequest={promptRequest}
          />
        </Suspense>
      )}
    </CodoContext.Provider>
  );
}
