import type { Schedule, ServiceRecord } from "@/lib/api";
import type { Slot } from "@/lib/booking/slots";
import type { DateKey } from "@/lib/dates";

export type Step = 1 | 2 | 3 | 4 | 5 | 6;
export type Loaded = { services: ServiceRecord[]; schedule: Schedule; today: DateKey };
export type SlotState = { status: "idle" } | { status: "loading" } | { status: "ready"; slots: Slot[] } | { status: "error" };
export type MockOutcome = "success" | "declined";
