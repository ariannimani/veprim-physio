"use client";

import { cn } from "@/lib/cn";

export type TimeSlot = { time: string; available: boolean };

type TimeSlotsProps = {
  slots: readonly TimeSlot[];
  value: string | null;
  onChange: (time: string) => void;
  label: string;
  /** Appended to a taken slot's accessible name, e.g. "taken". */
  takenLabel: string;
  className?: string;
};

type SlotButtonProps = { slot: TimeSlot; pressed: boolean; takenLabel: string; onPick: (time: string) => void };

function SlotButton({ slot, pressed, takenLabel, onPick }: SlotButtonProps) {
  return (
    <button
      type="button"
      disabled={!slot.available}
      aria-pressed={pressed}
      aria-label={slot.available ? slot.time : `${slot.time}, ${takenLabel}`}
      onClick={() => onPick(slot.time)}
      className={cn(
        "h-12 rounded-sm border border-line-strong bg-surface text-[15px] font-bold text-ink transition-colors",
        "hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-on-brand",
        "disabled:cursor-not-allowed disabled:border-surface-tint disabled:bg-surface-tint disabled:text-ink-muted disabled:line-through",
      )}
    >
      {slot.time}
    </button>
  );
}

/** A grid of times for one day. Taken slots stay visible but cannot be picked. */
export function TimeSlots({ slots, value, onChange, label, takenLabel, className }: TimeSlotsProps) {
  return (
    <div role="group" aria-label={label} className={cn("grid grid-cols-3 gap-2", className)}>
      {slots.map((slot) => (
        <SlotButton key={slot.time} slot={slot} pressed={value === slot.time} takenLabel={takenLabel} onPick={onChange} />
      ))}
    </div>
  );
}
