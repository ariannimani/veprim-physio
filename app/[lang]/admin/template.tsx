import type { ReactNode } from "react";

// A template is created afresh on every navigation, so each dashboard section fades in as it arrives.
export default function AdminTemplate({ children }: { children: ReactNode }) {
  return <div className="flex min-w-0 flex-1 animate-page flex-col gap-5">{children}</div>;
}
