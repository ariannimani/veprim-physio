import type { EmailMessage } from "./message";

/*
 * Email providers plug in here, chosen by EMAIL_PROVIDER:
 *   "none"   (default) sends nothing;
 *   "log"    writes the email to the Worker's log, for local development;
 *   "resend" sends through Resend. Needs EMAIL_FROM (an address on a domain
 *            verified in Resend) and the secret RESEND_API_KEY, set with
 *            `wrangler secret put RESEND_API_KEY`, never in the repository.
 */
/** The settings this file reads; the Worker's Env has them all. */
export type EmailSettings = { EMAIL_PROVIDER?: string; EMAIL_FROM?: string; RESEND_API_KEY?: string };

export type EmailProvider = { id: string; send(message: EmailMessage): Promise<void> };

const log: EmailProvider = {
  id: "log",
  async send(message) {
    console.log("email (not sent, EMAIL_PROVIDER=log)", JSON.stringify({ to: message.to, subject: message.subject, text: message.text }));
  },
};

function resend(apiKey: string, from: string): EmailProvider {
  return {
    id: "resend",
    async send(message) {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
        body: JSON.stringify({ from, to: [message.to], subject: message.subject, text: message.text, html: message.html }),
      });
      if (!response.ok) throw new Error(`Resend answered ${response.status}`);
    },
  };
}

/** The configured provider, or null when emails are off or not fully configured. */
export function emailProvider(env: EmailSettings): EmailProvider | null {
  if (env.EMAIL_PROVIDER === "log") return log;
  if (env.EMAIL_PROVIDER === "resend" && env.RESEND_API_KEY && env.EMAIL_FROM) return resend(env.RESEND_API_KEY, env.EMAIL_FROM);
  return null;
}
