import type { InvoiceStatus } from "./data";

/**
 * Perpindahan status manual yang diizinkan. `Sebagian`, `Lunas`, dan
 * `Jatuh tempo` adalah hasil hitungan pembayaran/tenggat, bukan pilihan —
 * memindahkannya lewat papan akan memutus angka "sudah dibayar".
 */
const MANUAL_MOVES: Record<InvoiceStatus, InvoiceStatus[]> = {
  Draft: ["Terkirim", "Dibatalkan"],
  Terkirim: ["Dibatalkan"],
  Sebagian: [],
  "Jatuh tempo": [],
  Lunas: [],
  Dibatalkan: [],
};

export function canChangeInvoiceStatus(from: InvoiceStatus, to: InvoiceStatus): boolean {
  return MANUAL_MOVES[from]?.includes(to) ?? false;
}

/** Alasan penolakan untuk toast papan; `null` bila perpindahan sah. */
export function invoiceMoveHint(from: InvoiceStatus, to: InvoiceStatus): string | null {
  if (canChangeInvoiceStatus(from, to)) return null;
  if (to === "Lunas" || to === "Sebagian") {
    return "Status itu dihitung dari pembayaran. Catat pembayaran di halaman invoice.";
  }
  if (to === "Jatuh tempo") {
    return "Jatuh tempo terjadi otomatis saat tanggalnya lewat.";
  }
  if (from === "Dibatalkan" || from === "Lunas") {
    return `Invoice ${from.toLowerCase()} tidak bisa dipindahkan lagi.`;
  }
  return "Perpindahan status itu tidak diizinkan.";
}
