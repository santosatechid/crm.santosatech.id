import { Check } from "lucide-react";

import { INVOICE_PREVIEW_LINES } from "./data";

/** Invoice document preview inside the invoicing module card. */
export function InvoicePreview() {
  return (
    <div className="flex w-full flex-col gap-[9px]">
      <div className="flex items-center justify-between">
        <p className="text-[12px] font-semibold tracking-[0.2px]">INV-2026-0148</p>
        <span className="flex items-center gap-1 rounded-full bg-[#30D158]/12 px-2 py-[3px] text-[10px] font-semibold">
          <Check className="size-[9px] text-[#30D158]" strokeWidth={3} />
          Lunas
        </span>
      </div>
      {INVOICE_PREVIEW_LINES.map((line) => (
        <div key={line.label} className="lg-hairline flex justify-between py-[7px]">
          <p className="text-[11px] text-[#EBEBF5]/65">{line.label}</p>
          <p className="text-[11px] font-medium">{line.amount}</p>
        </div>
      ))}
      <div className="flex items-center justify-between rounded-xl bg-white/[0.09] px-2.5 py-[9px]">
        <p className="text-[11px] font-semibold text-[#EBEBF5]/65">Total</p>
        <p className="text-[13px] font-semibold">Rp 24.500.000</p>
      </div>
    </div>
  );
}
