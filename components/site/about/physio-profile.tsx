import type { ReactNode } from "react";
import { BandSection } from "@/components/site/section";
import { Eyebrow } from "@/components/ui/card";

function QualificationRow({ what, where }: { what: string; where: string }) {
  return (
    <li className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-t border-line py-3.5 text-[15px]">
      <span className="font-semibold">{what}</span>
      <span className="text-ink-muted">{where}</span>
    </li>
  );
}

type PhysioProfileProps = {
  photoLabel: string;
  eyebrow: string;
  qualificationsTitle: string;
  /** Pairs of what was earned and where. */
  qualifications: string[][];
  /** The biography paragraphs. */
  children: ReactNode;
};

/** The physiotherapist's panel on the about page: portrait, biography and qualifications. */
export function PhysioProfile({ photoLabel, eyebrow, qualificationsTitle, qualifications, children }: PhysioProfileProps) {
  return (
    <BandSection>
      <div className="mx-auto flex max-w-[1232px] flex-wrap gap-[clamp(1.75rem,5vw,4.5rem)] rounded-lg bg-surface p-[clamp(1.25rem,4vw,3.5rem)]">
        {/* A stock photo until the clinic supplies the real portrait, so it is labelled. */}
        <div
          role="img"
          aria-label={photoLabel}
          className="flex min-h-[clamp(360px,40vw,560px)] flex-[1_1_300px] items-end rounded-lg bg-teal-200 bg-cover bg-center p-4"
          style={{ backgroundImage: "url(/photos/hands.jpg)" }}
        >
          <span className="rounded-pill bg-white/85 px-3 py-1.5 text-xs leading-[1.4] text-sand-ink">{photoLabel}</span>
        </div>
        <div className="flex flex-[1_1_380px] flex-col gap-5">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="type-display-lg">Veprim Tigani</h2>
          {children}
          <h3 className="type-heading-sm mt-3">{qualificationsTitle}</h3>
          <ul>
            {qualifications.map(([what, where]) => (
              <QualificationRow key={what} what={what} where={where} />
            ))}
          </ul>
        </div>
      </div>
    </BandSection>
  );
}
