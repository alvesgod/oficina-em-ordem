/**
 * pt-BR formatting helpers. Every date is rendered in America/Sao_Paulo,
 * regardless of the device or server timezone.
 */
export const APP_LOCALE = "pt-BR";
export const APP_TIMEZONE = "America/Sao_Paulo";
export const APP_CURRENCY = "BRL";

const currencyFormatter = new Intl.NumberFormat(APP_LOCALE, {
  style: "currency",
  currency: APP_CURRENCY,
});

const dateFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  timeZone: APP_TIMEZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  timeZone: APP_TIMEZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** Formats a value in reais. Amounts in cents should be converted by the caller. */
export function formatBRL(value: number): string {
  return currencyFormatter.format(value);
}

export function formatDate(value: Date | string | number): string {
  return dateFormatter.format(new Date(value));
}

export function formatDateTime(value: Date | string | number): string {
  return dateTimeFormatter.format(new Date(value)).replace(",", "");
}

const onlyDigits = (value: string) => value.replace(/\D/g, "");

/** (11) 98765-4321 for mobile, (11) 3456-7890 for landline. */
export function formatPhone(value: string): string {
  const d = onlyDigits(value).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function formatCPF(value: string): string {
  const d = onlyDigits(value).slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1-$2");
}

export function formatCNPJ(value: string): string {
  const d = onlyDigits(value).slice(0, 14);
  return d
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

/** CPF for up to 11 digits, CNPJ above that. */
export function formatDocument(value: string): string {
  return onlyDigits(value).length > 11 ? formatCNPJ(value) : formatCPF(value);
}

/**
 * Brazilian plates: Mercosul (ABC1D23) stays compact, the old pattern
 * (ABC1234) gets the traditional hyphen (ABC-1234).
 */
export function formatPlate(value: string): string {
  const v = value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);
  if (/^[A-Z]{3}\d{4}$/.test(v)) return `${v.slice(0, 3)}-${v.slice(3)}`;
  return v;
}

export function formatCEP(value: string): string {
  const d = onlyDigits(value).slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}
