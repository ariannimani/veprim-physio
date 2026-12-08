import { useEffect, useState } from "react";

type LoadState<T> = { data?: T; error: boolean };

/**
 * Loads data for a view and reloads it when `deps` change. The previous data
 * stays on screen during a reload, so the view does not flicker.
 */
export function useLoad<T>(loader: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<LoadState<T>>({ error: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    loader().then(
      (data) => current && setState({ data, error: false }),
      () => current && setState((previous) => ({ ...previous, error: true })),
    );
    return () => {
      current = false;
    };
    // The loader is rebuilt on every render; `deps` says when its inputs really changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}
