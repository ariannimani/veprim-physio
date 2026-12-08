import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { clinicNow } from "@/lib/dates";
import type { Loaded } from "./types";

/** The bookable services and opening hours, with a way to try again after a failed load. */
export function useBookingData() {
  const [data, setData] = useState<Loaded | "loading" | "error">("loading");

  const loadData = useCallback(async () => {
    try {
      const [services, schedule] = await Promise.all([api.listServices(), api.getSchedule()]);
      setData({ services, schedule, today: clinicNow().date });
    } catch {
      setData("error");
    }
  }, []);

  useEffect(() => {
    // Fetches the bookable services and opening hours once, after the static page has loaded.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set only after the request resolves
    void loadData();
  }, [loadData]);

  function retry() {
    setData("loading");
    void loadData();
  }

  return { data, retry };
}
