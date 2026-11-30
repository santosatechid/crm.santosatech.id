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
