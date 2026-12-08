"use client";

import { useId, useState } from "react";
import { useAnchoredPopover } from "@/hooks/use-anchored-popover";
import { cn } from "@/lib/cn";
import { clinicNow, formatMediumDate, isDateKey, type DateKey } from "@/lib/dates";
import type { Locale } from "@/lib/i18n";
import { DatePicker } from "./date-picker";

type DateInputProps = {
  lang: Locale;
  /** A date key, or "" for none. */
  value: string;
  onChange: (date: DateKey) => void;
  min?: DateKey;
  max?: DateKey;
  isDisabled?: (date: DateKey) => boolean;
  /** Called with a day of the month the calendar shows, when it opens and when it turns the page. */
  onMonthShown?: (month: DateKey) => void;
  labels: { prev: string; next: string; today: string; placeholder?: string; unavailable?: string };
  className?: string;
  id?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
};

function CalendarIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-none text-ink-muted">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  );
}

/**
 * The site's own date field, used instead of the browser's date input so it
 * looks the same everywhere. It opens a month calendar under the field;
 * Escape or a click elsewhere closes it.
 */
export function DateInput({ lang, value, onChange, min, max, isDisabled, onMonthShown, labels, className, ...ids }: DateInputProps) {
  const panelId = useId();
  const { trigger, panel, open, show, hide, sync } = useAnchoredPopover<HTMLButtonElement, HTMLDivElement>({ minWidth: 312, maxHeight: 460, minSpace: 420 });
  const chosen = isDateKey(value) ? value : null;
  const [today] = useState(() => clinicNow().date);
  const [month, setMonth] = useState<DateKey>(chosen ?? today);
  const todayOff = (min !== undefined && today < min) || (max !== undefined && today > max) || (isDisabled?.(today) ?? false);

  function showMonth(next: DateKey) {
    setMonth(next);
    onMonthShown?.(next);
  }

  function openPanel() {
    showMonth(chosen ?? today);
    show();
    // Puts focus on the chosen day (or today) once the month is drawn.
    requestAnimationFrame(() => panel.current?.querySelector<HTMLButtonElement>('[data-date][tabindex="0"]')?.focus());
  }

  function pick(date: DateKey) {
    onChange(date);
    hide();
  }

  return (
    <>
      <button
        {...ids}
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => (open ? hide() : openPanel())}
        onKeyDown={(event) => {
          if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
            event.preventDefault();
            openPanel();
          }
        }}
        className={cn(
          "flex min-h-12 w-full items-center justify-between gap-3 rounded-sm border-[1.5px] border-line-strong bg-surface px-4 py-3 text-left text-base text-ink",
          "transition-colors hover:border-ink-muted aria-expanded:border-action aria-invalid:border-danger disabled:pointer-events-none disabled:opacity-60",
          className,
        )}
      >
        <span className={cn("truncate", !chosen && "text-ink-muted")}>{chosen ? formatMediumDate(chosen, lang) : (labels.placeholder ?? "")}</span>
        <CalendarIcon />
      </button>
      <div
        ref={panel}
        id={panelId}
        role="dialog"
        aria-label={labels.placeholder ?? ids["aria-label"]}
        popover="auto"
        onToggle={(event) => {
          const nowOpen = event.newState === "open";
          sync(nowOpen);
          // Closed by Escape or by picking: focus goes back to the field, not to the page's start.
          if (!nowOpen && panel.current?.contains(document.activeElement)) trigger.current?.focus();
        }}
        className="fixed inset-auto m-0 flex-col gap-3 overflow-y-auto overscroll-contain rounded-md border border-line bg-surface p-3 text-ink shadow-float open:flex open:animate-[rise_0.16s_ease_both]"
      >
        <DatePicker lang={lang} month={month} onMonthChange={showMonth} value={chosen} onChange={pick} today={today} min={min} max={max} isDisabled={isDisabled} labels={labels} />
        <button
          type="button"
          disabled={todayOff}
          onClick={() => pick(today)}
          className="min-h-11 self-start rounded-sm px-3 text-[15px] font-bold text-action underline-offset-4 hover:underline disabled:opacity-40"
        >
          {labels.today}
        </button>
      </div>
    </>
  );
}
