import { afterEach, describe, expect, it, vi } from "vitest";
import { buildEmail, type EmailDetails } from "../worker/email/message";
import { emailProvider } from "../worker/email/provider";

const details: EmailDetails = { kind: "confirmed", lang: "sq", to: "arta@shembull.com", name: "Arta Krasniqi", reference: "VT-12", serviceName: "Terapi manuale", date: "2026-12-09", time: "10:30", minutes: 45, priceEur: 30, origin: "https://example.com" };

describe("buildEmail", () => {
  it("writes the confirmation in Albanian with the booking details", () => {
    const email = buildEmail(details);
    expect(email.subject).toBe("Termini juaj është konfirmuar · VT-12");
    expect(email.text).toContain("Përshëndetje Arta Krasniqi,");
    expect(email.text).toContain("Data: E mërkurë, 9 dhjetor 2026");
    expect(email.text).toContain("Ora: 10:30 (Europe/Tirane)");
    expect(email.text).toContain("Çmimi: 30 €");
    expect(email.text).toContain("https://example.com/sq/legal/#cancellation");
  });

  it("writes cancellations in English with the refund note and no terms link", () => {
    const email = buildEmail({ ...details, kind: "cancelled", lang: "en" });
    expect(email.subject).toBe("Your appointment is cancelled · VT-12");
    expect(email.text).toContain("If you paid online");
    expect(email.text).not.toContain("/legal/");
  });

  it("escapes patient-supplied text in the HTML version", () => {
    const email = buildEmail({ ...details, name: `<img src=x onerror="alert(1)">` });
    expect(email.html).not.toContain("<img");
    expect(email.html).toContain("&#60;img");
  });
});

describe("emailProvider", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is off by default and when Resend is only half configured", () => {
    expect(emailProvider({})).toBeNull();
    expect(emailProvider({ EMAIL_PROVIDER: "none" })).toBeNull();
    expect(emailProvider({ EMAIL_PROVIDER: "resend", EMAIL_FROM: "a@example.com" })).toBeNull();
  });

  it("posts to Resend with the key as a bearer token, and fails on a refusal", async () => {
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const provider = emailProvider({ EMAIL_PROVIDER: "resend", EMAIL_FROM: "Clinic <no-reply@example.com>", RESEND_API_KEY: "key" });
    await provider?.send(buildEmail(details));
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    expect(new Headers(init.headers).get("authorization")).toBe("Bearer key");
    expect(JSON.parse(String(init.body))).toMatchObject({ from: "Clinic <no-reply@example.com>", to: ["arta@shembull.com"], subject: "Termini juaj është konfirmuar · VT-12" });

    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 422 })));
    await expect(provider?.send(buildEmail(details))).rejects.toThrow("422");
  });
});
