"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { FieldLabel, btnPrimary, fieldCls } from "@/components/crm/primitives";
import { crmRequest } from "@/lib/crm/client";

/** Editable invoice numbering/tax/term preferences. */
export function InvoicePrefsForm({
  defaults,
}: {
  defaults: { invoicePrefix: string; taxDefault: string; paymentTerm: string };
}) {
  const router = useRouter();
  const [form, setForm] = useState(defaults);
  const [saving, setSaving] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await crmRequest("/api/workspace", "PATCH", {
        invoicePrefix: form.invoicePrefix,
        taxDefault: form.taxDefault,
        paymentTerm: form.paymentTerm,
      });
      toast.success("Preferensi invoice disimpan.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan preferensi.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <label className="flex flex-col gap-1.5 sm:col-span-2">
        <FieldLabel>Prefix & urutan nomor</FieldLabel>
        <input
          value={form.invoicePrefix}
          onChange={(event) => setForm({ ...form, invoicePrefix: event.target.value })}
          className={fieldCls}
          required
        />
        <span className="text-[9.5px] text-white/30">Placeholder: {"{tahun}"} dan {"{urut}"}.</span>
      </label>
      <label className="flex flex-col gap-1.5">
        <FieldLabel>PPN default</FieldLabel>
        <input
          value={form.taxDefault}
          onChange={(event) => setForm({ ...form, taxDefault: event.target.value })}
          className={fieldCls}
          required
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <FieldLabel>Termin pembayaran</FieldLabel>
        <input
          value={form.paymentTerm}
          onChange={(event) => setForm({ ...form, paymentTerm: event.target.value })}
          className={fieldCls}
          required
        />
      </label>
      <div className="sm:col-span-2">
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving ? <Loader2 className="size-3.5 animate-spin" /> : null}
          Simpan preferensi
        </button>
      </div>
    </form>
  );
}
