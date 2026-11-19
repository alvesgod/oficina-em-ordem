import { describe, expect, it } from "vitest";

import {
  formatBRL,
  formatCEP,
  formatCNPJ,
  formatCPF,
  formatDate,
  formatDateTime,
  formatPhone,
  formatPlate,
} from "./format";

// Intl inserts a non-breaking space after "R$"; normalize for readable assertions.
const plain = (s: string) => s.replace(/\u00a0/g, " ");

describe("pt-BR formatting", () => {
  it("formats money in reais with comma decimals and dot thousands", () => {
    expect(plain(formatBRL(1234.5))).toBe("R$ 1.234,50");
  });

  it("renders dates as dd/mm/aaaa in São Paulo time, not UTC", () => {
    // 02:00 UTC on Nov 19 is still Nov 18 in São Paulo (UTC-3).
    expect(formatDate("2026-11-19T02:00:00Z")).toBe("18/11/2026");
  });

  it("renders date and time in São Paulo time", () => {
    expect(formatDateTime("2026-11-19T02:00:00Z")).toBe("18/11/2026 23:00");
  });

  it("masks mobile and landline phones", () => {
    expect(formatPhone("11987654321")).toBe("(11) 98765-4321");
    expect(formatPhone("1134567890")).toBe("(11) 3456-7890");
  });

  it("masks CPF and CNPJ", () => {
    expect(formatCPF("12345678909")).toBe("123.456.789-09");
    expect(formatCNPJ("12345678000195")).toBe("12.345.678/0001-95");
  });

  it("formats Mercosul and old-pattern plates", () => {
    expect(formatPlate("abc1d23")).toBe("ABC1D23");
    expect(formatPlate("abc1234")).toBe("ABC-1234");
  });

  it("masks CEP", () => {
    expect(formatCEP("01310100")).toBe("01310-100");
  });
});
