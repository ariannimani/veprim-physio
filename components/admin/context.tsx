"use client";

import { createContext, useContext } from "react";
import type { Appointment, ServiceRecord } from "@/lib/api";
import type { Locale } from "@/lib/i18n";
import type { AdminCopy } from "@/data/admin";

export type AdminContext = {
  lang: Locale;
  t: AdminCopy;
  /** Every service, including inactive ones, for naming old appointments. */
  services: ServiceRecord[];
  /** Increases after every change, so open views know to reload. */
  version: number;
  changed: () => void;
  openAppointment: (appointment: Appointment) => void;
  openNewAppointment: (date?: string) => void;
};

export const AdminCtx = createContext<AdminContext | null>(null);

export function useAdmin() {
  const value = useContext(AdminCtx);
  if (!value) throw new Error("useAdmin must be used inside the admin shell");
  return value;
}
