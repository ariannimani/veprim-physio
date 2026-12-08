"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Notice, RetryNotice } from "@/components/ui/notice";
import { clearPublicServices } from "@/components/site/use-public-services";
import { api, ApiError, type Appointment, type Doctor, type ServiceRecord } from "@/lib/api";
import type { Locale } from "@/lib/i18n";
import { formatShortDate } from "@/lib/dates";
import { AppointmentDialog, NewAppointmentDialog } from "../appointment-dialogs";
import { AdminCtx, type AdminContext } from "../context";
import { adminCopy, type AdminSection } from "@/data/admin";
import { AdminHeader } from "./header";
import { AdminNav } from "./navigation";
import { SignIn } from "./sign-in";
import { ShellSkeleton } from "../skeletons";

export function AdminShell({ lang, children }: { lang: Locale; children: ReactNode }) {
  const t = adminCopy(lang);
  const segments = (usePathname() ?? "").split("/").filter(Boolean);
  const section = (segments[2] ?? "") as AdminSection;

  const [auth, setAuth] = useState<"checking" | "out" | "in" | "error">("checking");
  const [authAttempt, setAuthAttempt] = useState(0);
  const [services, setServices] = useState<ServiceRecord[] | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [servicesFailed, setServicesFailed] = useState(false);
  const [servicesVersion, setServicesVersion] = useState(0);
  const [version, setVersion] = useState(0);
  const [signOutFailed, setSignOutFailed] = useState(false);
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [creating, setCreating] = useState<{ date?: string; doctorId?: string } | null>(null);
  const [justSaved, setJustSaved] = useState<Appointment | null>(null);
  const [savedNote, setSavedNote] = useState<Appointment | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  function announceSaved(appointment: Appointment) {
    timers.current.forEach(clearTimeout);
    setJustSaved(appointment);
    setSavedNote(appointment);
    timers.current = [setTimeout(() => setJustSaved(null), 3000), setTimeout(() => setSavedNote(null), 5000)];
  }

  useEffect(() => {
    let current = true;
    api.isSignedIn().then(
      (signedIn) => current && setAuth(signedIn ? "in" : "out"),
      // The server could not be reached: say so, instead of a placeholder that never ends.
      () => current && setAuth("error"),
    );
    return () => {
      current = false;
    };
  }, [authAttempt]);

  useEffect(() => {
    if (auth !== "in") return;
    let current = true;
    // Services and doctors name what the diary shows, so both arrive before it is drawn.
    Promise.all([api.listAllServices(), api.listDoctors()]).then(
      ([list, doctorList]) => {
        if (!current) return;
        setServices(list);
        setDoctors(doctorList);
        setServicesFailed(false);
      },
      (error: unknown) => {
        if (!current) return;
        // Only "not signed in" leads back to the sign-in screen; a lost connection does not end the session.
        if (error instanceof ApiError && error.code === "unauthorised") setAuth("out");
        else setServicesFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, [auth, servicesVersion]);

  function sessionEnded() {
    setSelected(null);
    setCreating(null);
    setAuth("out");
  }

  const context: AdminContext = {
    lang,
    t,
    services: services ?? [],
    servicesReady: services !== null,
    doctors,
    version,
    changed: () => setVersion((n) => n + 1),
    servicesChanged: () => {
      setServicesVersion((n) => n + 1);
      // The public pages keep the list for a short while; they must not show the old one.
      clearPublicServices();
    },
    sessionEnded,
    openAppointment: setSelected,
    openNewAppointment: (date, doctorId) => setCreating({ date, doctorId }),
    justSaved,
  };

  if (auth === "checking") return <ShellSkeleton label={t.loading} />;
  if (auth === "out") return <SignIn lang={lang} t={t} onSignedIn={() => setAuth("in")} />;

  // Nothing can be shown without the session check and the first list of services. A later refresh that fails keeps the list already on screen.
  if (auth === "error" || (services === null && servicesFailed)) {
    return (
      <main className="flex flex-1 items-center justify-center p-4">
        <RetryNotice
          className="w-full max-w-110"
          message={t.loadError}
          retryLabel={t.retry}
          onRetry={() => {
            if (auth === "error") {
              setAuth("checking");
              setAuthAttempt((n) => n + 1);
            } else {
              setServicesFailed(false);
              setServicesVersion((n) => n + 1);
            }
          }}
        />
      </main>
    );
  }

  async function signOut() {
    setSignOutFailed(false);
    try {
      await api.signOut();
    } catch {
      // Still signed in on the server: stay in the dashboard and say so.
      setSignOutFailed(true);
      return;
    }
    sessionEnded();
  }

  return (
    <AdminCtx.Provider value={context}>
      <div className="flex flex-1 flex-col md:flex-row">
        <AdminNav lang={lang} t={t} section={section} onSignOut={signOut} />

        <div className="flex min-w-0 flex-1 flex-col">
          <AdminHeader lang={lang} t={t} section={section} path={segments.slice(1).join("/")} onAdd={() => setCreating({})} />
          <main className="flex min-w-0 flex-1 flex-col gap-5 p-4 sm:p-8">
            {signOutFailed ? <Notice tone="error">{t.signOutError}</Notice> : null}
            {children}
          </main>
        </div>
      </div>

      {selected ? <AppointmentDialog key={selected.id} appointment={selected} onClose={() => setSelected(null)} /> : null}
      {creating ? (
        <NewAppointmentDialog
          initialDate={creating.date}
          initialDoctorId={creating.doctorId}
          onClose={() => setCreating(null)}
          onCreated={(appointment) => {
            setCreating(null);
            announceSaved(appointment);
          }}
        />
      ) : null}
      {/* The live region stays in the page so screen readers announce the note when it appears. */}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-end px-4 sm:right-4">
        {savedNote ? (
          <div className="pointer-events-auto flex animate-rise items-center gap-3 rounded-md bg-brand py-3 pr-2 pl-4 text-[15px] text-on-brand shadow-float">
            <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-pill bg-accent text-sm font-bold text-on-accent">
              ✓
            </span>
            <span>
              <strong>{t.savedAppt}</strong>
              <span className="block text-[13px] text-on-brand-muted">
                {savedNote.patient.name} · {formatShortDate(savedNote.date, lang)} · {savedNote.time}
              </span>
            </span>
            <button type="button" onClick={() => setSavedNote(null)} aria-label={t.close} className="flex size-11 items-center justify-center rounded-sm text-lg hover:bg-brand-deep">
              ×
            </button>
          </div>
        ) : null}
      </div>
    </AdminCtx.Provider>
  );
}
