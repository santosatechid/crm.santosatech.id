"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  FieldLabel,
  PageHeader,
  Panel,
  PanelBody,
  PanelHead,
  btnGhost,
  btnPrimary,
  fieldCls,
} from "@/components/crm/primitives";
import { crmRequest } from "@/lib/crm/client";
import { idr } from "@/lib/crm/data";
import { cn } from "@/lib/shadcn/utils";

type Line = { id: number; description: string; detail: string; qty: number; price: number };

const TAX_RATE = 0.11;

/** Create-invoice form, persisted through /api/invoices. */
export function InvoiceForm({ customers }: { customers: { id: string; name: string }[] }) {
  const router = useRouter();
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 14 * 86_400_000).toISOString().slice(0, 10),
  );
  const [lines, setLines] = useState<Line[]>([
    { id: 1, description: "Desain identitas merek", detail: "Logo utama, variasi, dan lockup", qty: 1, price: 15_000_000 },
    { id: 2, description: "Revisi & finalisasi", detail: "2 putaran revisi, final file", qty: 1, price: 7_500_000 },
  ]);
  const [taxed, setTaxed] = useState(true);
  const [note, setNote] = useState("Pembayaran ke BCA 1234567890 a.n. Santosa Studio.");
  const [nextId, setNextId] = useState(3);
  const [saving, setSaving] = useState(false);

  const subtotal = lines.reduce((sum, line) => sum + line.qty * line.price, 0);
  const tax = taxed ? Math.round(subtotal * TAX_RATE) : 0;
  const total = subtotal + tax;

  const update = (id: number, patch: Partial<Line>) =>
    setLines((prev) => prev.map((line) => (line.id === id ? { ...line, ...patch } : line)));

  const submit = async (status: "Draft" | "Terkirim") => {
    if (!customerId) {
      toast.error("Pilih klien dulu.");
      return;
    }
    if (lines.every((line) => !line.description.trim())) {
      toast.error("Isi minimal satu item invoice.");
      return;
    }

    setSaving(true);
    try {
      const invoice = await crmRequest<{ id: string }>("/api/invoices", "POST", {
        customerId,
        dueDate: new Date(`${dueDate}T12:00:00`).toISOString(),
        status,
        note,
        items: [
          ...lines
            .filter((line) => line.description.trim())
            .map((line) => ({ description: line.description, qty: line.qty, price: line.price })),
          ...(tax > 0 ? [{ description: "PPN 11%", qty: 1, price: tax }] : []),
        ],
      });
      toast.success(status === "Draft" ? "Draft invoice disimpan." : "Invoice dikirim ke klien.");
      router.push(`/dashboard/invoices/${invoice.id}`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan invoice.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Invoicing · Baru"
        title="Buat invoice"
        description="Nomor invoice dibuat otomatis saat disimpan."
        actions={
          <>
            <Link href="/dashboard/invoices" className={btnGhost}>
              Batal
            </Link>
            <button type="button" disabled={saving} className={btnGhost} onClick={() => submit("Draft")}>
              {saving ? <Loader2 className="size-3.5 animate-spin" /> : null}
              Simpan draft
            </button>
            <button type="button" disabled={saving} className={btnPrimary} onClick={() => submit("Terkirim")}>
              <Send className="size-3.5" />
              Kirim invoice
            </button>
          </>
        }
      />

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <Panel>
            <PanelHead title="Klien & tanggal" hint="wajib" />
            <PanelBody className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <FieldLabel>Klien</FieldLabel>
                <select
                  value={customerId}
                  onChange={(event) => setCustomerId(event.target.value)}
                  className={fieldCls}
                >
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <FieldLabel>Jatuh tempo</FieldLabel>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(event) => setDueDate(event.target.value)}
                  className={cn(fieldCls, "[color-scheme:dark]")}
                />
              </label>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead
              title="Item invoice"
              action={
                <button
                  type="button"
                  className={btnGhost}
                  onClick={() => {
                    setLines((prev) => [
                      ...prev,
                      { id: nextId, description: "", detail: "", qty: 1, price: 0 },
                    ]);
                    setNextId((id) => id + 1);
                  }}
                >
                  <Plus className="size-3.5" />
                  Tambah item
                </button>
              }
            />
            <PanelBody className="space-y-2 py-3">
              {lines.map((line) => (
                <div key={line.id} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_80px_120px_32px]">
                  <input
                    value={line.description}
                    onChange={(event) => update(line.id, { description: event.target.value })}
                    placeholder="Deskripsi item"
                    className={fieldCls}
                  />
                  <input
                    type="number"
                    min={1}
                    value={line.qty}
                    onChange={(event) => update(line.id, { qty: Number(event.target.value) || 1 })}
                    aria-label="Qty"
                    className={fieldCls}
                  />
                  <input
                    type="number"
                    min={0}
                    value={line.price}
                    onChange={(event) => update(line.id, { price: Number(event.target.value) || 0 })}
                    aria-label="Harga"
                    className={fieldCls}
                  />
                  <button
                    type="button"
                    aria-label="Hapus item"
                    onClick={() => setLines((prev) => prev.filter((item) => item.id !== line.id))}
                    className="grid size-8 place-items-center rounded-md text-white/35 hover:bg-white/[0.06] hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Catatan" />
            <PanelBody className="py-3">
              <textarea
                rows={3}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                className={cn(fieldCls, "h-auto py-2")}
              />
            </PanelBody>
          </Panel>
        </div>

        <div className="space-y-3">
          <Panel>
            <PanelHead title="Ringkasan" />
            <PanelBody className="space-y-2 py-3 text-[11.5px]">
              <div className="flex justify-between">
                <span className="text-white/50">Subtotal</span>
                <span className="font-medium text-white">{idr(subtotal)}</span>
              </div>
              <label className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-white/50">
                  <input
                    type="checkbox"
                    checked={taxed}
                    onChange={(event) => setTaxed(event.target.checked)}
                    className="size-3.5 accent-[#0A84FF]"
                  />
                  PPN 11%
                </span>
                <span className="font-medium text-white">{idr(tax)}</span>
              </label>
              <div className="flex justify-between border-t border-white/[0.08] pt-2">
                <span className="font-semibold text-white/70">Total</span>
                <span className="text-[13px] font-semibold text-white">{idr(total)}</span>
              </div>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelBody className="py-3 text-[10.5px] leading-relaxed text-white/35">
              Invoice tersimpan sebagai draft sebelum dikirim. Klien bisa menandatangani lewat link
              publik tanpa akun.
            </PanelBody>
          </Panel>
        </div>
      </div>
    </div>
  );
}
