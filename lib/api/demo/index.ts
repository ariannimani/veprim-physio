import type { ClinicApi } from "../types";
import { appointmentsApi } from "./appointments";
import { publicApi } from "./public";
import { sessionApi } from "./session";
import { settingsApi } from "./settings";

/*
 * Demo mode: a stand-in for the booking server that keeps its data in this
 * browser's localStorage. It exists so the whole site can be tried before the
 * server is deployed. Nothing here is sent anywhere, and nothing here is
 * proof of a real booking or payment.
 *
 * It follows the same rules the server must follow: slots are computed from
 * hours, blocked dates and existing appointments; a new online booking is
 * pending and holds its slot for a limited time; it becomes confirmed only
 * through the payment step.
 */
export const demoApi: ClinicApi = {
  mode: "demo",
  ...publicApi,
  ...sessionApi,
  ...appointmentsApi,
  ...settingsApi,
};
