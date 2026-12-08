"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { addDays, addMonths, daysInMonth, formatLongDate, formatMonth, formatShortDate, mondayOf, parseKey, toKey, type DateKey } from "@/lib/dates";
import { useLoad } from "@/hooks/use-load";
import { useAdmin } from "../context";
import { Loadable, Panel, Segmented } from "../parts";
import { useToday } from "@/hooks/use-today";
import { visibleWeek, type View } from "./helpers";
import { MonthGrid } from "./month-grid";
import { Timeline } from "./timeline";

function range(view: View, anchor: DateKey): { from: DateKey; to: DateKey } {
  if (view === "day") return { from: anchor, to: anchor };
  if (view === "week") return { from: mondayOf(anchor), to: addDays(mondayOf(anchor), 6) };
  const { year, month } = parseKey(anchor);
  return { from: toKey(year, month, 1), to: toKey(year, month, daysInMonth(year, month)) };
}

export function CalendarSection() {
  const { t, lang, version, openAppointment, openNewAppointment } = useAdmin();
  const today = useToday();
  // Phones start on the day view: a week of columns does not fit.
  const [view, setView] = useState<View>(() => (typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches ? "day" : "week"));
  const [anchor, setAnchor] = useState<DateKey>(today);
  const { from, to } = range(view, anchor);

  const state = useLoad(
    async () => {
      const [appointments, schedule] = await Promise.all([api.listAppointments({ from, to }), api.getSchedule()]);
      return { appointments: appointments.filter((a) => a.status !== "cancelled"), schedule, from, to };
    },
    [from, to, version],
  );

  const shift = (direction: 1 | -1) => setAnchor(view === "day" ? addDays(anchor, direction) : view === "week" ? addDays(anchor, 7 * direction) : addMonths(anchor, direction));
  const label = view === "month" ? formatMonth(anchor, lang) : view === "day" ? formatLongDate(anchor, lang) : `${formatShortDate(from, lang)} – ${formatShortDate(to, lang)} ${parseKey(to).year}`;

  return (
    <Panel className="animate-rise">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="quiet" size="sm" className="px-4 text-lg" aria-label={t.prev} onClick={() => shift(-1)}>
            ‹
          </Button>
          <Button variant="quiet" size="sm" onClick={() => setAnchor(today)}>
            {t.today}
          </Button>
          <Button variant="quiet" size="sm" className="px-4 text-lg" aria-label={t.next} onClick={() => shift(1)}>
            ›
          </Button>
          <strong aria-live="polite" className="ml-1 text-base first-letter:uppercase">
            {label}
          </strong>
        </div>
        <Segmented label={t.view} value={view} onChange={setView} options={[["day", t.views.day], ["week", t.views.week], ["month", t.views.month]]} />
      </div>

      <Loadable state={state}>
        {(data) =>
          // While a new range loads, the previous range's data is still held: wait for the match.
          data.from !== from || data.to !== to ? (
            <div role="status" aria-label={t.loading} className="h-80 animate-pulse rounded-md bg-surface-tint" />
          ) : view === "month" ? (
            <MonthGrid
              anchor={anchor}
              today={today}
              appointments={data.appointments}
              schedule={data.schedule}
              onOpenDay={(date) => {
                setAnchor(date);
                setView("day");
              }}
            />
          ) : (
            <Timeline
              dates={view === "day" ? [anchor] : visibleWeek(from, data.schedule, data.appointments)}
              today={today}
              appointments={data.appointments}
              schedule={data.schedule}
              onOpen={openAppointment}
              onAdd={openNewAppointment}
            />
          )
        }
      </Loadable>
    </Panel>
  );
}
