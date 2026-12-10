import { useCallback, useEffect, useState } from 'react';

/** Runs an async loader and tracks loading/error state; reload() re-runs it. */
export function useLoad<T>(load: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(load, deps);

  const reload = useCallback(() => {
    let live = true;
    setLoading(true);
    run()
      .then((d) => live && (setData(d), setError(null), setErrorStatus(null)))
      .catch((e: Error & { status?: number }) => live && (setError(e.message), setErrorStatus(e.status ?? null)))
      .finally(() => live && setLoading(false));
    return () => void (live = false);
  }, [run]);

  useEffect(reload, [reload]);
  return { data, error, errorStatus, loading, reload, setData };
}
