"use client";

import { useRef } from "react";
import { useFocusOnChange } from "@/hooks/use-focus-on-change";
import { Notice, RetryNotice } from "@/components/ui/notice";
import { Stepper } from "@/components/ui/stepper";
import { api } from "@/lib/api";
import { formatLongDate } from "@/lib/dates";
import { formatEur, formatMinutes } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { Confirmation } from "./confirmation";
import { bookingCopy } from "@/data/booking";
import { DateTimeStep } from "./date-time-step";
import { DetailsStep } from "./details-step";
import { BookingSkeleton } from "./booking-skeleton";
import { StepActions, type DetailEntry } from "./parts";
import { HoldExpired, PaymentStep } from "./payment-step";
import { ReviewStep } from "./review-step";
import { ServiceStep } from "./service-step";
import { BookingSummary } from "./summary";
import { useBookingData } from "./use-booking-data";
import { useBookingFlow } from "./use-booking-flow";

export function BookingFlow({ lang }: { lang: Locale }) {
  const t = bookingCopy[lang];
  const { data, retry } = useBookingData();
  const loaded = typeof data === "object" ? data : null;
  const flow = useBookingFlow(lang, loaded);
  const heading = useFocusOnChange<HTMLHeadingElement>(`${flow.step}-${flow.expired}`);

  const card = useRef<HTMLElement>(null);

  function next() {
    flow.next();
    // If the step refused to move on, go to the first thing to fix: it may be out of view under the button bar.
    requestAnimationFrame(() => {
      const problem = card.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      if (!problem) return;
      problem.focus({ preventScroll: true });
      problem.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  }

  if (data === "loading") {
    return <BookingSkeleton label={t.loading} />;
  }

  if (!loaded) {
    return <RetryNotice message={t.loadError} retryLabel={t.retry} onRetry={retry} />;
  }

  const { step, service, date, time, patient, busy, expired, confirmed } = flow;
  const { schedule, today } = loaded;
  const serviceName = service?.name[lang] ?? "";
  const dateLabel = date ? formatLongDate(date, lang) : t.none;
  const total = service ? formatEur(service.priceEur, lang) : "—";
  const review: DetailEntry[] = [
    [t.service, serviceName],
    // A service with no duration set shows no duration line.
    ...(service?.minutes == null ? [] : ([[t.duration, formatMinutes(service.minutes)]] as DetailEntry[])),
    [t.date, dateLabel],
    [t.time, time ?? ""],
    [t.patient, patient.name],
    ["Email", patient.email],
    [t.phone, patient.phone],
    [t.total, total],
  ];

  return (
    <div className="flex flex-col gap-8">
      {api.mode === "demo" ? (
        <Notice tone="demo" title={t.demoTitle}>
          {t.demoBody}
        </Notice>
      ) : null}

      <Stepper label={t.progress} steps={t.steps} current={step - 1} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* On wide screens the card keeps a minimum height, so its foot and the buttons there do not move between steps. */}
        <section ref={card} aria-live="polite" className="flex min-w-0 flex-col gap-6 rounded-lg bg-surface p-[clamp(1.25rem,3vw,2.5rem)] lg:min-h-168">
          {flow.notice ? <Notice tone="error">{flow.notice}</Notice> : null}

          {step === 1 ? <ServiceStep t={t} lang={lang} headingRef={heading} services={loaded.services} serviceId={flow.serviceId} onPick={flow.pickService} /> : null}

          {step === 2 ? (
            <DateTimeStep
              t={t}
              lang={lang}
              headingRef={heading}
              schedule={schedule}
              today={today}
              month={flow.month ?? date ?? today}
              onMonth={flow.setMonth}
              date={date}
              dateLabel={dateLabel}
              onDate={flow.pickDate}
              slots={flow.slots}
              time={time}
              onTime={flow.setTime}
              onRetry={flow.retrySlots}
            />
          ) : null}

          {step === 3 ? <DetailsStep t={t} headingRef={heading} patient={patient} onPatient={flow.setPatient} tried={flow.triedDetails} /> : null}

          {step === 4 ? <ReviewStep t={t} lang={lang} headingRef={heading} entries={review} consent={flow.consent} onConsent={flow.setConsent} tried={flow.triedConsent} /> : null}

          {step === 5 && !expired ? (
            <PaymentStep
              t={t}
              headingRef={heading}
              provider={flow.pending?.payment.provider}
              countdown={flow.countdown}
              total={total}
              declined={flow.declined}
              outcome={flow.outcome}
              onOutcome={flow.setOutcome}
              busy={busy}
              onBack={flow.back}
              onPay={flow.pay}
            />
          ) : null}

          {step === 5 && expired ? <HoldExpired t={t} headingRef={heading} onChooseAgain={flow.chooseAgain} /> : null}

          {step === 6 && confirmed ? <Confirmation t={t} lang={lang} headingRef={heading} confirmed={confirmed} serviceName={serviceName} /> : null}

          {step <= 4 ? (
            <StepActions
              backLabel={t.back}
              onBack={flow.back}
              backDisabled={step === 1 || busy}
              nextLabel={busy ? t.reserving : step === 4 ? t.toPay : t.next}
              onNext={next}
              nextDisabled={busy || (step === 1 && !service) || (step === 2 && !(date && time))}
              busy={busy}
            />
          ) : null}
        </section>

        <BookingSummary t={t} lang={lang} service={service} dateLabel={dateLabel} time={time} total={total} hideWhenNarrow={step === 6} />
      </div>
    </div>
  );
}
