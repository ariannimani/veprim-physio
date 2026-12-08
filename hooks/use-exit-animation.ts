import { useLayoutEffect, type RefObject } from "react";

const EXIT_MS = 180;

/**
 * Plays a closing animation for an element that React removes at once.
 *
 * Just before the element leaves the page, a lifeless copy of it is put in
 * its place and faded out, then deleted. This works however the element came
 * to be removed, so callers keep the simple `{open ? <Dialog /> : null}`.
 * `backdrop` adds a dimmed layer behind the copy that fades with it.
 */
export function useExitAnimation(ref: RefObject<HTMLElement | null>, { backdrop = false } = {}) {
  // A layout effect: its cleanup runs while the element is still in the page, and the DOM is outside React.
  useLayoutEffect(() => {
    const element = ref.current;
    return () => {
      if (!element?.isConnected || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const box = element.getBoundingClientRect();
      const ghost = element.cloneNode(true) as HTMLElement;
      // Typed text lives in properties, which a copy does not carry over.
      const typed = element.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input, select");
      ghost.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input, select").forEach((field, i) => (field.value = typed[i].value));
      ghost.inert = true;
      ghost.setAttribute("aria-hidden", "true");
      Object.assign(ghost.style, { position: "fixed", inset: "auto", margin: "0", left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`, zIndex: "60", animation: "none" });

      const layer = document.createElement("div");
      Object.assign(layer.style, { position: "fixed", inset: "0", zIndex: "59", background: backdrop ? "rgb(6 48 61 / 0.45)" : "transparent" });

      // React's development mode runs every cleanup once right after mounting,
      // without removing anything. Wait until this update is finished and show
      // the copy only if the element has really left the page.
      queueMicrotask(() => {
        if (element.isConnected) return;
        document.body.append(layer, ghost);
        const timing = { duration: EXIT_MS, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" as const };
        layer.animate([{ opacity: 1 }, { opacity: 0 }], timing);
        ghost.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(8px) scale(0.97)" }], timing).finished.finally(() => {
          ghost.remove();
          layer.remove();
        });
      });
    };
  }, [ref, backdrop]);
}
