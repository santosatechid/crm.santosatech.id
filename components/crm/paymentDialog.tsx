"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Wallet } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FieldLabel, btnPrimary, btnGhost, fieldCls } from "@/components/crm/primitives";
import { idr } from "@/lib/crm/data";
import { crmRequest } from "@/lib/crm/client";
import { cn } from "@/lib/shadcn/utils";

const METHODS = ["Transfer", "Tunai", "Lainnya"] as const;

/**
 * Catat pembayaran — the one modal on the invoice detail screen. It only
 * previews the arithmetic; persisting waits for the payments API.
 */
export function PaymentDialog({
  invoiceId,
  invoiceNumber,
  client,
  total,
  paid,
}: {
  invoiceId: string;
  invoiceNumber: string;
  client: string;
  total: number;
  paid: number;
}) {
  const router = useRouter();
  const remaining = Math.max(total - paid, 0);
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(String(remaining));
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState("");
  const [method, setMethod] = useState<(typeof METHODS)[number]>("Transfer");

  const parsed = Number(amount.replace(/\D/g, "")) || 0;
  const after = Math.max(remaining - parsed, 0);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className={btnPrimary}>
        <Wallet className="size-3.5" />
        Catat pembayaran
      </DialogTrigger>
      <DialogContent className="gap-0 border border-white/10 bg-[#14141c] p-0 text-[#f5f5f7] sm:max-w-[440px]">
        <DialogHeader className="border-b border-white/[0.07] px-5 py-4">
          <DialogTitle className="text-[16px] font-semibold">Catat pembayaran</DialogTitle>
          <p className="mt-1 text-[11.5px] text-white/45">
            {invoiceNumber} · {client}
          </p>
        </DialogHeader>

        <form
          className="flex flex-col gap-3.5 px-5 py-4"
          onSubmit={async (e) => {
            e.preventDefault();
            if (parsed <= 0) {
              toast.error("Nominal pembayaran harus lebih dari 0.");
              return;
            }
            setSaving(true);
            try {
              await crmRequest(`/api/invoices/${invoiceId}/payments`, "POST", {
                amount: parsed,
                method,
                note: note || undefined,
                date: new Date(`${date}T12:00:00`).toISOString(),
              });
              toast.success(`Pembayaran ${idr(parsed)} dicatat untuk ${invoiceNumber}`);
              setOpen(false);
              router.refresh();
            } catch (error) {
              toast.error(error instanceof Error ? error.message : "Gagal mencatat pembayaran.");
            } finally {
              setSaving(false);
            }
          }}
        >
          <label className="flex flex-col gap-1.5">
            <FieldLabel>Jumlah pembayaran</FieldLabel>
            <div className="flex items-center gap-2">
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                inputMode="numeric"
                className={cn(fieldCls, "flex-1")}
                required
              />
              <span className="text-[10px] font-medium text-white/35">IDR</span>
            </div>
          </label>

          <label className="flex flex-col gap-1.5">
            <FieldLabel>Tanggal pembayaran</FieldLabel>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={cn(fieldCls, "[color-scheme:dark]")}
              required
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <FieldLabel>Catatan</FieldLabel>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Termin 2 via BCA"
              className={fieldCls}
            />
          </label>

          <div className="flex flex-col gap-1.5">
            <FieldLabel>Metode</FieldLabel>
            <div className="grid grid-cols-3 gap-1.5">
              {METHODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethod(m)}
                  aria-pressed={method === m}
                  className={cn(
                    "h-8 rounded-md border text-[11.5px] font-medium transition-colors",
                    method === m
                      ? "border-primary/50 bg-primary/15 text-white"
                      : "border-white/[0.09] bg-white/[0.03] text-white/55 hover:text-white/80",
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-success-border bg-success-surface px-3 py-2.5">
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="text-white/55">Sisa setelah pembayaran</span>
              <span className="font-semibold text-success-strong">{idr(after)}</span>
            </div>
            <p className="mt-1 text-[10.5px] text-white/40">
              {after === 0
                ? "Status invoice berubah otomatis menjadi Lunas."
                : after < remaining
                  ? "Status invoice berubah otomatis menjadi Dibayar Sebagian."
                  : "Jumlah melebihi sisa tagihan."}
            </p>
          </div>

          <div className="mt-1 flex items-center justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className={btnGhost}>
              Batal
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? "Menyimpan…" : "Simpan pembayaran"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
