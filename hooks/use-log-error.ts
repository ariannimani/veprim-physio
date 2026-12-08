import { useEffect } from "react";

/** Writes a caught error to the browser console so it can be found when reported. */
export function useLogError(error: unknown) {
  useEffect(() => {
    console.error(error);
  }, [error]);
}
