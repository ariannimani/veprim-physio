"use client";

import { createContext, useContext } from "react";
import { useLoad } from "@/hooks/use-load";
import { ApiError, type Appointment, type Doctor, type ServiceRecord } from "@/lib/api";
import type { Locale } from "@/lib/i18n";
import type { AdminCopy } from "@/data/admin";

export type AdminContext = {
  lang: Locale;
  t: AdminCopy;
  /** Every service, including inactive ones, for naming old appointments. */
  services: ServiceRecord[];
  /** False until the first lists of services and doctors have arrived. */
  servicesReady: boolean;
  /** Every doctor, inactive ones too, the main doctor first. */
  doctors: Doctor[];
  /** Increases after every change, so open views know to reload. */
  version: number;
  changed: () => void;
  /** Call after adding or editing a service or a doctor: reloads both lists. */
  servicesChanged: () => void;
  /** Call when the server says the staff session is over: returns to the sign-in screen. */
  sessionEnded: () => void;
  openAppointment: (appointment: Appointment) => void;
  /** Opens the new-appointment form, on a day and with a doctor when given. */
  openNewAppointment: (date?: string, doctorId?: string) => void;
  /** The appointment just saved, for three seconds: views make it blink. */
  justSaved: Appointment | null;
};

export const AdminCtx = createContext<AdminContext | null>(null);

export function useAdmin() {
  const value = useContext(AdminCtx);
  if (!value) throw new Error("useAdmin must be used inside the admin shell");
  return value;
}

/**
 * `useLoad` for dashboard views. When the answer is "not signed in" (the
 * session ran out while the dashboard was open), it returns to the sign-in
 * screen instead of offering a retry that can never work.
 */
export function useAdminLoad<T>(loader: () => Promise<T>, deps: unknown[]) {
  const { sessionEnded } = useAdmin();
  return useLoad(loader, deps, (error) => {
    if (error instanceof ApiError && error.code === "unauthorised") sessionEnded();
  });
}
