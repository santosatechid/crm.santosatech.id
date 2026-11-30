"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, X } from "lucide-react";
import { toast } from "sonner";

import { FieldLabel, btnGhost, btnPrimary, fieldCls } from "@/components/crm/primitives";
import { crmRequest } from "@/lib/crm/client";
import type { Client, ClientStatus } from "@/lib/crm/data";
import { cn } from "@/lib/shadcn/utils";

/** Repo maps missing columns to an em dash; the form must not submit that. */
const real = (value: string) => (value === "—" ? "" : value);

/**
 * Edit-customer dialog opened from the client list row menu. Only the fields
 * the PATCH endpoint accepts are editable; initials and "sejak" stay derived.
 */
export function EditCustomerDialog({ client, onClose }: { client: Client; onClose: () => void }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: client.name,
    industry: real(client.industry),
    email: real(client.email),
    phone: real(client.phone),
    address: real(client.address),
    status: client.status as ClientStatus,
  });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (form.name.trim().length < 2) {
      toast.error("Nama klien minimal 2 karakter.");
      return;
    }

    setSaving(true);
    try {
      await crmRequest(`/api/customers/${client.id}`, "PATCH", {
        name: form.name.trim(),
        industry: form.industry.trim() || null,
        email: form.email.trim() || null,
        phone: form.phone.trim() || null,
        address: form.address.trim() || null,
        status: form.status,
      });
      toast.success("Data klien diperbarui.");
      onClose();
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan klien.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 pt-[8vh] backdrop-blur-sm">
      <div className="crm w-full max-w-lg rounded-2xl border border-white/10 bg-[#0d0d14] p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">Edit klien</h2>
            <p className="mt-0.5 text-[10.5px] text-white/35">{client.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="grid size-7 place-items-center rounded-md text-white/40 hover:bg-white/[0.06] hover:text-white"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <label className="flex flex-col gap-1.5">
            <FieldLabel>Nama perusahaan</FieldLabel>
            <input
              autoFocus
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="PT Contoh Indonesia"
              className={fieldCls}
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <FieldLabel>Bidang usaha</FieldLabel>
              <input
                value={form.industry}
                onChange={(event) => setForm({ ...form, industry: event.target.value })}
                placeholder="Agensi"
                className={fieldCls}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <FieldLabel>Status</FieldLabel>
              <select
                value={form.status}
                onChange={(event) =>
                  setForm({ ...form, status: event.target.value as ClientStatus })
                }
                className={fieldCls}
              >
                <option value="Prospek">Prospek</option>
                <option value="Aktif">Aktif</option>
                <option value="Tidak aktif">Tidak aktif</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <FieldLabel>Email</FieldLabel>
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                placeholder="halo@kantor.id"
                className={fieldCls}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <FieldLabel>Telepon</FieldLabel>
              <input
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                placeholder="+62 21 …"
                className={fieldCls}
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <FieldLabel>Alamat</FieldLabel>
            <textarea
              rows={2}
              value={form.address}
              onChange={(event) => setForm({ ...form, address: event.target.value })}
              className={cn(fieldCls, "h-auto py-2")}
            />
          </label>

          <div className="flex justify-end gap-2 pt-1">
            <button type="button" className={btnGhost} onClick={onClose}>
              Batal
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? <Loader2 className="size-3.5 animate-spin" /> : null}
              Simpan perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
