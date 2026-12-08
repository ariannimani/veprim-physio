import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { api, ApiError, type Appointment, type PendingBooking } from "@/lib/api";
import type { DateKey } from "@/lib/dates";
import type { Locale } from "@/lib/i18n";
import { bookingCopy } from "@/data/booking";
import { invalidPatientFields, type PatientDetails } from "./patient";
import type { Loaded, MockOutcome, Step } from "./types";
import { useHoldCountdown } from "./use-hold-countdown";
import { useSlots } from "./use-slots";

/** Everything the patient has chosen so far, and the moves between the steps. */
export function useBookingFlow(lang: Locale, loaded: Loaded | null) {
  const t = bookingCopy[lang];
  const preselected = useSearchParams().get("service");

  const [step, setStep] = useState<Step>(1);
  const [picked, setPicked] = useState<string | null>(null);
  const [month, setMonth] = useState<DateKey | null>(null);
  const [date, setDate] = useState<DateKey | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [patient, setPatient] = useState<PatientDetails>({ name: "", email: "", phone: "" });
  const [triedDetails, setTriedDetails] = useState(false);
  const [consent, setConsent] = useState(false);
  const [triedConsent, setTriedConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingBooking | null>(null);
  const [outcome, setOutcome] = useState<MockOutcome>("success");
  const [declined, setDeclined] = useState(false);
  const [confirmed, setConfirmed] = useState<Appointment | null>(null);
  const { slots, fetchSlots } = useSlots();
  const { expired, setExpired, startHold, countdown } = useHoldCountdown(step === 5, pending);

  const serviceId = picked ?? (loaded?.services.some((s) => s.id === preselected) ? preselected : null);
  const service = loaded?.services.find((s) => s.id === serviceId) ?? null;

  function pickService(id: string) {
    setPicked(id);
    setTime(null);
    // Slots depend on the service's duration, so a date chosen earlier is checked again.
    if (date) void fetchSlots(id, date);
  }

  function pickDate(next: DateKey) {
    setDate(next);
    setTime(null);
    setNotice(null);
    if (serviceId) void fetchSlots(serviceId, next);
  }

  function retrySlots() {
    if (serviceId && date) void fetchSlots(serviceId, date);
  }

  function errorText(error: unknown) {
    if (error instanceof ApiError && error.code === "rate_limited") return t.rateLimited;
    return t.genericError;
  }

  async function reserve() {
    if (!service || !date || !time) return;
    setBusy(true);
    setNotice(null);
    try {
      const booking = await api.createBooking({ serviceId: service.id, date, time, patient, lang });
      setPending(booking);
      startHold();
      setDeclined(false);
      setStep(5);
    } catch (error) {
      if (error instanceof ApiError && (error.code === "slot_taken" || error.code === "closed")) {
        setTime(null);
        setNotice(t.slotTaken);
        setStep(2);
        void fetchSlots(service.id, date);
      } else {
        setNotice(errorText(error));
      }
    } finally {
      setBusy(false);
    }
  }

  async function pay() {
    if (!pending) return;
    if (pending.payment.provider === "redirect") {
      // The bank's page takes over. Confirmation comes from the server afterwards, never from the return URL.
      window.location.assign(pending.payment.url);
      return;
    }
    setBusy(true);
    setDeclined(false);
    setNotice(null);
    try {
      setConfirmed(await api.completeMockPayment(pending.id, pending.token, outcome));
      setPending(null);
      setStep(6);
    } catch (error) {
      if (error instanceof ApiError && error.code === "payment_declined") setDeclined(true);
      else if (error instanceof ApiError && error.code === "expired") setExpired(true);
      else setNotice(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  function next() {
    setNotice(null);
    if (step === 1 && service) setStep(2);
    else if (step === 2 && date && time) setStep(3);
    else if (step === 3) {
      const invalid = invalidPatientFields(patient);
      if (!invalid.name && !invalid.email && !invalid.phone) {
        setTriedDetails(false);
        setStep(4);
      } else setTriedDetails(true);
    } else if (step === 4) {
      if (consent) {
        setTriedConsent(false);
        void reserve();
      } else setTriedConsent(true);
    }
  }

  function back() {
    setNotice(null);
    if (step === 5 && pending) {
      // Leaving the payment step gives the slot back straight away.
      void api.abandonBooking(pending.id, pending.token).catch(() => undefined);
      setPending(null);
    }
    if (step > 1 && step < 6) setStep((step - 1) as Step);
  }

  function chooseAgain() {
    setPending(null);
    setExpired(false);
    setTime(null);
    setStep(2);
    if (service && date) void fetchSlots(service.id, date);
  }

  return {
    step, serviceId, service, month, date, time, slots, patient, triedDetails, consent, triedConsent,
    busy, notice, pending, outcome, declined, expired, countdown, confirmed,
    setMonth, setTime, setPatient, setConsent, setOutcome,
    pickService, pickDate, retrySlots, next, back, pay, chooseAgain,
  };
}
