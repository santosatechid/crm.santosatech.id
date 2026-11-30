import { describe, expect, it } from "bun:test";

import { invoiceStatusAfterPayment, invoiceTotals, itemsTotal } from "@/lib/crm/payments";
import { canChangeInvoiceStatus, invoiceMoveHint } from "@/lib/crm/invoiceStatus";
import { formatDate, formatInitials, nextInvoiceNumber } from "@/lib/crm/format";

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

  it("follows the workspace prefix template", () => {
    expect(nextInvoiceNumber("INV-2026-0149", 2026, "TGH/{tahun}/{urut}")).toBe("TGH/2026/0150");
    expect(nextInvoiceNumber(undefined, 2026, "FAKTUR")).toBe("FAKTUR-0001");
  });
});

describe("formatInitials", () => {
  it("takes the first two words and ignores extra spaces", () => {
    expect(formatInitials("PT Contoh Jaya")).toBe("PC");
    expect(formatInitials("  Nusantara  ")).toBe("N");
  });
});

describe("formatDate", () => {
  it("formats ISO dates in Indonesian short form", () => {
    expect(formatDate(new Date(2026, 10, 28))).toBe("28 Nov 2026");
    expect(formatDate(null)).toBe("—");
  });
});

describe("invoice status moves", () => {
  it("allows only the manual transitions", () => {
    expect(canChangeInvoiceStatus("Draft", "Terkirim")).toBe(true);
    expect(canChangeInvoiceStatus("Draft", "Dibatalkan")).toBe(true);
    expect(canChangeInvoiceStatus("Terkirim", "Dibatalkan")).toBe(true);
    expect(canChangeInvoiceStatus("Terkirim", "Lunas")).toBe(false);
    expect(canChangeInvoiceStatus("Lunas", "Terkirim")).toBe(false);
    expect(canChangeInvoiceStatus("Sebagian", "Lunas")).toBe(false);
  });

  it("explains why computed states cannot be dragged", () => {
    expect(invoiceMoveHint("Terkirim", "Lunas")).toContain("pembayaran");
    expect(invoiceMoveHint("Draft", "Jatuh tempo")).toContain("otomatis");
    expect(invoiceMoveHint("Draft", "Terkirim")).toBeNull();
  });
});

describe("invoiceTotals", () => {
  it("separates the PPN line from the subtotal", () => {
    expect(
      invoiceTotals([
        { description: "Langganan", qty: 8, price: 550_000 },
        { description: "PPN 11%", qty: 1, price: 484_000 },
      ]),
    ).toEqual({ subtotal: 4_400_000, tax: 484_000, taxLabel: "PPN 11%", total: 4_884_000 });
  });

  it("returns zeroes for malformed payloads", () => {
    expect(invoiceTotals(null)).toEqual({ subtotal: 0, tax: 0, taxLabel: "", total: 0 });
  });
});
