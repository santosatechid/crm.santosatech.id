import { describe, expect, it } from "bun:test";

import { invoiceStatusAfterPayment, itemsTotal } from "@/lib/crm/payments";
import { formatDate, nextInvoiceNumber } from "@/lib/crm/format";

describe("invoiceStatusAfterPayment", () => {
  const future = new Date(Date.now() + 7 * 86_400_000);
  const past = new Date(Date.now() - 86_400_000);

  it("marks the invoice paid when the payments cover the total", () => {
    expect(invoiceStatusAfterPayment(future, 1_000_000, 1_000_000)).toBe("Lunas");
    expect(invoiceStatusAfterPayment(future, 1_000_000, 1_200_000)).toBe("Lunas");
  });

  it("marks partial payments regardless of the due date", () => {
    expect(invoiceStatusAfterPayment(future, 1_000_000, 400_000)).toBe("Sebagian");
    expect(invoiceStatusAfterPayment(past, 1_000_000, 1)).toBe("Sebagian");
  });

  it("keeps an unpaid invoice overdue only after the due date", () => {
    expect(invoiceStatusAfterPayment(future, 1_000_000, 0)).toBe("Terkirim");
    expect(invoiceStatusAfterPayment(past, 1_000_000, 0)).toBe("Jatuh tempo");
  });
});

describe("itemsTotal", () => {
  it("sums quantity times price and ignores malformed payloads", () => {
    expect(
      itemsTotal([
        { qty: 2, price: 500_000 },
        { qty: 1, price: 250_000 },
      ]),
    ).toBe(1_250_000);
    expect(itemsTotal(null)).toBe(0);
  });
});

describe("invoice numbering", () => {
  it("continues the sequence for the current year", () => {
    expect(nextInvoiceNumber("INV-2026-0149", 2026)).toBe("INV-2026-0150");
    expect(nextInvoiceNumber(undefined, 2026)).toBe("INV-2026-0001");
  });
});

describe("formatDate", () => {
  it("formats ISO dates in Indonesian short form", () => {
    expect(formatDate(new Date(2026, 10, 28))).toBe("28 Nov 2026");
    expect(formatDate(null)).toBe("—");
  });
});
