import type { ComponentProps, ReactNode } from "react";
import { Eyebrow } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import { PinIcon } from "./icons";

/** A page section at the site's content width, with the standard gap above it. */
export function Section({ className, ...props }: ComponentProps<"section">) {
  return <section data-reveal="" className={cn("mx-auto w-full max-w-[1200px] px-4 pt-[clamp(4rem,9vw,8.5rem)] sm:px-6", className)} {...props} />;
}

/** A section for a coloured band that runs wider than the content width. The band itself goes inside. */
export function BandSection({ children }: { children: ReactNode }) {
  return <section data-reveal="" className="px-4 pt-[clamp(4rem,9vw,8.5rem)]">{children}</section>;
}

export function SectionHeading({ eyebrow, title, className }: { eyebrow: string; title: ReactNode; className?: string }) {
  return (
    <div className={cn("flex max-w-160 flex-col gap-4", className)}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="type-display-lg">{title}</h2>
    </div>
  );
}

/** The opening block of an inner page: label, page title and a lead paragraph. */
export function PageIntro({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: string }) {
  return (
    <section className="mx-auto flex w-full max-w-[1200px] animate-rise flex-col gap-6 px-4 sm:px-6 pt-[clamp(3rem,7vw,6.5rem)]">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="type-display-lg max-w-[18ch] text-balance sm:max-w-[22ch]">{title}</h1>
      {lead ? <p className="type-body-lg max-w-160 text-ink-muted">{lead}</p> : null}
    </section>
  );
}

/** A paragraph of running text in the muted body colour. */
export function BodyText({ children }: { children: ReactNode }) {
  return <p className="type-body text-ink-muted">{children}</p>;
}

/** The large "01", "02" … numeral on numbered cards. `index` counts from zero. */
export function CardNumber({ index }: { index: number }) {
  return (
    <span aria-hidden="true" className="font-display text-[44px] leading-none text-brand-soft">
      0{index + 1}
    </span>
  );
}

// Written out in full so Tailwind finds the class names.
const panelGap = { 5: "gap-5", 6: "gap-6" };

/** A white panel with generous padding: one topic with its heading, details and a button. */
export function Panel({ gap, children }: { gap: keyof typeof panelGap; children: ReactNode }) {
  return <div className={`flex flex-col items-start ${panelGap[gap]} rounded-lg bg-surface p-[clamp(1.25rem,4vw,3.25rem)]`}>{children}</div>;
}

export type Note = { title: string; body: ReactNode };

function NoteItem({ note }: { note: Note }) {
  return (
    <div className="flex flex-col gap-2">
      <strong className="type-heading-sm">{note.title}</strong>
      <span className="text-[15px] leading-[1.7] text-ink-muted">{note.body}</span>
    </div>
  );
}

/** A row of three short notes on one white panel. */
export function NoteRow({ notes }: { notes: Note[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-x-10 gap-y-6 rounded-lg bg-surface p-5 sm:p-10">
      {notes.map((note) => (
        <NoteItem key={note.title} note={note} />
      ))}
    </div>
  );
}

/** Stands in for the map until an embed is chosen. It loads nothing from third parties. */
export function MapPlaceholder({ label, title, className }: { label: string; title?: string; className?: string }) {
  return (
    <div role="img" aria-label={label} className={cn("flex min-h-100 flex-col items-center justify-center gap-3 rounded-lg bg-teal-100 p-6 text-center text-brand", className)}>
      <PinIcon />
      {title ? <strong className="text-ink">{title}</strong> : null}
      <span className="max-w-65 text-sm leading-normal text-ink">{label}</span>
    </div>
  );
}
