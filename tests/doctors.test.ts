import { describe, expect, it } from "vitest";
import type { Appointment } from "../lib/api/types";
import { nextDoctorColor, parseDoctorInput, sortDoctors } from "../lib/booking/doctors";
import { layoutLanes } from "../components/admin/calendar/helpers";

describe("parseDoctorInput", () => {
  it("accepts a name and tidies its spaces", () => {
    expect(parseDoctorInput({ name: "  Arta   Krasniqi ", active: true, color: "rose" })).toEqual({ name: "Arta Krasniqi", active: true, color: "rose" });
  });
  it("refuses a missing, too short or too long name, or a missing flag", () => {
    expect(parseDoctorInput({ name: "A", active: true, color: "teal" })).toBeNull();
    expect(parseDoctorInput({ name: "x".repeat(81), active: true, color: "teal" })).toBeNull();
    expect(parseDoctorInput({ name: "Arta", color: "teal" })).toBeNull();
    // Only the palette's colours: nothing a page could misuse as CSS.
    expect(parseDoctorInput({ name: "Arta", active: true, color: "red; background:url(x)" })).toBeNull();
    expect(parseDoctorInput(null)).toBeNull();
  });
});

describe("nextDoctorColor", () => {
  it("picks the first colour no doctor has", () => {
    expect(nextDoctorColor([{ id: "1", name: "A", main: true, active: true, color: "teal" }])).toBe("blue");
  });
});

describe("sortDoctors", () => {
  it("puts the main doctor first, then active ones, then by name", () => {
    const list = sortDoctors([
      { id: "3", name: "Ben", main: false, active: false, color: "teal" },
      { id: "2", name: "Cora", main: false, active: true, color: "teal" },
      { id: "4", name: "Ana", main: false, active: true, color: "teal" },
      { id: "1", name: "Zed", main: true, active: true, color: "teal" },
    ]);
    expect(list.map((d) => d.id)).toEqual(["1", "4", "2", "3"]);
  });
});

const appt = (id: string, time: string, minutes: number): Appointment => ({
  id,
  serviceId: "s",
  doctorId: "1",
  date: "2026-12-09",
  time,
  minutes,
  priceEur: 0,
  patient: { name: "P", phone: "", email: "" },
  status: "confirmed",
  payment: "clinic",
  source: "staff",
});

describe("layoutLanes", () => {
  it("gives appointments that overlap nothing the full width", () => {
    const lanes = layoutLanes([appt("a", "09:00", 60), appt("b", "10:00", 30)]);
    expect(lanes.get("a")).toEqual({ lane: 0, lanes: 1 });
    expect(lanes.get("b")).toEqual({ lane: 0, lanes: 1 });
  });
  it("puts overlapping appointments side by side and reuses a column once it is free", () => {
    const lanes = layoutLanes([appt("a", "09:00", 60), appt("b", "09:30", 60), appt("c", "10:00", 30)]);
    expect(lanes.get("a")).toEqual({ lane: 0, lanes: 2 });
    expect(lanes.get("b")).toEqual({ lane: 1, lanes: 2 });
    // a has ended at 10:00, so c takes its column.
    expect(lanes.get("c")).toEqual({ lane: 0, lanes: 2 });
  });
});
