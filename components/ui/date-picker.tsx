"use client";

import { useRef, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { addDays, addMonths, daysInMonth, formatLongDate, formatMonth, isoWeekday, parseKey, toKey, type DateKey } from "@/lib/dates";
import { weekdayInitials } from "@/data/dates";
import type { Locale } from "@/lib/i18n";

type DatePickerProps = {
  lang: Locale;
  /** Any date in the month being shown. */
  month: DateKey;
  onMonthChange: (month: DateKey) => void;
  value: DateKey | null;
  onChange: (date: DateKey) => void;
  today: DateKey;
  min?: DateKey;
  max?: DateKey;
  isDisabled?: (date: DateKey) => boolean;
  labels: { prev: string; next: string; unavailable?: string };
};

const navButton =
  "flex size-11 items-center justify-center rounded-full border border-line-strong bg-surface text-xl leading-none text-ink disabled:opacity-35";

function WeekdayInitial({ letter }: { letter: string }) {
  return <span>{letter}</span>;
}

/** An empty cell before the 1st, so the month starts under the right weekday. */
function DayPad() {
  return <span />;
}

type DayButtonProps = {
  date: DateKey;
  lang: Locale;
  off: boolean;
  pressed: boolean;
  isToday: boolean;
  /** The one day reachable with Tab; arrows move between days from there. */
  tabStop: boolean;
  unavailableLabel?: string;
  onPick: (date: DateKey) => void;
};

function DayButton({ date, lang, off, pressed, isToday, tabStop, unavailableLabel, onPick }: DayButtonProps) {
  return (
    <button
      type="button"
      data-date={date}
      disabled={off}
      tabIndex={tabStop ? 0 : -1}
      aria-pressed={pressed}
      aria-current={isToday ? "date" : undefined}
      aria-label={off && unavailableLabel ? `${formatLongDate(date, lang)}, ${unavailableLabel}` : formatLongDate(date, lang)}
      onClick={() => onPick(date)}
      className={cn(
        "aspect-square min-h-10 rounded-sm border border-line bg-surface text-[15px] font-semibold text-ink transition-colors hover:border-brand",
        "aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-on-brand",
        "disabled:cursor-not-allowed disabled:border-transparent disabled:bg-transparent disabled:font-normal disabled:text-ink-muted/60",
        isToday && "border-brand",
      )}
    >
      {parseKey(date).day}
    </button>
  );
}

const arrowSteps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

/**
 * A month grid, Monday first. Days outside the range or closed are disabled.
 * Keyboard: Tab reaches the chosen day (or today), arrows move by day and
 * week, Page Up/Down by month, and moving past the edge turns the month.
 */
export function DatePicker({ lang, month, onMonthChange, value, onChange, today, min, max, isDisabled, labels }: DatePickerProps) {
  const grid = useRef<HTMLDivElement>(null);
  const { year, month: monthNumber } = parseKey(month);
  const first = toKey(year, monthNumber, 1);
  const last = toKey(year, monthNumber, daysInMonth(year, monthNumber));
  const lead = isoWeekday(first) - 1;
  const days = Array.from({ length: daysInMonth(year, monthNumber) }, (_, i) => toKey(year, monthNumber, i + 1));
  const off = (date: DateKey) => (min !== undefined && date < min) || (max !== undefined && date > max) || (isDisabled?.(date) ?? false);
  const canGoBack = min === undefined || first > min;
  const canGoOn = max === undefined || last < max;

  // Tab lands on the chosen day when it is in this month, else today, else the first day that can be picked.
  const tabStop = [value, today].find((d): d is DateKey => !!d && d >= first && d <= last && !off(d)) ?? days.find((d) => !off(d));

  function focusDay(date: DateKey) {
    if (date < first || date > last) {
      onMonthChange(date);
      // The new month renders first; then its day can take focus.
      requestAnimationFrame(() => grid.current?.querySelector<HTMLButtonElement>(`[data-date="${date}"]`)?.focus());
    } else {
      grid.current?.querySelector<HTMLButtonElement>(`[data-date="${date}"]`)?.focus();
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const from = (event.target as HTMLElement).dataset.date as DateKey | undefined;
    if (!from) return;
    let target: DateKey | null = null;
    if (event.key in arrowSteps) target = addDays(from, arrowSteps[event.key]);
    else if (event.key === "PageUp") target = addMonths(from, -1);
    else if (event.key === "PageDown") target = addMonths(from, 1);
    else if (event.key === "Home") target = first;
    else if (event.key === "End") target = last;
    if (!target) return;
    event.preventDefault();
    if ((min !== undefined && target < min) || (max !== undefined && target > max)) return;
    focusDay(target);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <button type="button" className={navButton} onClick={() => onMonthChange(addMonths(first, -1))} disabled={!canGoBack} aria-label={labels.prev}>
          ‹
        </button>
        <strong aria-live="polite" className="text-base first-letter:uppercase">
          {formatMonth(first, lang)}
        </strong>
        <button type="button" className={navButton} onClick={() => onMonthChange(addMonths(first, 1))} disabled={!canGoOn} aria-label={labels.next}>
          ›
        </button>
      </div>
      <div aria-hidden="true" className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-ink-muted">
        {weekdayInitials[lang].map((letter, i) => (
          <WeekdayInitial key={i} letter={letter} />
        ))}
      </div>
      <div ref={grid} className="grid grid-cols-7 gap-1" onKeyDown={onKeyDown}>
        {Array.from({ length: lead }, (_, i) => (
          <DayPad key={`pad-${i}`} />
        ))}
        {days.map((date) => (
          <DayButton
            key={date}
            date={date}
            lang={lang}
            off={off(date)}
            pressed={date === value}
            isToday={date === today}
            tabStop={date === tabStop}
            unavailableLabel={labels.unavailable}
            onPick={onChange}
          />
        ))}
      </div>
    </div>
  );
}
