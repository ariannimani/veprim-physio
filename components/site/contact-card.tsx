import type { ReactNode } from "react";

/** One way to reach the clinic: an icon, a label, the value and an optional note. */
export function ContactCard({ icon, title, value, note }: { icon: ReactNode; title: string; value: ReactNode; note?: string }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-surface p-5 sm:p-7 text-brand">
      {icon}
      <h2 className="type-label mt-1 text-ink-label">{title}</h2>
      <p className="text-lg font-semibold leading-normal text-ink [overflow-wrap:anywhere]">{value}</p>
      {note ? <span className="text-sm leading-[1.6] text-ink-muted">{note}</span> : null}
    </div>
  );
}
