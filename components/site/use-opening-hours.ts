import { useEffect, useState } from "react";
import { openingHours } from "@/data/clinic";
import { api } from "@/lib/api";
import type { DayHours } from "@/lib/booking/slots";

/** How long the public pages reuse one answer before asking the booking API again. */
const FRESH_MS = 60_000;

/** The site's built-in week, used only when the booking API cannot be reached. Monday first. */
const builtIn: DayHours[] = [1, 2, 3, 4, 5, 6, 7].map((weekday) => {
  const day = openingHours[weekday];
  return day ? { open: true, from: day.open, to: day.close } : { open: false, from: "09:00", to: "17:00" };
});

/*
 * The opening hours shown on the public pages are the ones saved in the
 * dashboard, read from the booking API. Like service prices, they are not in
 * the built HTML, so nobody sees hours that have since changed. One answer is
 * kept in the tab's memory for a minute, shared by every block that shows it.
 */
let cached: DayHours[] | null = null;
let pending: Promise<DayHours[]> | null = null;

function loadOpeningHours() {
  pending ??= api.getSchedule().then(
    (schedule) => {
      cached = schedule.hours;
      setTimeout(clearOpeningHours, FRESH_MS);
      return schedule.hours;
    },
    () => {
      // Not kept: the next page tries again. Meanwhile the built-in week is better than nothing.
      pending = null;
      return builtIn;
    },
  );
  return pending;
}

/** Forgets the kept hours, e.g. after staff change them in the dashboard. */
export function clearOpeningHours() {
  cached = null;
  pending = null;
}

/** The clinic's week, Monday first, or null until the booking API answers. */
export function useOpeningHours(): DayHours[] | null {
  const [loaded, setLoaded] = useState(cached);

  // Asks the booking API, which is outside React, unless a recent answer is already on screen.
  useEffect(() => {
    if (loaded) return;
    let current = true;
    void loadOpeningHours().then((hours) => current && setLoaded(hours));
    return () => {
      current = false;
    };
  }, [loaded]);

  return loaded;
}
