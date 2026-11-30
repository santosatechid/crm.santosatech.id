"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { btnPrimary, fieldCls } from "@/components/crm/primitives";
import { crmRequest } from "@/lib/crm/client";
import { cn } from "@/lib/shadcn/utils";

/** Adds one timeline note to a customer. */
export function CustomerNoteForm({ customerId }: { customerId: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (text.trim().length < 2) {
      toast.error("Catatan minimal 2 karakter.");
      return;
    }

    setSaving(true);
    try {
      await crmRequest(`/api/customers/${customerId}/activities`, "POST", {
        text,
        author: "Anda",
        kind: "note",
      });
      setText("");
      toast.success("Catatan ditambahkan.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menambah catatan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 px-4 pb-3">
      <textarea
        rows={2}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Tulis catatan interaksi…"
        aria-label="Catatan klien"
        className={cn(fieldCls, "h-auto py-2")}
      />
      <div className="flex justify-end">
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving ? <Loader2 className="size-3.5 animate-spin" /> : null}
          Simpan catatan
        </button>
      </div>
    </form>
  );
}
