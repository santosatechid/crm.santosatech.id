const ID = "id-ID";

/** Short Indonesian date used across the CRM tables, e.g. "28 Nov 2026". */
export function formatDate(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(ID, { day: "numeric", month: "short", year: "numeric" }).format(date);
}

/** Day + month only, for due labels inside tight rows. */
export function formatDay(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(ID, { day: "numeric", month: "short" }).format(date);
}

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat(ID, { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

/** "2 jam lalu" style relative label from an ISO date. */
export function formatRelative(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  const minutes = Math.round((date.getTime() - Date.now()) / 60000);
  const formatter = new Intl.RelativeTimeFormat(ID, { numeric: "auto" });
  if (Math.abs(minutes) < 60) return formatter.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return formatter.format(hours, "hour");
  return formatter.format(Math.round(hours / 24), "day");
}

/** Invoice number for the current year, e.g. INV-2026-0150. */
export function nextInvoiceNumber(
  lastNumber: string | undefined,
  year = new Date().getFullYear(),
  prefix = "INV-{tahun}-{urut}",
): string {
  const match = lastNumber?.match(/(\d+)\s*$/);
  const next = match ? Number(match[1]) + 1 : 1;
  const sequence = String(next).padStart(4, "0");
  const template = prefix.includes("{urut}") ? prefix : `${prefix}-{urut}`;
  return template.replaceAll("{tahun}", String(year)).replaceAll("{urut}", sequence);
}

export function invoiceTotal(items: { qty: number; price: number }[]): number {
  return items.reduce((sum, item) => sum + item.qty * item.price, 0);
}

/** Two-letter avatar label from a company name: "PT Contoh Jaya" → "PC". */
export function formatInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
