"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useExitAnimation } from "@/hooks/use-exit-animation";
import { cn } from "@/lib/cn";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  closeLabel: string;
  /** Scrolls when the content is taller than the screen. */
  children: ReactNode;
  /** Actions. Stays visible while the body scrolls. */
  footer?: ReactNode;
  className?: string;
};

/**
 * A modal built on the native <dialog>: the browser supplies the focus trap,
 * Escape to close and an inert page behind it. The header and footer stay put
 * and only the body scrolls. Page scroll is locked in globals.css. The frame
 * is `overflow-clip`, not `overflow-hidden`: a hidden frame can still be
 * scrolled by the browser (e.g. to bring a focused element into view), which
 * slides the header away; a clipped one cannot.
 */
export function Dialog({ open, onClose, title, closeLabel, children, footer, className }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  // The dialog is unmounted the moment it closes; this lets it fade out anyway.
  useExitAnimation(ref, { backdrop: true });

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      // A click that lands on the dialog element itself is a click on the backdrop.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn(
        "m-auto max-h-[calc(100dvh-2.5rem)] w-[calc(100%-2.5rem)] max-w-[520px] overflow-clip rounded-lg border border-line bg-surface p-0 text-ink shadow-dialog",
        "backdrop:bg-ink/45 open:flex open:animate-dialog open:flex-col",
        className,
      )}
    >
      <header className="flex flex-none items-center justify-between gap-3 border-b border-surface-tint py-2 pr-2.5 pl-5">
        <h2 className="text-lg font-bold tracking-[-0.01em]">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="flex size-11 flex-none items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-tint"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>
      <div className="min-h-0 flex-auto overflow-x-hidden overflow-y-auto overscroll-contain px-5 py-5">
        <div className="flex flex-col gap-4">{children}</div>
      </div>
      {footer ? (
        <footer className="flex flex-none flex-wrap items-center justify-end gap-2.5 border-t border-surface-tint px-5 py-3">{footer}</footer>
      ) : null}
    </dialog>
  );
}
