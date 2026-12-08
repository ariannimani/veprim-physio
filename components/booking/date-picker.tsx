"use client";

import { cn } from "@/lib/cn";
import { addMonths, daysInMonth, formatLongDate, formatMonth, isoWeekday, parseKey, toKey, type DateKey } from "@/lib/dates";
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
  min: DateKey;
  max: DateKey;
  isDisabled: (date: DateKey) => boolean;
  labels: { prev: string; next: string; unavailable: string };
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
  unavailableLabel: string;
  onPick: (date: DateKey) => void;
};

function DayButton({ date, lang, off, pressed, isToday, unavailableLabel, onPick }: DayButtonProps) {
  return (
    <button
      type="button"
      disabled={off}
      aria-pressed={pressed}
      aria-label={off ? `${formatLongDate(date, lang)}, ${unavailableLabel}` : formatLongDate(date, lang)}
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

/** A month grid, Monday first. Days outside the range or closed are disabled. */
export function DatePicker({ lang, month, onMonthChange, value, onChange, today, min, max, isDisabled, labels }: DatePickerProps) {
  const { year, month: monthNumber } = parseKey(month);
  const first = toKey(year, monthNumber, 1);
  const lead = isoWeekday(first) - 1;
  const days = Array.from({ length: daysInMonth(year, monthNumber) }, (_, i) => toKey(year, monthNumber, i + 1));

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <button type="button" className={navButton} onClick={() => onMonthChange(addMonths(first, -1))} disabled={first <= min.slice(0, 8) + "01"} aria-label={labels.prev}>
          ‹
        </button>
        <strong aria-live="polite" className="text-base capitalize">
          {formatMonth(first, lang)}
        </strong>
        <button type="button" className={navButton} onClick={() => onMonthChange(addMonths(first, 1))} disabled={addMonths(first, 1) > max} aria-label={labels.next}>
          ›
        </button>
      </div>
      <div aria-hidden="true" className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-ink-muted">
        {weekdayInitials[lang].map((letter, i) => (
          <WeekdayInitial key={i} letter={letter} />
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: lead }, (_, i) => (
          <DayPad key={`pad-${i}`} />
        ))}
        {days.map((date) => (
          <DayButton
            key={date}
            date={date}
            lang={lang}
            off={date < min || date > max || isDisabled(date)}
            pressed={date === value}
            isToday={date === today}
            unavailableLabel={labels.unavailable}
            onPick={onChange}
          />
        ))}
      </div>
    </div>
  );
}
