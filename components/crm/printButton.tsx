"use client";

import { Printer } from "lucide-react";

/** Opens the browser print dialog; "Save as PDF" is the download path. */
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-1.5 rounded-md bg-neutral-900 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-neutral-800"
    >
      <Printer className="size-3.5" />
      Cetak / Simpan PDF
    </button>
  );
}
