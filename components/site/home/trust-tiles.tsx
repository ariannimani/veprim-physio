import Link from "next/link";
import { Section } from "@/components/site/section";
import type { Locale } from "@/lib/i18n";
import type { HomeCopy } from "@/data/home";

const tile = "flex min-h-80 flex-col justify-end gap-2.5 rounded-lg p-5 sm:p-7 no-underline transition-transform duration-300 hover:-translate-y-1.5";

/** A large coloured tile that links into the booking flow. The classes set its colours. */
function LinkTile({ href, className, labelClassName, label, title }: { href: string; className: string; labelClassName: string; label: string; title: string }) {
  return (
    <Link href={href} className={`${tile} ${className}`}>
      <span className={labelClassName}>{label}</span>
      <span className="font-display text-3xl leading-[1.1] tracking-[-0.02em]">{title}</span>
    </Link>
  );
}

function Star() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l3 6.5 7 .9-5.200 4.800 1.400 7-6.200-3.500-6.200 3.500 1.400-7L2 9.400l7-.9z" />
    </svg>
  );
}

const stars = [0, 1, 2, 3, 4];

function RatingTile({ note }: { note: string }) {
  return (
    <div className="flex min-h-80 flex-col items-center justify-center gap-2.5 rounded-lg bg-surface p-5 sm:p-7 text-center">
      <span className="font-display text-7xl leading-none tracking-[-0.03em]">[X.X]</span>
      <span aria-hidden="true" className="flex gap-1 text-star">
        {stars.map((star) => (
          <Star key={star} />
        ))}
      </span>
      <span className="text-sm leading-[1.6] text-ink-muted">{note}</span>
    </div>
  );
}

export function TrustTiles({ lang, t }: { lang: Locale; t: HomeCopy }) {
  const base = `/${lang}`;
  return (
    <Section className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-5">
      <LinkTile href={`${base}/book/?service=assessment`} className="bg-action text-on-brand" labelClassName="type-label" label={t.tile1[0]} title={t.tile1[1]} />
      <RatingTile note={t.tile2} />
      <LinkTile href={`${base}/book/`} className="bg-brand text-on-brand" labelClassName="type-label text-sand" label={t.tile3[0]} title={t.tile3[1]} />
    </Section>
  );
}
