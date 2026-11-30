"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { FieldLabel, btnPrimary, fieldCls } from "@/components/crm/primitives";
import { crmRequest } from "@/lib/crm/client";

/** Edits the workspace (Client) record shown on invoices and the public sign page. */
export function WorkspaceForm({
  defaults,
}: {
  defaults: { name: string; email: string; phone: string; address: string };
}) {
  const router = useRouter();
  const [form, setForm] = useState(defaults);
  const [saving, setSaving] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await crmRequest("/api/workspace", "PATCH", {
        name: form.name,
        email: form.email || null,
        phone: form.phone || null,
        address: form.address || null,
      });
      toast.success("Profil kantor disimpan.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan profil.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <label className="flex flex-col gap-1.5">
        <FieldLabel>Nama kantor</FieldLabel>
        <input
          value={form.name}
          onChange={(event) => setForm({ ...form, name: event.target.value })}
          className={fieldCls}
          required
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <FieldLabel>Email kantor</FieldLabel>
        <input
          type="email"
          value={form.email}
          onChange={(event) => setForm({ ...form, email: event.target.value })}
          className={fieldCls}
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <FieldLabel>Telepon</FieldLabel>
        <input
          value={form.phone}
          onChange={(event) => setForm({ ...form, phone: event.target.value })}
          className={fieldCls}
        />
      </label>
      <label className="flex flex-col gap-1.5 sm:col-span-2">
        <FieldLabel>Alamat</FieldLabel>
        <textarea
          rows={2}
          value={form.address}
          onChange={(event) => setForm({ ...form, address: event.target.value })}
          className={`${fieldCls} h-auto py-2`}
        />
      </label>
      <div className="sm:col-span-2">
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving ? <Loader2 className="size-3.5 animate-spin" /> : null}
          Simpan perubahan
        </button>
      </div>
    </form>
  );
}
