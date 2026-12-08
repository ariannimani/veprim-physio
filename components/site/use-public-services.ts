import { useEffect, useState } from "react";
import { launchServices, type Service } from "@/data/services";
import { api } from "@/lib/api";
import { toPublicServices } from "@/lib/booking/public-services";

/** How long the public pages reuse one answer before asking the booking API again. */
const FRESH_MS = 60_000;

type Loaded = { services: Service[]; live: boolean };

/*
 * The services on the public pages always come from the booking API: the ones
 * saved in the dashboard, with their current names, durations and prices.
 * Nothing about them is in the built HTML, so a page never shows a service
 * that was renamed or switched off.
 *
 * The home page and the services page show the same list. It is kept here, in
 * the browser tab's memory, for a minute: going from one page to the other
 * shows it at once and sends no second request. The booking flow does not use
 * this; it always asks for the current services and prices.
 */
let cached: Loaded | null = null;
let pending: Promise<Loaded> | null = null;

function loadPublicServices() {
  pending ??= api.listServices().then(
    (records) => {
      cached = { services: toPublicServices(records), live: true };
      setTimeout(clearPublicServices, FRESH_MS);
      return cached;
    },
    () => {
      // Not kept: the next page tries again. Meanwhile the clinic's own list stands in, without prices or durations.
      pending = null;
      return { services: launchServices, live: false };
    },
  );
  return pending;
}

/** Forgets the kept list, e.g. after staff change a service in the dashboard. */
export function clearPublicServices() {
  cached = null;
  pending = null;
}

/**
 * The services to show on the public pages: null until the booking API
 * answers (show placeholders). `live` is false only when it could not be
 * reached; then show names and descriptions, but not prices or durations.
 */
export function usePublicServices(): Loaded | null {
  const [loaded, setLoaded] = useState(cached);

  // Asks the booking API, which is outside React, unless a recent answer is already on screen.
  useEffect(() => {
    if (loaded) return;
    let current = true;
    void loadPublicServices().then((result) => current && setLoaded(result));
    return () => {
      current = false;
    };
  }, [loaded]);

  return loaded;
}
