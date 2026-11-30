"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";

import { FieldLabel, btnGhost, btnPrimary, fieldCls } from "@/components/crm/primitives";
import { crmRequest } from "@/lib/crm/client";
import { cn } from "@/lib/shadcn/utils";

const PRIORITIES = ["Rendah", "Sedang", "Tinggi"] as const;
const STATUSES = [
  { value: "todo", label: "To Do" },
  { value: "progress", label: "Progress" },
  { value: "done", label: "Selesai" },
] as const;

/** Create-task dialog shared by the board, list and "my tasks" screens. */
export function TaskDialog({
  customers,
  defaultStatus = "todo",
  label = "Tugas baru",
  variant = "primary",
}: {
  customers: { id: string; name: string }[];
  defaultStatus?: "todo" | "progress" | "done";
  label?: string;
  variant?: "primary" | "ghost";
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<{
    title: string;
    customerId: string;
    assignee: string;
    due: string;
    dueDate: string;
    priority: string;
    status: "todo" | "progress" | "done";
    description: string;
  }>({
    title: "",
    customerId: "",
    assignee: "",
    due: "",
    dueDate: "",
    priority: "Sedang",
    status: defaultStatus,
    description: "",
  });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (form.title.trim().length < 2) {
      toast.error("Judul tugas minimal 2 karakter.");
      return;
    }

    setSaving(true);
    try {
      await crmRequest("/api/tasks", "POST", {
        title: form.title,
        customerId: form.customerId || null,
        assignee: form.assignee,
        assigneeInitials: form.assignee
          .split(" ")
          .map((part) => part[0])
          .join("")
          .slice(0, 2)
          .toUpperCase(),
        due: form.due,
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
        priority: form.priority,
        status: form.status,
        description: form.description,
        tags: [],
      });
      toast.success("Tugas dibuat.");
      setOpen(false);
      setForm({ ...form, title: "", due: "", dueDate: "", description: "" });
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal membuat tugas.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <button type="button" className={variant === "primary" ? btnPrimary : btnGhost} onClick={() => setOpen(true)}>
        <Plus className="size-3.5" />
        {label}
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 pt-[8vh] backdrop-blur-sm">
          <div className="crm w-full max-w-lg rounded-2xl border border-white/10 bg-[#0d0d14] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Tugas baru</h2>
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
                <FieldLabel>Judul</FieldLabel>
                <input
                  autoFocus
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  placeholder="Kirim invoice termin 2"
                  className={fieldCls}
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <FieldLabel>Klien</FieldLabel>
                  <select
                    value={form.customerId}
                    onChange={(event) => setForm({ ...form, customerId: event.target.value })}
                    className={fieldCls}
                  >
                    <option value="">Internal</option>
                    {customers.map((customer) => (
                      <option key={customer.id} value={customer.id}>
                        {customer.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <FieldLabel>Penanggung jawab</FieldLabel>
                  <input
                    value={form.assignee}
                    onChange={(event) => setForm({ ...form, assignee: event.target.value })}
                    placeholder="Sari Wulandari"
                    className={fieldCls}
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <FieldLabel>Tenggat</FieldLabel>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
                    className={cn(fieldCls, "[color-scheme:dark]")}
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <FieldLabel>Prioritas</FieldLabel>
                  <select
                    value={form.priority}
                    onChange={(event) => setForm({ ...form, priority: event.target.value })}
                    className={fieldCls}
                  >
                    {PRIORITIES.map((priority) => (
                      <option key={priority}>{priority}</option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <FieldLabel>Status</FieldLabel>
                  <select
                    value={form.status}
                    onChange={(event) =>
                      setForm({ ...form, status: event.target.value as "todo" | "progress" | "done" })
                    }
                    className={fieldCls}
                  >
                    {STATUSES.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <FieldLabel>Catatan tenggat</FieldLabel>
                  <input
                    value={form.due}
                    onChange={(event) => setForm({ ...form, due: event.target.value })}
                    placeholder="Besok · 10.00"
                    className={fieldCls}
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <FieldLabel>Deskripsi</FieldLabel>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                  className={cn(fieldCls, "h-auto py-2")}
                />
              </label>

              <div className="flex justify-end gap-2 pt-1">
                <button type="button" className={btnGhost} onClick={() => setOpen(false)}>
                  Batal
                </button>
                <button type="submit" disabled={saving} className={btnPrimary}>
                  {saving ? <Loader2 className="size-3.5 animate-spin" /> : null}
                  Simpan tugas
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
