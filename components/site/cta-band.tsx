import type { ReactNode } from "react";
import { BandSection } from "./section";

/** The closing call to action: a brand-coloured band with a heading, a line of text and one action. */
export function CtaBand({ title, body, children }: { title: string; body: string; /** The action, usually a ButtonLink. */ children: ReactNode }) {
  return (
    <BandSection>
      <div className="mx-auto flex max-w-[1232px] flex-wrap items-center justify-between gap-8 rounded-lg bg-brand px-[clamp(1.25rem,5vw,5rem)] py-[clamp(2rem,6vw,5rem)] text-on-brand">
        <div className="flex max-w-140 flex-col gap-3">
          <h2 className="type-display-lg">{title}</h2>
          <p className="type-body text-on-brand-muted">{body}</p>
        </div>
        {children}
      </div>
    </BandSection>
  );
}
