"use client";

import { useEffect } from "react";

/**
 * Marks `data-reveal` and `data-reveal-group` blocks as they scroll into
 * view; the fade itself is CSS (see globals.css). Renders nothing. It sits in
 * the site template, so it starts again on every page.
 */
export function RevealOnScroll() {
  // An effect because IntersectionObserver is a browser API outside React.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-revealed", "");
          observer.unobserve(entry.target);
        }
      },
      // Start a little before the block's top edge clears the bottom of the screen.
      { rootMargin: "0px 0px -8% 0px" },
    );
    document.querySelectorAll("[data-reveal], [data-reveal-group]").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return null;
}
