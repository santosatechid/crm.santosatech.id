import { Plus } from "lucide-react";

import { INVOICES } from "./data";

/** Recent invoices list of the fake dashboard. */
export function InvoiceTable() {
  return (
    <div className="lg-glass-soft min-w-0 flex-1 overflow-hidden rounded-[18px] bg-white/[0.04]">
      <div className="flex items-center justify-between px-4 py-3.5">
        <span className="text-[13px] font-semibold">Invoice terbaru</span>
        <span className="flex items-center gap-1.5 rounded-full bg-white/[0.08] px-2.5 py-1 text-[11px] font-semibold">
          <Plus className="size-3" />
          Buat invoice
        </span>
      </div>
      {INVOICES.map((row) => (
        <div key={row.number} className="lg-hairline flex items-center gap-3 px-4 py-[11px]">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium">{row.client}</p>
            <p className="truncate text-[11px] text-[#EBEBF5]/40">
              {row.number} · jatuh tempo 28 Nov
            </p>
          </div>
          <span className="hidden text-[13px] font-semibold sm:block">{row.amount}</span>
          <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/[0.07] px-2.5 py-1 text-[11px] font-medium">
            <span className={`size-1.5 rounded-full ${row.dot}`} />
            {row.status}
          </span>
        </div>
      ))}
    </div>
  );
}
