import { openingHours } from "@/data/clinic";
import { weekdayNames } from "@/data/dates";
import type { Locale } from "@/lib/i18n";

function OpeningHoursRow({ day, hours, closedLabel }: { day: string; hours: { open: string; close: string } | null; closedLabel: string }) {
  return (
    <tr className="border-t border-line">
      <th scope="row" className="py-3 text-left font-medium">
        {day}
      </th>
      <td className={hours ? "py-3 text-right font-semibold" : "py-3 text-right text-ink-muted"}>
        {hours ? `${hours.open} – ${hours.close}` : closedLabel}
      </td>
    </tr>
  );
}

/** The clinic's week, Monday first, one row per day. */
export function OpeningHoursTable({ lang, closedLabel }: { lang: Locale; closedLabel: string }) {
  return (
    <table className="w-full border-collapse text-[15px]">
      <tbody>
        {weekdayNames[lang].map((day, index) => (
          // `openingHours` is keyed by ISO weekday, where Monday is 1.
          <OpeningHoursRow key={day} day={day} hours={openingHours[index + 1]} closedLabel={closedLabel} />
        ))}
      </tbody>
    </table>
  );
}
