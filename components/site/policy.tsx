export type Policy = {
  /** Also the anchor that links point at, e.g. "/legal/#privacy". */
  id: string;
  title: string;
  /** Pairs of clause heading and text. */
  clauses: string[][];
};

/** A link in the legal page's table of contents. */
export function PolicyNavLink({ policy }: { policy: Policy }) {
  return (
    <a href={`#${policy.id}`} className="flex min-h-11 items-center rounded-sm px-3.5 text-[15px] font-semibold text-ink no-underline hover:bg-surface-tint">
      {policy.title}
    </a>
  );
}

function PolicyClause({ heading, body }: { heading: string; body: string }) {
  return (
    <div className="flex flex-col gap-1.5 border-t border-line pt-5">
      <h3 className="type-heading-sm">{heading}</h3>
      <p className="max-w-[68ch] text-[15px] leading-[1.85] text-ink-muted">{body}</p>
    </div>
  );
}

/** One policy as a white panel: its title, the "last updated" line and its clauses. */
export function PolicySection({ policy, updated }: { policy: Policy; updated: string }) {
  return (
    <section id={policy.id} className="flex scroll-mt-28 flex-col gap-6 rounded-lg bg-surface p-[clamp(1.5rem,4vw,3rem)]">
      <div className="flex flex-col gap-2">
        <h2 className="type-display-md">{policy.title}</h2>
        <span className="text-[13px] text-ink-muted">{updated}</span>
      </div>
      {policy.clauses.map(([heading, body]) => (
        <PolicyClause key={heading} heading={heading} body={body} />
      ))}
    </section>
  );
}
