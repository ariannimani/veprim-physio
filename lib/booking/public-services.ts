import type { Service } from "../../data/services";
import type { ServiceRecord } from "../api/types";

/** The services the public pages show: the bookable ones, as saved in the dashboard. */
export function toPublicServices(records: ServiceRecord[]): Service[] {
  return records.filter((record) => record.active);
}
