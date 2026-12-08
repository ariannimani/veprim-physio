import { CardNumber } from "@/components/site/section";

/** One numbered principle on the about page. `index` counts from zero. */
export function ValueCard({ index, title, body }: { index: number; title: string; body: string }) {
  return (
    <article className="flex flex-col gap-3 rounded-lg bg-surface p-5 sm:p-8">
      <CardNumber index={index} />
      <h3 className="type-display-sm mt-2">{title}</h3>
      <p className="text-[15px] leading-[1.75] text-ink-muted">{body}</p>
    </article>
  );
}
