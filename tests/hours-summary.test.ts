import { describe, expect, it } from "vitest";
import { summariseHours } from "../lib/booking/hours-summary";

const open = (from: string, to: string) => ({ open: true, from, to });
const closed = { open: false, from: "09:00", to: "17:00" };

describe("summariseHours", () => {
  it("groups consecutive days with the same hours", () => {
    const week = [...Array(5)].map(() => open("09:00", "19:00")).concat([open("09:00", "14:00"), closed]);
    expect(summariseHours(week).map(({ first, last }) => [first, last])).toEqual([[0, 4], [5, 5], [6, 6]]);
  });

  it("treats closed days as equal whatever their stored times", () => {
    const week = [open("09:00", "17:00"), open("09:00", "17:00"), open("10:00", "17:00"), open("10:00", "17:00"), open("10:00", "17:00"), closed, { ...closed, from: "08:00" }];
    expect(summariseHours(week).map(({ first, last }) => [first, last])).toEqual([[0, 1], [2, 4], [5, 6]]);
  });
});
