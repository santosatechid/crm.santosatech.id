"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { fieldCls } from "@/components/crm/primitives";
import { crmRequest } from "@/lib/crm/client";
import { type DocStatus } from "@/lib/crm/data";
import { cn } from "@/lib/shadcn/utils";

/** Document status control: Draf → Menunggu → Ditandatangani / Kedaluwarsa. */
export function DocStatusControl({ documentId, status }: { documentId: string; status: DocStatus }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const update = async (next: DocStatus) => {
    if (next === status) return;
    setSaving(true);
    try {
      await crmRequest(`/api/documents/${documentId}`, "PATCH", { status: next });
      toast.success(`Status dokumen: ${next}.`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memperbarui dokumen.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <select
      aria-label="Status dokumen"
      value={status}
      disabled={saving}
      onChange={(event) => update(event.target.value as DocStatus)}
      className={cn(fieldCls, "h-8 w-40")}
    >
      <option value="Draf">Draf</option>
      <option value="Menunggu">Menunggu</option>
      <option value="Ditandatangani">Ditandatangani</option>
      <option value="Kedaluwarsa">Kedaluwarsa</option>
    </select>
  );
}
