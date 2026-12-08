import { useEffect, useRef } from "react";

/**
 * Returns a ref whose element takes focus whenever `key` changes (not on the
 * first render), so keyboard and screen-reader users follow a change of view.
 */
export function useFocusOnChange<T extends HTMLElement>(key: string) {
  const target = useRef<T>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    target.current?.focus();
  }, [key]);
  return target;
}
