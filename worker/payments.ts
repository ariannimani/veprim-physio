import type { Env } from "./http";

/*
 * Payment providers plug in here.
 *
 * The rule every provider must keep: an appointment is confirmed only by
 * `recordPayment` in store/payments.ts, called after THIS server has verified the
 * outcome with the provider (a signed notification or a server-to-server
 * status check). The address the patient's browser returns to after paying
 * is never treated as proof of anything.
 */

export type PaymentStart =
  | { provider: "mock" }
  /** Send the patient's browser to the provider's hosted payment page. */
  | { provider: "redirect"; url: string };

export type PaymentProvider = {
  id: string;
  /** Begins a payment for a pending appointment. */
  start(input: { reference: string; amountEur: number; lang: string; origin: string }): Promise<PaymentStart>;
};

/** Simulates the bank's answer. The site labels it as a demo wherever it appears. */
const mock: PaymentProvider = {
  id: "mock",
  async start() {
    return { provider: "mock" };
  },
};

/*
 * TEB Virtual POS is deliberately NOT implemented.
 *
 * Its endpoints, request fields, signature scheme and credentials must come
 * from TEB's official merchant integration documentation. Nothing about them
 * is guessed here. When the documentation arrives, add a provider that:
 *   1. `start`: creates the payment with TEB from this server and returns
 *      `{ provider: "redirect", url }` for TEB's hosted page;
 *   2. exposes a notification route that verifies TEB's signature (secret
 *      held with `wrangler secret put`, never in the repository) and then
 *      calls `recordPayment` with TEB's transaction id as `providerRef`;
 *   3. has tests for success, decline, a repeated notification and a forged one.
 */

export function paymentProvider(env: Env): PaymentProvider {
  if (env.PAYMENT_PROVIDER === "mock") return mock;
  throw new Error(`Payment provider "${env.PAYMENT_PROVIDER}" is not implemented.`);
}
