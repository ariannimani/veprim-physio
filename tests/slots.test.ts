import { describe, expect, it } from "vitest";
import { computeSlots, isBookable, overlaps } from "../lib/booking/slots";
import { addDays, addMonths, clinicNow, isDateKey, isoWeekday, mondayOf } from "../lib/dates";

const weekday = { open: true, from: "09:00", to: "12:00" };
const base = { date: "2026-12-09", minutes: 45, hours: weekday, blocked: false, busy: [], now: { date: "2026-12-01", minutes: 600 } };
const free = (slots: { time: string; available: boolean }[]) => slots.filter((s) => s.available).map((s) => s.time);

describe("computeSlots", () => {
  it("offers half-hour starts that end by closing time", () => {
    expect(free(computeSlots(base))).toEqual(["09:00", "09:30", "10:00", "10:30", "11:00"]);
  });

  it("offers nothing on closed, blocked or past days", () => {
    expect(computeSlots({ ...base, hours: { ...weekday, open: false } })).toEqual([]);
    expect(computeSlots({ ...base, hours: undefined })).toEqual([]);
    expect(computeSlots({ ...base, blocked: true })).toEqual([]);
    expect(computeSlots({ ...base, now: { date: "2026-12-10", minutes: 0 } })).toEqual([]);
  });

  it("refuses any start that overlaps an existing appointment, not only the same start", () => {
    const slots = computeSlots({ ...base, busy: [{ time: "10:00", minutes: 60 }] });
    // 09:30 + 45 min runs into 10:00; 10:00 and 10:30 are inside it; 11:00 starts as it ends.
    expect(free(slots)).toEqual(["09:00", "11:00"]);
  });

  it("needs an hour's notice from patients today, but not from staff", () => {
    const today = { ...base, now: { date: base.date, minutes: 9 * 60 + 40 } };
    expect(free(computeSlots(today))).toEqual(["11:00"]);
    expect(free(computeSlots({ ...today, leadMinutes: 0 }))).toEqual(["10:00", "10:30", "11:00"]);
  });

  it("isBookable accepts only an offered, free start", () => {
    expect(isBookable({ ...base, time: "09:30" })).toBe(true);
    expect(isBookable({ ...base, time: "09:15" })).toBe(false);
    expect(isBookable({ ...base, time: "11:30" })).toBe(false);
  });
});

describe("overlaps", () => {
  it("treats back-to-back appointments as not overlapping", () => {
    expect(overlaps(540, 60, 600, 30)).toBe(false);
    expect(overlaps(540, 61, 600, 30)).toBe(true);
  });
});

describe("dates", () => {
  it("does calendar arithmetic without time zones", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2028-03-01", -1)).toBe("2028-02-29");
    expect(addMonths("2026-12-15", 1)).toBe("2027-01-01");
    expect(isoWeekday("2026-12-08")).toBe(2);
    expect(isoWeekday("2026-12-13")).toBe(7);
    expect(mondayOf("2026-12-13")).toBe("2026-12-07");
  });

  it("rejects dates that do not exist", () => {
    expect(isDateKey("2026-02-30")).toBe(false);
    expect(isDateKey("2026-2-3")).toBe(false);
    expect(isDateKey("2026-12-08")).toBe(true);
  });

  it("reads the clinic's clock, whatever the machine's time zone", () => {
    // 23:30 UTC on 8 December is already 00:30 on the 9th in Peja (UTC+1 in winter).
    expect(clinicNow(new Date("2026-12-08T23:30:00Z"))).toEqual({ date: "2026-12-09", minutes: 30 });
    // Summer time: UTC+2.
    expect(clinicNow(new Date("2026-07-01T22:15:00Z"))).toEqual({ date: "2026-07-02", minutes: 15 });
  });
});
