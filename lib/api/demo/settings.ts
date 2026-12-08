import { parseDoctorInput, sortDoctors } from "../../booking/doctors";
import { PHOTO_MAX_BYTES, parseServiceInput, serviceId, sniffPhoto } from "../../booking/services";
import { isDateKey, isTime } from "../../dates";
import { ApiError, type ClinicApi } from "../types";
import { log, runStaff } from "./state";

type SettingsApi = Pick<ClinicApi, "listDoctors" | "createDoctor" | "updateDoctor" | "setMainDoctor" | "listAllServices" | "createService" | "updateService" | "uploadServicePhoto" | "removeServicePhoto" | "setHours" | "addBlockedDate" | "removeBlockedDate" | "listAudit" | "listIntegrations">;

/** Staff settings (services, hours, blocked dates) and what the dashboard reports about itself. */
export const settingsApi: SettingsApi = {
  listAllServices: () => runStaff((state) => state.services),

  createService: (raw) =>
    runStaff((state) => {
      const input = parseServiceInput(raw);
      if (!input) throw new ApiError("invalid");
      const service = { id: serviceId(input.name.en, state.services.map((s) => s.id)), photo: null, ...input };
      state.services.push(service);
      log(state, { sq: `Shërbim i ri: ${service.name.sq}`, en: `Service added: ${service.name.en}` });
      return service;
    }),

  updateService: (id, raw) =>
    runStaff((state) => {
      const service = state.services.find((s) => s.id === id);
      if (!service) throw new ApiError("not_found");
      const input = parseServiceInput(raw);
      if (!input) throw new ApiError("invalid");
      Object.assign(service, input);
      log(state, { sq: `Shërbimi u ndryshua: ${service.name.sq}`, en: `Service changed: ${service.name.en}` });
      return service;
    }),

  uploadServicePhoto: async (id, photo) => {
    // The demo keeps the photo in the browser, as a data address, next to the rest of its data.
    const bytes = new Uint8Array(await photo.arrayBuffer());
    const kind = bytes.byteLength <= PHOTO_MAX_BYTES ? sniffPhoto(bytes) : null;
    if (!kind) throw new ApiError("invalid");
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new ApiError("invalid"));
      reader.readAsDataURL(photo);
    });
    return runStaff((state) => {
      const service = state.services.find((s) => s.id === id);
      if (!service) throw new ApiError("not_found");
      service.photo = dataUrl;
      log(state, { sq: `Foto e re për shërbimin: ${service.name.sq}`, en: `New photo for service: ${service.name.en}` });
      return service;
    });
  },

  removeServicePhoto: (id) =>
    runStaff((state) => {
      const service = state.services.find((s) => s.id === id);
      if (!service) throw new ApiError("not_found");
      service.photo = null;
      log(state, { sq: `Foto u hoq nga shërbimi: ${service.name.sq}`, en: `Photo removed from service: ${service.name.en}` });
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

  listDoctors: () => runStaff((state) => sortDoctors(state.doctors)),

  createDoctor: (raw) =>
    runStaff((state) => {
      const input = parseDoctorInput(raw);
      if (!input) throw new ApiError("invalid");
      const doctor = { id: String(state.nextDoctorId++), ...input, main: false };
      state.doctors.push(doctor);
      log(state, { sq: `Mjeku u shtua: ${doctor.name}`, en: `Doctor added: ${doctor.name}` });
      return doctor;
    }),

  updateDoctor: (id, raw) =>
    runStaff((state) => {
      const input = parseDoctorInput(raw);
      const doctor = state.doctors.find((d) => d.id === id);
      if (!doctor) throw new ApiError("not_found");
      // Online bookings always need someone to go to.
      if (!input || (doctor.main && !input.active)) throw new ApiError("invalid");
      Object.assign(doctor, input);
      log(state, { sq: `Mjeku u ndryshua: ${doctor.name}`, en: `Doctor updated: ${doctor.name}` });
      return doctor;
    }),

  setMainDoctor: (id) =>
    runStaff((state) => {
      const doctor = state.doctors.find((d) => d.id === id);
      if (!doctor) throw new ApiError("not_found");
      if (!doctor.active) throw new ApiError("invalid");
      if (!doctor.main) {
        for (const d of state.doctors) d.main = d === doctor;
        log(state, { sq: `Rezervimet online shkojnë te: ${doctor.name}`, en: `Online bookings now go to: ${doctor.name}` });
      }
      return doctor;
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
