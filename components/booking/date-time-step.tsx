import type { Ref } from "react";
import { TimeSlots } from "@/components/ui/time-slots";
import type { Schedule } from "@/lib/api";
import { isoWeekday, type DateKey } from "@/lib/dates";
import type { Locale } from "@/lib/i18n";
import type { BookingCopy } from "@/data/booking";
import { DatePicker } from "@/components/ui/date-picker";
import { RetryNotice } from "@/components/ui/notice";
import { LoadingBlocks, Panel } from "./parts";
import type { SlotState } from "./types";

type SlotPickerProps = {
  t: BookingCopy;
  date: DateKey | null;
  dateLabel: string;
  slots: SlotState;
  time: string | null;
  onTime: (time: string) => void;
  onRetry: () => void;
};

/** The times for the chosen day, or what to show instead while there are none to pick. */
function SlotPicker({ t, date, dateLabel, slots, time, onTime, onRetry }: SlotPickerProps) {
  const anyFree = slots.status === "ready" && slots.slots.some((slot) => slot.available);

  return (
    <div className="flex flex-col gap-3">
      <strong className="text-base">{date ? `${t.slotsFor} ${dateLabel}` : t.slots}</strong>
      {slots.status === "idle" || !date ? <p className="rounded-sm bg-ground p-4 text-sm leading-[1.6] text-ink-muted">{t.pickDate}</p> : null}
      {date && slots.status === "loading" ? <LoadingBlocks label={t.loading} count={9} className="grid grid-cols-3 gap-2" blockClassName="h-12 animate-pulse rounded-sm bg-surface-tint" /> : null}
      {date && slots.status === "ready" && anyFree ? (
        <TimeSlots slots={slots.slots} value={time} onChange={onTime} label={`${t.slotsFor} ${dateLabel}`} takenLabel={t.taken} />
      ) : null}
      {date && slots.status === "ready" && !anyFree ? (
        <div className="flex flex-col gap-1 rounded-sm bg-ground p-4 text-sm leading-[1.6]">
          <strong>{t.fullA}</strong>
          <span className="text-ink-muted">{t.fullB}</span>
        </div>
      ) : null}
      {date && slots.status === "error" ? <RetryNotice message={t.loadError} retryLabel={t.retry} onRetry={onRetry} /> : null}
    </div>
  );
}

type DateTimeStepProps = SlotPickerProps & {
  lang: Locale;
  headingRef: Ref<HTMLHeadingElement>;
  schedule: Schedule;
  today: DateKey;
  month: DateKey;
  onMonth: (month: DateKey) => void;
  onDate: (date: DateKey) => void;
};

export function DateTimeStep({ lang, headingRef, schedule, today, month, onMonth, onDate, ...picker }: DateTimeStepProps) {
  const { t, date } = picker;

  return (
    <Panel title={t.s2} headingRef={headingRef}>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <DatePicker
            lang={lang}
            month={month}
            onMonthChange={onMonth}
            value={date}
            onChange={onDate}
            today={today}
            min={today}
            max={schedule.bookableUntil}
            isDisabled={(day) => !schedule.hours[isoWeekday(day) - 1]?.open || schedule.blocked.some((b) => b.date === day)}
            labels={{ prev: t.prevM, next: t.nextM, unavailable: t.closed }}
          />
          <span className="text-[13px] leading-normal text-ink-muted">{t.tz}</span>
        </div>
        <SlotPicker {...picker} />
      </div>
    </Panel>
  );
}
