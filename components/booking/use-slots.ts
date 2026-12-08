import { useRef, useState } from "react";
import { api } from "@/lib/api";
import type { DateKey } from "@/lib/dates";
import type { SlotState } from "./types";

/** The times for one service on one day. Only the latest request's answer is kept. */
export function useSlots() {
  const [slots, setSlots] = useState<SlotState>({ status: "idle" });
  const slotRequest = useRef(0);

  async function fetchSlots(forService: string, forDate: DateKey) {
    const request = ++slotRequest.current;
    setSlots({ status: "loading" });
    try {
      const result = await api.getSlots(forService, forDate);
      if (request === slotRequest.current) setSlots({ status: "ready", slots: result });
    } catch {
      if (request === slotRequest.current) setSlots({ status: "error" });
    }
  }

  return { slots, fetchSlots };
}
