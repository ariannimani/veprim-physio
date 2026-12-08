import { describe, expect, it } from "vitest";
import { DEFAULT_SERVICE_MINUTES, bookingMinutes, parseServiceInput, serviceId, sniffPhoto } from "../lib/booking/services";

const empty = { sq: "", en: "" };
const good = {
  name: { sq: " Akupunkturë ", en: "Acupuncture" },
  summary: empty,
  description: empty,
  photoAlt: empty,
  tone: "teal",
  featured: false,
  minutes: 45,
  priceEur: 40,
  active: true,
};

describe("parseServiceInput", () => {
  it("accepts a complete service and trims its text", () => {
    expect(parseServiceInput(good)).toEqual({ ...good, name: { sq: "Akupunkturë", en: "Acupuncture" } });
  });

  it("refuses a missing language, an off-grid duration, a fractional price and junk", () => {
    expect(parseServiceInput({ ...good, name: { sq: "Akupunkturë", en: "" } })).toBeNull();
    expect(parseServiceInput({ ...good, minutes: 40 })).toBeNull();
    expect(parseServiceInput({ ...good, priceEur: 12.5 })).toBeNull();
    expect(parseServiceInput({ ...good, priceEur: "40" })).toBeNull();
    expect(parseServiceInput({ ...good, active: 1 })).toBeNull();
    expect(parseServiceInput({ ...good, minutes: undefined })).toBeNull();
    expect(parseServiceInput({ ...good, tone: "red" })).toBeNull();
    expect(parseServiceInput({ ...good, featured: "yes" })).toBeNull();
    expect(parseServiceInput({ ...good, description: { sq: "x".repeat(401), en: "" } })).toBeNull();
    expect(parseServiceInput({ ...good, photoAlt: undefined })).toBeNull();
    expect(parseServiceInput(null)).toBeNull();
  });
});

describe("optional duration", () => {
  it("accepts a service with no duration, which books the default length", () => {
    expect(parseServiceInput({ ...good, minutes: null })?.minutes).toBeNull();
    expect(bookingMinutes({ minutes: null })).toBe(DEFAULT_SERVICE_MINUTES);
    expect(bookingMinutes({ minutes: 45 })).toBe(45);
  });
});

describe("sniffPhoto", () => {
  const bytes = (...values: number[]) => new Uint8Array([...values, ...Array(16).fill(0)]);
  const ascii = (text: string) => [...text].map((ch) => ch.charCodeAt(0));

  it("knows JPEG, PNG and WebP by their first bytes, whatever the file claims to be", () => {
    expect(sniffPhoto(bytes(0xff, 0xd8, 0xff, 0xe0))?.type).toBe("image/jpeg");
    expect(sniffPhoto(bytes(0x89, 0x50, 0x4e, 0x47))?.type).toBe("image/png");
    expect(sniffPhoto(bytes(...ascii("RIFF"), 0, 0, 0, 0, ...ascii("WEBP")))?.ext).toBe("webp");
  });

  it("refuses anything else, including a RIFF file that is not WebP and an SVG", () => {
    expect(sniffPhoto(bytes(...ascii("RIFF"), 0, 0, 0, 0, ...ascii("WAVE")))).toBeNull();
    expect(sniffPhoto(bytes(...ascii("<svg")))).toBeNull();
    expect(sniffPhoto(new Uint8Array())).toBeNull();
  });
});

describe("serviceId", () => {
  it("makes a short id from the English name and avoids ones already used", () => {
    expect(serviceId("Focused Shockwave!", [])).toBe("focused-shockwave");
    expect(serviceId("Massage", ["massage", "massage-2"])).toBe("massage-3");
    expect(serviceId("Ç", [])).toBe("service");
  });
});
