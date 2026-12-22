import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Keeps a search input synchronized with the `?q=` URL query param using a debounced write.
 * - External URL changes (Back/Forward, navigation) sync local state cleanly without overwriting the URL.
 * - User edits debounce URL writes and reset pagination (`page`).
 */
export function useDebouncedUrlSearch(delayMs = 250) {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQ = searchParams.get('q') ?? '';

  const [prevUrlQ, setPrevUrlQ] = useState(urlQ);
  const [value, setValue] = useState(urlQ);
  const [debouncedValue, setDebouncedValue] = useState(urlQ);
  const timerRef = useRef<number | null>(null);
  const searchParamsRef = useRef(searchParams);

  useEffect(() => {
    searchParamsRef.current = searchParams;
  }, [searchParams]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (prevUrlQ !== urlQ) {
    setPrevUrlQ(urlQ);
    setValue(urlQ);
    setDebouncedValue(urlQ);
  }

  const onChange = useCallback(
    (nextRaw: string) => {
      setValue(nextRaw);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        const clean = nextRaw.trim();
        setDebouncedValue(clean);
        const next = new URLSearchParams(searchParamsRef.current);
        if (clean) next.set('q', clean);
        else next.delete('q');
        next.delete('page');
        setSearchParams(next, { replace: true });
      }, delayMs);
    },
    [delayMs, setSearchParams],
  );

  const clear = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setValue('');
    setDebouncedValue('');
    const next = new URLSearchParams(searchParamsRef.current);
    next.delete('q');
    next.delete('page');
    setSearchParams(next, { replace: true });
  }, [setSearchParams]);

  const resetLocal = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setValue('');
    setDebouncedValue('');
  }, []);

  return {
    searchParams,
    setSearchParams,
    value,
    debouncedValue,
    onChange,
    clear,
    resetLocal,
  };
}

