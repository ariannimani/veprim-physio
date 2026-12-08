import { BLOCK_MINUTES } from "../../booking/slots";
import { isDateKey, isTime } from "../../dates";
import { isIntegerBetween } from "../../validation";
import { ApiError, type ClinicApi } from "../types";
import { log, runStaff } from "./state";

type SettingsApi = Pick<ClinicApi, "listAllServices" | "updateService" | "setHours" | "addBlockedDate" | "removeBlockedDate" | "listAudit" | "listIntegrations">;

/** Staff settings (services, hours, blocked dates) and what the dashboard reports about itself. */
export const settingsApi: SettingsApi = {
  listAllServices: () => runStaff((state) => state.services),

  updateService: (id, patch) =>
    runStaff((state) => {
      const service = state.services.find((s) => s.id === id);
      if (!service) throw new ApiError("not_found");
      if (patch.minutes !== undefined) {
        if (!isIntegerBetween(patch.minutes, BLOCK_MINUTES, 240) || patch.minutes % BLOCK_MINUTES !== 0) throw new ApiError("invalid");
        service.minutes = patch.minutes;
      }
      if (patch.priceEur !== undefined) {
        if (!isIntegerBetween(patch.priceEur, 0, 1000)) throw new ApiError("invalid");
        service.priceEur = patch.priceEur;
      }
      if (patch.active !== undefined) service.active = patch.active;
      log(state, { sq: `Shërbimi u ndryshua: ${service.name.sq}`, en: `Service changed: ${service.name.en}` });
      return service;
    }),

  setHours: (hours) =>
    runStaff((state) => {
      if (hours.length !== 7 || hours.some((h) => !isTime(h.from) || !isTime(h.to) || (h.open && h.from >= h.to))) throw new ApiError("invalid");
      state.hours = hours;
      log(state, { sq: "Orari i punës u ndryshua", en: "Working hours changed" });
    }),

  addBlockedDate: (blocked) =>
    runStaff((state) => {
      if (!isDateKey(blocked.date)) throw new ApiError("invalid");
      state.blocked = [...state.blocked.filter((b) => b.date !== blocked.date), { date: blocked.date, reason: blocked.reason.trim().slice(0, 120) }].sort((a, b) =>
        a.date.localeCompare(b.date),
      );
      log(state, { sq: `Datë e bllokuar: ${blocked.date}`, en: `Blocked date: ${blocked.date}` });
    }),

  removeBlockedDate: (date) =>
    runStaff((state) => {
      state.blocked = state.blocked.filter((b) => b.date !== date);
      log(state, { sq: `Bllokimi u hoq: ${date}`, en: `Block removed: ${date}` });
    }),

  listAudit: () => runStaff((state) => state.audit),

  listIntegrations: () =>
    runStaff(() => [
      { id: "database", state: "not_connected" },
      { id: "auth", state: "not_connected" },
      { id: "calendar", state: "not_connected" },
      { id: "email", state: "not_connected" },
      { id: "payments", state: "mock" },
    ]),
};
