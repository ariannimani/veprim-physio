"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { addDays, addMonths, daysInMonth, formatLongDate, formatMonth, formatShortDate, mondayOf, parseKey, toKey, type DateKey } from "@/lib/dates";
import { useAdmin, useAdminLoad } from "../context";
import { Loadable, Panel, Segmented } from "../parts";
import { useToday } from "@/hooks/use-today";
import { visibleWeek, type View } from "./helpers";
import { MonthGrid } from "./month-grid";
import { Timeline } from "./timeline";
import { SkeletonGroup } from "@/components/ui/skeleton";
import { CalendarSkeleton } from "../skeletons";

function range(view: View, anchor: DateKey): { from: DateKey; to: DateKey } {
  if (view === "day") return { from: anchor, to: anchor };
  if (view === "week") return { from: mondayOf(anchor), to: addDays(mondayOf(anchor), 6) };
  const { year, month } = parseKey(anchor);
  return { from: toKey(year, month, 1), to: toKey(year, month, daysInMonth(year, month)) };
}

export function CalendarSection() {
  const { t, lang, version, openAppointment, openNewAppointment, justSaved } = useAdmin();
  const today = useToday();
  // Phones start on the day view: a week of columns does not fit.
  const [view, setView] = useState<View>(() => (typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches ? "day" : "week"));
  const [anchor, setAnchor] = useState<DateKey>(today);
  // A new appointment saved for a date outside the shown range: go to that date, so it can blink there.
  const [seenSaved, setSeenSaved] = useState(justSaved);
  if (justSaved !== seenSaved) {
    setSeenSaved(justSaved);
    const shownNow = range(view, anchor);
    if (justSaved && (justSaved.date < shownNow.from || justSaved.date > shownNow.to)) setAnchor(justSaved.date);
  }
  const { from, to } = range(view, anchor);

  // Two independent loads that start together. Opening hours do not depend on the dates shown, so moving to another week asks only for appointments.
  const schedule = useAdminLoad(() => api.getSchedule(), [version]);
  const shown = useAdminLoad(
    async () => ({ appointments: (await api.listAppointments({ from, to })).filter((a) => a.status !== "cancelled"), from, to }),
    [from, to, version],
  );
  const state = {
    data: schedule.data && shown.data ? { ...shown.data, schedule: schedule.data } : undefined,
    error: schedule.error || shown.error,
    retry: () => {
      if (schedule.error) schedule.retry();
      if (shown.error) shown.retry();
    },
  };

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

      <Loadable state={state} skeleton={<CalendarSkeleton />}>
        {(data) =>
          // While a new range loads, the previous range's data is still held: wait for the match.
          data.from !== from || data.to !== to ? (
            <SkeletonGroup label={t.loading}>
              <CalendarSkeleton />
            </SkeletonGroup>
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
