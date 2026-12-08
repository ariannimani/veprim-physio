"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { weekdayNames } from "@/data/dates";
import { summariseHours } from "@/lib/booking/hours-summary";
import type { DayHours } from "@/lib/booking/slots";
import type { Locale } from "@/lib/i18n";
import { useOpeningHours } from "./use-opening-hours";

function OpeningHoursRow({ day, hours, closedLabel }: { day: string; hours: DayHours | null; closedLabel: string }) {
  return (
    <tr className="border-t border-line">
      <th scope="row" className="py-3 text-left font-medium">
        {day}
      </th>
      <td className={hours && !hours.open ? "py-3 text-right text-ink-muted" : "py-3 text-right font-semibold"}>
        {/* The times wait for the booking API: the hours saved in the dashboard, never an old copy. */}
        {hours === null ? <Skeleton className="ml-auto h-5 w-28" /> : hours.open ? `${hours.from} – ${hours.to}` : closedLabel}
      </td>
    </tr>
  );
}

/** The clinic's week, Monday first, one row per day, as saved in the dashboard. */
export function OpeningHoursTable({ lang, closedLabel }: { lang: Locale; closedLabel: string }) {
  const week = useOpeningHours();
  return (
    <table className="w-full border-collapse text-[15px]" aria-busy={week === null || undefined}>
      <tbody>
        {weekdayNames[lang].map((day, index) => (
          <OpeningHoursRow key={day} day={day} hours={week?.[index] ?? null} closedLabel={closedLabel} />
        ))}
      </tbody>
    </table>
  );
}

function HourLine({ children }: { children: string }) {
  return <span className="block">{children}</span>;
}

/** The week in a few lines, days with the same hours together: "E hënë – e premte · 09:00 – 19:00". */
export function OpeningHoursLines({ lang, closedLabel }: { lang: Locale; closedLabel: string }) {
  const week = useOpeningHours();
  if (!week) return <Skeleton className="h-[4.8em] w-56" />;
  const names = weekdayNames[lang];
  // In Albanian a weekday name is capitalised only at the start of the line.
  const later = (name: string) => (lang === "sq" ? name.charAt(0).toLowerCase() + name.slice(1) : name);
  return (
    <>
      {summariseHours(week).map(({ first, last, hours }) => {
        const days = first === last ? names[first] : `${names[first]} – ${later(names[last])}`;
        const line = `${days} · ${hours.open ? `${hours.from} – ${hours.to}` : closedLabel}`;
        return <HourLine key={first}>{line}</HourLine>;
      })}
    </>
  );
}
