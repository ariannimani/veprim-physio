"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { api, type Appointment, type ServiceRecord } from "@/lib/api";
import type { Locale } from "@/lib/i18n";
import { AppointmentDialog, NewAppointmentDialog } from "../appointment-dialogs";
import { AdminCtx, type AdminContext } from "../context";
import { adminCopy, type AdminSection } from "@/data/admin";
import { AdminHeader } from "./header";
import { AdminNav } from "./navigation";
import { SignIn } from "./sign-in";

export function AdminShell({ lang, children }: { lang: Locale; children: ReactNode }) {
  const t = adminCopy(lang);
  const segments = (usePathname() ?? "").split("/").filter(Boolean);
  const section = (segments[2] ?? "") as AdminSection;

  const [auth, setAuth] = useState<"checking" | "out" | "in">("checking");
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [version, setVersion] = useState(0);
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [creating, setCreating] = useState<{ date?: string } | null>(null);

  useEffect(() => {
    let current = true;
    api.isSignedIn().then((signedIn) => current && setAuth(signedIn ? "in" : "out"));
    return () => {
      current = false;
    };
  }, []);

  useEffect(() => {
    if (auth !== "in") return;
    let current = true;
    api.listAllServices().then(
      (list) => current && setServices(list),
      () => current && setAuth("out"),
    );
    return () => {
      current = false;
    };
  }, [auth, version]);

  const context: AdminContext = {
    lang,
    t,
    services,
    version,
    changed: () => setVersion((n) => n + 1),
    openAppointment: setSelected,
    openNewAppointment: (date) => setCreating({ date }),
  };

  if (auth === "checking") return <div role="status" aria-label={t.loading} className="flex-1" />;
  if (auth === "out") return <SignIn lang={lang} t={t} onSignedIn={() => setAuth("in")} />;

  async function signOut() {
    await api.signOut();
    setSelected(null);
    setAuth("out");
  }

  return (
    <AdminCtx.Provider value={context}>
      <div className="flex flex-1 flex-col md:flex-row">
        <AdminNav lang={lang} t={t} section={section} onSignOut={signOut} />

        <div className="flex min-w-0 flex-1 flex-col">
          <AdminHeader lang={lang} t={t} section={section} path={segments.slice(1).join("/")} onAdd={() => setCreating({})} />
          <main className="flex min-w-0 flex-1 flex-col gap-5 p-4 sm:p-8">{children}</main>
        </div>
      </div>

      {selected ? <AppointmentDialog key={selected.id} appointment={selected} onClose={() => setSelected(null)} /> : null}
      {creating ? (
        <NewAppointmentDialog
          initialDate={creating.date}
          onClose={() => setCreating(null)}
          onCreated={(appointment) => {
            setCreating(null);
            setSelected(appointment);
          }}
        />
      ) : null}
    </AdminCtx.Provider>
  );
}
