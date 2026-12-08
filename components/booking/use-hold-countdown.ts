import { useEffect, useState } from "react";
import type { PendingBooking } from "@/lib/api";

/** Read in event handlers and timers only, never while rendering. */
const nowMs = () => Date.now();

/** Tracks how long a held slot has left while the patient is on the payment step. */
export function useHoldCountdown(onPaymentStep: boolean, pending: PendingBooking | null) {
  const [expired, setExpired] = useState(false);
  const [clock, setClock] = useState(0);

  // The countdown while a slot is held for payment.
  useEffect(() => {
    if (!onPaymentStep || !pending || expired) return;
    const timer = setInterval(() => {
      const now = nowMs();
      setClock(now);
      if (now >= pending.holdExpiresAt) setExpired(true);
    }, 1000);
    return () => clearInterval(timer);
  }, [onPaymentStep, pending, expired]);

  function startHold() {
    setClock(nowMs());
    setExpired(false);
  }

  const remaining = pending ? Math.max(0, pending.holdExpiresAt - clock) : 0;
  const countdown = `${String(Math.floor(remaining / 60000)).padStart(2, "0")}:${String(Math.floor(remaining / 1000) % 60).padStart(2, "0")}`;

  return { expired, setExpired, startHold, countdown };
}
