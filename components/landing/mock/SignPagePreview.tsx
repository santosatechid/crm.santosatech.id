import { Check, Lock, PenLine } from "lucide-react";

/** Public invoice signing page shown beside the signature section. */
export function SignPagePreview() {
  return (
    <div className="lg-glass w-full rounded-[26px] bg-white/[0.12] p-[22px] lg:w-[440px] lg:shrink-0">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-white text-[13px] font-bold text-[#0A84FF]">
            S
          </span>
          <div>
            <p className="text-[12px] font-semibold">Nusantara Studio</p>
            <p className="text-[10px] text-white/65">INV-2026-0148 · Jatuh tempo 28 Nov</p>
          </div>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-black/25 px-2 py-1 text-[10px] font-medium">
          <Lock className="size-2.5" />
          Aman
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/15 bg-black/20 px-4 py-3.5">
        <div>
          <p className="text-[11px] text-white/65">Total tagihan</p>
          <p className="text-2xl font-semibold tracking-[-0.6px]">Rp 24.500.000</p>
        </div>
        <p className="text-[11px] text-white/65">2 item · PPN 11%</p>
      </div>

      <div className="mt-4 flex flex-col gap-2.5">
        <Field label="Nama penanda tangan" value="Rina Prasetyo" />
        <Field label="Email (opsional)" value="rina@nusantara.studio" />
      </div>

      <div className="mt-4 flex h-[92px] flex-col justify-end rounded-[14px] border border-white/40 bg-black/20 p-[10px_13px]">
        <svg viewBox="0 0 150 40" className="h-10 w-[150px]" aria-hidden>
          <path
            d="M4 30 C 14 8, 24 34, 34 20 S 50 6, 58 26 S 74 34, 84 14 S 100 30, 112 18 S 132 10, 146 22"
            fill="none"
            stroke="white"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
        <p className="text-[10px] text-white/65">Tanda tangan</p>
      </div>

      <div className="mt-4 flex items-start gap-2">
        <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-[5px] bg-[#0A84FF]">
          <Check className="size-[11px]" strokeWidth={3} />
        </span>
        <p className="text-[11px] leading-[15px] text-white/85">
          Saya menyetujui invoice ini dan tanda tangan elektronik sederhana.
        </p>
      </div>

      <div className="mt-4 flex h-[46px] items-center justify-center gap-2 rounded-full bg-white text-sm font-semibold text-[#0B0B12]">
        <PenLine className="size-[15px]" />
        Tandatangani invoice
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[13px] border border-white/15 bg-white/[0.08] px-3 py-2">
      <p className="text-[10px] text-white/65">{label}</p>
      <p className="text-[13px]">{value}</p>
    </div>
  );
}
