"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";

import { FieldLabel, btnGhost, btnPrimary, fieldCls } from "@/components/crm/primitives";
import { crmRequest } from "@/lib/crm/client";
import { cn } from "@/lib/shadcn/utils";

/** Create-customer dialog used by the client list screen. */
export function CustomerDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    industry: "",
    email: "",
    phone: "",
    address: "",
    status: "Prospek",
  });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (form.name.trim().length < 2) {
      toast.error("Nama klien minimal 2 karakter.");
      return;
    }

    setSaving(true);
    try {
      await crmRequest("/api/customers", "POST", {
        name: form.name,
        industry: form.industry || undefined,
        email: form.email || undefined,
        phone: form.phone || undefined,
        address: form.address || undefined,
        status: form.status,
        tags: [],
      });
      toast.success("Klien ditambahkan.");
      setOpen(false);
      setForm({ ...form, name: "", email: "", phone: "", address: "" });
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menambah klien.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <button type="button" className={btnPrimary} onClick={() => setOpen(true)}>
        <Plus className="size-3.5" />
        Klien baru
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 pt-[8vh] backdrop-blur-sm">
          <div className="crm w-full max-w-lg rounded-2xl border border-white/10 bg-[#0d0d14] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Klien baru</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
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
                    onChange={(event) => setForm({ ...form, status: event.target.value })}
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
                <button type="button" className={btnGhost} onClick={() => setOpen(false)}>
                  Batal
                </button>
                <button type="submit" disabled={saving} className={btnPrimary}>
                  {saving ? <Loader2 className="size-3.5 animate-spin" /> : null}
                  Simpan klien
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
