import { describe, expect, it } from "vitest";
import { parseServiceInput, serviceId } from "../lib/booking/services";

const good = { name: { sq: " Akupunkturë ", en: "Acupuncture" }, summary: { sq: "", en: "" }, minutes: 45, priceEur: 40, active: true };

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
    expect(parseServiceInput(null)).toBeNull();
  });
});

describe("serviceId", () => {
  it("makes a short id from the English name and avoids ones already used", () => {
    expect(serviceId("Focused Shockwave!", [])).toBe("focused-shockwave");
    expect(serviceId("Massage", ["massage", "massage-2"])).toBe("massage-3");
    expect(serviceId("Ç", [])).toBe("service");
  });
});
