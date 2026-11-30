import { type InvoiceStatus } from "@/lib/crm/data";

export function itemsTotal(items: unknown): number {
  if (!Array.isArray(items)) return 0;
  return (items as { qty: number; price: number }[]).reduce(
    (sum, item) => sum + item.qty * item.price,
    0,
  );
}

/** Invoice status after a payment: Lunas, Sebagian, or still Jatuh tempo. */
export function invoiceStatusAfterPayment(
  dueDate: Date,
  total: number,
  paid: number,
  now = new Date(),
): InvoiceStatus {
  if (paid >= total) return "Lunas";
  if (paid > 0) return "Sebagian";
  return dueDate.getTime() < now.getTime() ? "Jatuh tempo" : "Terkirim";
}

/**
 * Splits stored invoice items into base subtotal and the tax line the invoice
 * form appends ("PPN 11%"). Keeps the printed summary honest even though tax
 * travels as an ordinary item.
 */
export function invoiceTotals(items: unknown): {
  subtotal: number;
  tax: number;
  taxLabel: string;
  total: number;
} {
  if (!Array.isArray(items)) return { subtotal: 0, tax: 0, taxLabel: "", total: 0 };
  let subtotal = 0;
  let tax = 0;
  let taxLabel = "";
  for (const raw of items as { description?: unknown; qty?: unknown; price?: unknown }[]) {
    const amount = (Number(raw.qty) || 0) * (Number(raw.price) || 0);
    const description = typeof raw.description === "string" ? raw.description : "";
    if (/^ppn\b/i.test(description)) {
      tax += amount;
      taxLabel = description;
    } else {
      subtotal += amount;
    }
  }
  return { subtotal, tax, taxLabel, total: subtotal + tax };
}
