import { useEffect, useState } from "react";

type LoadState<T> = { data?: T; error: boolean };

/**
 * Loads data for a view and reloads it when `deps` change. The previous data
 * stays on screen during a reload, so the view does not flicker. `onError`
 * hears about each failed load, for callers that treat some failures specially.
 */
export function useLoad<T>(loader: () => Promise<T>, deps: unknown[], onError?: (error: unknown) => void) {
  const [state, setState] = useState<LoadState<T>>({ error: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    loader().then(
      (data) => current && setState({ data, error: false }),
      (error: unknown) => {
        if (!current) return;
        setState((previous) => ({ ...previous, error: true }));
        onError?.(error);
      },
    );
    return () => {
      current = false;
    };
    // The loader is rebuilt on every render; `deps` says when its inputs really changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  function retry() {
    // Clearing the error brings the loading placeholder back, so the button visibly does something.
    setState((previous) => ({ ...previous, error: false }));
    setAttempt((n) => n + 1);
  }

  return { ...state, retry };
}
