import type { Ref } from "react";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { api, type Appointment } from "@/lib/api";
import { clinicTimeZone } from "@/data/clinic";
import { formatLongDate, fromMinutes, toMinutes } from "@/lib/dates";
import { formatEur } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import type { BookingCopy } from "@/data/booking";
import { DetailList, StepHeading, type DetailEntry } from "./parts";

function googleCalendarUrl(appointment: Appointment, title: string) {
  const day = appointment.date.replaceAll("-", "");
  const start = appointment.time.replace(":", "");
  const end = fromMinutes(toMinutes(appointment.time) + appointment.minutes).replace(":", "");
  const query = new URLSearchParams({
    action: "TEMPLATE",
    text: `Veprim Tigani Physiotherapy: ${title}`,
    dates: `${day}T${start}00/${day}T${end}00`,
    ctz: clinicTimeZone,
    location: "Veprim Tigani Physiotherapy, Pejë",
  });
  return `https://calendar.google.com/calendar/render?${query}`;
}

type ConfirmationProps = {
  t: BookingCopy;
  lang: Locale;
  headingRef: Ref<HTMLHeadingElement>;
  confirmed: Appointment;
  /** The booked service's name, or "" if it can no longer be found. */
  serviceName: string;
};

export function Confirmation({ t, lang, headingRef, confirmed, serviceName }: ConfirmationProps) {
  const entries: DetailEntry[] = [
    [t.ref, confirmed.id],
    [t.service, serviceName],
    [t.when, `${formatLongDate(confirmed.date, lang)} · ${confirmed.time}`],
    [t.paid, formatEur(confirmed.priceEur, lang)],
  ];

  return (
    <div className="flex animate-rise flex-col items-start gap-5">
      <span aria-hidden="true" className="flex size-14 items-center justify-center rounded-full bg-confirmed text-brand">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>
      <StepHeading headingRef={headingRef} display>
        {t.doneA}
      </StepHeading>
      <p className="type-body text-ink-muted">{t.doneB}</p>
      <DetailList entries={entries} className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-x-8 self-stretch" />
      <div className="flex flex-wrap gap-3">
        <a href={googleCalendarUrl(confirmed, serviceName)} target="_blank" rel="noopener noreferrer" className={buttonClass()}>
          {t.gcal}
        </a>
        <ButtonLink href={`/${lang}/`} variant="secondary">
          {t.home}
        </ButtonLink>
      </div>
      {api.mode === "demo" ? <Notice tone="demo">{t.doneNoteDemo}</Notice> : null}
    </div>
  );
}
