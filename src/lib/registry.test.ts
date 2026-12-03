import { describe, expect, it } from "vitest";
import {
  addDays,
  agendaInput,
  customerInput,
  isoToLocal,
  localToIso,
  vehicleInput,
} from "./registry";
import { PLANS, planTotal } from "@/config/plans";
import { plateTerm, searchTerm } from "./tenant";

describe("Agenda time helpers (Brasília, UTC-3)", () => {
  it("round-trips local date and time", () => {
    const iso = localToIso("2026-12-24", "08:30");
    expect(iso).toBe("2026-12-24T11:30:00.000Z");
    expect(isoToLocal(iso)).toEqual({ date: "2026-12-24", time: "08:30" });
  });
  it("keeps late-night events on the local day", () => {
    expect(isoToLocal(localToIso("2026-12-31", "23:45")).date).toBe("2026-12-31");
  });
  it("adds days across month and year boundaries", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2027-03-01", -1)).toBe("2027-02-28");
  });
});

describe("Validation", () => {
  const base = {
    title: "Revisão",
    date: "2026-12-10",
    time: "09:00",
    duration_minutes: 60,
    customer_id: null,
    vehicle_id: null,
    notes: "",
    status: "scheduled" as const,
  };
  it("accepts an appointment without a customer", () =>
    expect(agendaInput.safeParse(base).success).toBe(true));
  it("rejects a vehicle without its customer", () =>
    expect(agendaInput.safeParse({ ...base, vehicle_id: crypto.randomUUID() }).success).toBe(
      false,
    ));
  it("requires a valid plate and an owner for vehicles", () => {
    expect(
      vehicleInput.safeParse({
        plate: "ABC1D23",
        make: "",
        model: "",
        year: null,
        mileage: null,
        customer_id: crypto.randomUUID(),
      }).success,
    ).toBe(true);
    expect(
      vehicleInput.safeParse({
        plate: "AB12",
        make: "",
        model: "",
        year: null,
        mileage: null,
        customer_id: crypto.randomUUID(),
      }).success,
    ).toBe(false);
  });
  it("accepts a customer with only a name", () =>
    expect(
      customerInput.safeParse({ name: "João da Silva", document: "", phone: "", email: "" })
        .success,
    ).toBe(true));
});

describe("Search sanitising", () => {
  it("strips PostgREST filter syntax", () => expect(searchTerm("a,b%(c).\"d'")).toBe("a b c d"));
  it("normalises plates", () => expect(plateTerm("abc-1d23")).toBe("ABC1D23"));
});

describe("Plans", () => {
  it("matches the approved prices", () => {
    expect(PLANS.map((p) => p.monthly)).toEqual([79.9, 64.9, 49.9]);
    expect(PLANS.map(planTotal)).toEqual([79.9, 389.4, 598.8]);
  });
});
