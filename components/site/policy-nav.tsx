"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import type { Policy } from "./policy";

/** A section counts as the one being read once its top passes this line (px from the top): the sticky header plus a margin. */
const READ_LINE = 140;

/** Which section the reader is in: the last one whose top has passed the line, or the last one at the very bottom of the page. */
function currentSection(ids: string[]) {
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  if (atBottom) return ids[ids.length - 1];
  let current = ids[0];
  for (const id of ids) {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    if (top !== undefined && top <= READ_LINE) current = id;
  }
  return current;
}

/** The legal page's table of contents. The section being read is marked, and the mark follows the scroll. */
export function PolicyNav({ label, policies }: { label: string; policies: Pick<Policy, "id" | "title">[] }) {
  const [active, setActive] = useState(policies[0]?.id);
  /** While the page glides to a clicked section, the mark stays on it instead of passing over the ones in between. */
  const gliding = useRef<{ id: string; until: number } | null>(null);

  // Follows the page's scroll position, which lives outside React.
  useEffect(() => {
    const ids = policies.map((p) => p.id);
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const now = currentSection(ids);
        const glide = gliding.current;
        if (glide && now !== glide.id && performance.now() < glide.until) return;
        gliding.current = null;
        setActive(now);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [policies]);

  return (
    <nav aria-label={label} className="top-28 flex flex-[0_1_240px] flex-col gap-1 md:sticky">
      {policies.map((policy) => (
        <a
          key={policy.id}
          href={`#${policy.id}`}
          aria-current={policy.id === active ? "location" : undefined}
          onClick={(event) => {
            const target = document.getElementById(policy.id);
            if (!target || event.metaKey || event.ctrlKey || event.shiftKey) return;
            // Glides to the section, unless the reader has asked for less motion; the address still gets the #anchor.
            event.preventDefault();
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            gliding.current = { id: policy.id, until: performance.now() + 1500 };
            target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
            history.replaceState(history.state, "", `#${policy.id}`);
            setActive(policy.id);
          }}
          className={cn(
            "flex min-h-11 items-center rounded-sm border-l-4 border-transparent px-3.5 text-[15px] font-semibold text-ink no-underline transition-colors hover:bg-surface-tint",
            "aria-[current=location]:border-brand aria-[current=location]:bg-surface aria-[current=location]:text-brand",
          )}
        >
          {policy.title}
        </a>
      ))}
    </nav>
  );
}
