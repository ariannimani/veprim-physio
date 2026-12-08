import { useEffect, useRef, useState } from "react";

const GAP = 6;
const MAX_HEIGHT = 320;

/**
 * A panel that opens next to a trigger, using the browser's Popover API. A
 * popover sits above everything, modals included, and closes by itself on
 * Escape or a click elsewhere. This hook places it under the trigger (or
 * above, when there is more room there) and closes it when the page scrolls
 * or resizes, since it would no longer line up.
 */
export function useAnchoredPopover<Trigger extends HTMLElement, Panel extends HTMLElement>({ minWidth = 0, maxHeight = MAX_HEIGHT, minSpace = 160 }: { minWidth?: number; maxHeight?: number; /** Opens above when there is less room than this below. */ minSpace?: number } = {}) {
  const trigger = useRef<Trigger>(null);
  const panel = useRef<Panel>(null);
  const [open, setOpen] = useState(false);

  function show() {
    const anchor = trigger.current;
    const element = panel.current;
    if (!anchor || !element) return;
    const box = anchor.getBoundingClientRect();
    const below = window.innerHeight - box.bottom - GAP * 2;
    const above = box.top - GAP * 2;
    const placeAbove = below < minSpace && above > below;
    // A panel wider than its trigger stays inside the screen.
    const width = Math.min(Math.max(box.width, minWidth), window.innerWidth - GAP * 2);
    const left = Math.max(GAP, Math.min(box.left, window.innerWidth - width - GAP));
    Object.assign(element.style, {
      left: `${left}px`,
      width: `${width}px`,
      maxHeight: `${Math.min(maxHeight, placeAbove ? above : below)}px`,
      top: placeAbove ? "auto" : `${box.bottom + GAP}px`,
      bottom: placeAbove ? `${window.innerHeight - box.top + GAP}px` : "auto",
    });
    element.showPopover();
  }

  const hide = () => panel.current?.hidePopover();

  // Listens to the window, which is outside React, only while the panel is open.
  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      // Scrolling inside the panel itself must not close it.
      if (event.target instanceof Node && panel.current?.contains(event.target)) return;
      panel.current?.hidePopover();
    };
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  return { trigger, panel, open, show, hide, /** Put on the panel's `onToggle`: the browser also closes it on its own. */ sync: setOpen };
}
