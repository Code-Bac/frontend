import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CodoMood } from '../../../components/codo';
import { getApiErrorMessage } from '../../../lib/api/errorMessages';
import { studentApi } from '../api/studentApi';
import { studentKeys } from '../hooks/useStudentQueries';
import type { AiTutorMessage } from '../types';

export interface CodoPromptRequest {
  id: number;
  text: string;
}

export interface UseCodoChatOptions {
  open: boolean;
  lessonId?: string;
  promptRequest?: CodoPromptRequest;
}

interface AskTutorVars {
  message: string;
  mode: 'default' | 'socratic';
  lessonId?: string;
  scopeKey: string;
}

export function useCodoChat({ open, lessonId, promptRequest }: UseCodoChatOptions) {
  const qc = useQueryClient();
  const scopeKey = lessonId ?? '__general__';
  const currentScopeRef = useRef(scopeKey);
  useEffect(() => {
    currentScopeRef.current = scopeKey;
  }, [scopeKey]);

  const [socraticMode, setSocraticMode] = useState(false);
  const [draftState, setDraftState] = useState<{
    scopeKey: string;
    promptId: number;
    value: string;
  }>({
    scopeKey,
    promptId: promptRequest?.id ?? 0,
    value: promptRequest?.text ?? '',
  });
  const [errorState, setErrorState] = useState<{ scopeKey: string; message: string } | null>(null);
  const [optimisticState, setOptimisticState] = useState<{
    scopeKey: string;
    msg: AiTutorMessage;
  } | null>(null);
  const [celebratingScope, setCelebratingScope] = useState<string | null>(null);
  const cheerTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (cheerTimerRef.current !== null) {
        window.clearTimeout(cheerTimerRef.current);
      }
    };
  }, []);

  const input =
    promptRequest && promptRequest.id !== draftState.promptId
      ? promptRequest.text
      : draftState.scopeKey === scopeKey
        ? draftState.value
        : '';

  const setInput = useCallback(
    (nextValue: string) => {
      setDraftState({
        scopeKey,
        promptId: promptRequest?.id ?? 0,
        value: nextValue,
      });
    },
    [scopeKey, promptRequest?.id],
  );

  const historyQuery = useQuery({
    queryKey: studentKeys.tutorHistory(lessonId),
    queryFn: () => studentApi.getTutorHistory(lessonId),
    enabled: open,
  });

  const askMutation = useMutation({
    mutationFn: (vars: AskTutorVars) =>
      studentApi.askTutor({
        message: vars.message,
        lessonId: vars.lessonId ?? null,
        mode: vars.mode,
      }),
    onMutate: (vars) => {
      setErrorState((prev) => (prev?.scopeKey === vars.scopeKey ? null : prev));
      setOptimisticState({
        scopeKey: vars.scopeKey,
        msg: {
          id: `temp-${Date.now()}`,
          role: 'student',
          content: vars.message,
          lessonId: vars.lessonId ?? null,
          createdAt: new Date().toISOString(),
        },
      });
    },
    onSuccess: (_data, vars) => {
      setOptimisticState((prev) => (prev?.scopeKey === vars.scopeKey ? null : prev));
      if (currentScopeRef.current === vars.scopeKey) {
        setDraftState((prev) => ({ ...prev, scopeKey: vars.scopeKey, value: '' }));
        setCelebratingScope(vars.scopeKey);
        if (cheerTimerRef.current !== null) {
          window.clearTimeout(cheerTimerRef.current);
        }
        cheerTimerRef.current = window.setTimeout(() => {
          setCelebratingScope(null);
          cheerTimerRef.current = null;
        }, 2200);
      }
      void qc.invalidateQueries({ queryKey: studentKeys.tutorHistory(vars.lessonId) });
    },
    onError: (err, vars) => {
      setOptimisticState((prev) => (prev?.scopeKey === vars.scopeKey ? null : prev));
      setErrorState({ scopeKey: vars.scopeKey, message: getApiErrorMessage(err) });
    },
  });

  const isPending =
    askMutation.isPending && askMutation.variables?.scopeKey === scopeKey;

  const sendMessage = useCallback(
    (text: string, modeOverride?: 'default' | 'socratic') => {
      const clean = text.trim();
      if (!clean || askMutation.isPending) return;
      askMutation.mutate({
        message: clean,
        mode: modeOverride ?? (socraticMode ? 'socratic' : 'default'),
        lessonId,
        scopeKey,
      });
    },
    [askMutation, lessonId, scopeKey, socraticMode],
  );

  const canRetry =
    Boolean(askMutation.variables) && askMutation.variables?.scopeKey === scopeKey;

  const retryLast = useCallback(() => {
    if (
      askMutation.variables &&
      askMutation.variables.scopeKey === scopeKey &&
      !askMutation.isPending
    ) {
      askMutation.mutate(askMutation.variables);
    }
  }, [askMutation, scopeKey]);

  const error = errorState?.scopeKey === scopeKey ? errorState.message : null;
  const optimisticUserMsg = optimisticState?.scopeKey === scopeKey ? optimisticState.msg : null;

  const messages: AiTutorMessage[] = [
    ...(historyQuery.data ?? []),
    ...(optimisticUserMsg ? [optimisticUserMsg] : []),
  ];

  const mood: CodoMood = isPending
    ? 'think'
    : celebratingScope === scopeKey
      ? 'cheer'
      : messages.length === 0
        ? 'wave'
        : 'idle';

  return {
    messages,
    input,
    setInput,
    socraticMode,
    setSocraticMode,
    error,
    mood,
    isLoadingHistory: historyQuery.isLoading,
    isHistoryError: historyQuery.isError,
    refetchHistory: historyQuery.refetch,
    isPending,
    canRetry,
    sendMessage,
    retryLast,
  };
}
