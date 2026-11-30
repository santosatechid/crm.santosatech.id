"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { btnGhost, fieldCls } from "@/components/crm/primitives";
import { crmRequest } from "@/lib/crm/client";
import { type TaskStatus } from "@/lib/crm/data";
import { cn } from "@/lib/shadcn/utils";

/** Status control for one task: a select plus the "mark done" shortcut. */
export function TaskStatusControl({ taskId, status }: { taskId: string; status: TaskStatus }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [saving, setSaving] = useState(false);

  const update = async (next: TaskStatus) => {
    if (next === status) return;
    setSaving(true);
    try {
      await crmRequest(`/api/tasks/${taskId}`, "PATCH", { status: next });
      toast.success("Status tugas diperbarui.");
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memperbarui status.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <select
        aria-label="Status tugas"
        value={status}
        disabled={saving || pending}
        onChange={(event) => update(event.target.value as TaskStatus)}
        className={cn(fieldCls, "h-8 w-32")}
      >
        <option value="todo">To Do</option>
        <option value="progress">Progress</option>
        <option value="done">Selesai</option>
      </select>
      {status !== "done" ? (
        <button type="button" className={btnGhost} disabled={saving} onClick={() => update("done")}>
          ✓ Tandai selesai
        </button>
      ) : null}
    </div>
  );
}
