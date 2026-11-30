"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { FieldLabel, btnPrimary, fieldCls } from "@/components/crm/primitives";
import { crmRequest } from "@/lib/crm/client";

/** Bank account printed in the invoice footer; saves through /api/workspace. */
export function BankForm({
  defaults,
}: {
  defaults: { bank: string; accountNumber: string; accountName: string; branch: string };
}) {
  const router = useRouter();
  const [form, setForm] = useState(defaults);
  const [saving, setSaving] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await crmRequest("/api/workspace", "PATCH", {
        bank: form.bank || null,
        accountNumber: form.accountNumber || null,
        accountName: form.accountName || null,
        branch: form.branch || null,
      });
      toast.success("Rekening pembayaran disimpan.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan rekening.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <label className="flex flex-col gap-1.5">
        <FieldLabel>Bank</FieldLabel>
        <input
          value={form.bank}
          onChange={(event) => setForm({ ...form, bank: event.target.value })}
          className={fieldCls}
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <FieldLabel>Nomor rekening</FieldLabel>
        <input
          value={form.accountNumber}
          onChange={(event) => setForm({ ...form, accountNumber: event.target.value })}
          className={fieldCls}
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <FieldLabel>Atas nama</FieldLabel>
        <input
          value={form.accountName}
          onChange={(event) => setForm({ ...form, accountName: event.target.value })}
          className={fieldCls}
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <FieldLabel>Cabang</FieldLabel>
        <input
          value={form.branch}
          onChange={(event) => setForm({ ...form, branch: event.target.value })}
          className={fieldCls}
        />
      </label>
      <div className="sm:col-span-2">
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving ? <Loader2 className="size-3.5 animate-spin" /> : null}
          Simpan rekening
        </button>
      </div>
    </form>
  );
}
