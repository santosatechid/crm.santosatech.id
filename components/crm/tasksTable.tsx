"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Flag, Search } from "lucide-react";

import { Initials, Pill, Td, Th, fieldCls } from "@/components/crm/primitives";
import { RowActions } from "@/components/crm/rowActions";
import {
  type Priority,
  type Task,
  taskStatusLabel,
  taskTone,
} from "@/lib/crm/data";
import { cn } from "@/lib/shadcn/utils";

const PRIORITY_COLOR: Record<Priority, string> = {
  Tinggi: "text-destructive",
  Sedang: "text-warning",
  Rendah: "text-white/35",
};

/** Filterable task table. Every filter narrows the same local list. */
export function TasksTable({ tasks, mine }: { tasks: Task[]; mine?: boolean }) {
  const [query, setQuery] = useState("");
  const [assignee, setAssignee] = useState("Semua");
  const [client, setClient] = useState("Semua");
  const [status, setStatus] = useState("Semua");

  const assignees = useMemo(
    () => ["Semua", ...Array.from(new Set(tasks.map((t) => t.assignee)))],
    [tasks],
  );
  const clientNames = useMemo(
    () => ["Semua", ...Array.from(new Set(tasks.map((t) => t.client)))],
    [tasks],
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter(
      (t) =>
        (assignee === "Semua" || t.assignee === assignee) &&
        (client === "Semua" || t.client === client) &&
        (status === "Semua" || taskStatusLabel(t.status) === status) &&
        (!q || t.title.toLowerCase().includes(q)),
    );
  }, [assignee, client, query, status, tasks]);

  const filterSelect = (
    label: string,
    value: string,
    onChange: (v: string) => void,
    options: string[],
  ) => (
    <label className="flex items-center gap-1.5">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(fieldCls, "h-8 w-auto pr-6")}
      >
        {options.map((option, index) => (
          <option key={option} value={option}>
            {index === 0 ? label : option}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-col justify-between gap-2 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {filterSelect("Penanggung jawab", assignee, setAssignee, assignees)}
          {filterSelect("Klien", client, setClient, clientNames)}
          {filterSelect("Status", status, setStatus, ["Semua", "To Do", "Progress", "Selesai"])}
        </div>
        <div className="relative flex-1 lg:w-60">
          <Search className="pointer-events-none absolute top-2.5 left-2.5 size-3.5 text-white/30" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari tugas…"
            className={cn(fieldCls, "h-8 pl-8")}
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.02]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse">
            <thead>
              <tr>
                <Th className="pl-4">Tugas</Th>
                <Th>Klien</Th>
                <Th>Penanggung jawab</Th>
                <Th>Tenggat</Th>
                <Th>Prioritas</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((task) => (
                <tr key={task.id} className="border-t border-white/[0.05] transition-colors hover:bg-white/[0.03]">
                  <Td className="pl-4">
                    <Link href={`/dashboard/tasks/${task.id}`} className="flex items-center gap-2">
                      <span
                        className={cn(
                          "flex size-3.5 shrink-0 items-center justify-center rounded-[3px] border text-[8px]",
                          task.status === "done"
                            ? "border-success-border bg-success-surface text-success"
                            : "border-white/20",
                        )}
                      >
                        {task.status === "done" ? "✓" : null}
                      </span>
                      <span
                        className={cn(
                          "font-medium",
                          task.status === "done" ? "text-white/40 line-through" : "text-white",
                        )}
                      >
                        {task.title}
                      </span>
                    </Link>
                  </Td>
                  <Td className="text-white/45">{task.client}</Td>
                  <Td>
                    <span className="flex items-center gap-1.5">
                      <Initials text={task.assigneeInitials} className="size-5 rounded-full text-[8.5px]" />
                      {mine ? null : <span className="text-white/65">{task.assignee}</span>}
                    </span>
                  </Td>
                  <Td className={/Hari ini|lewat|kemarin/i.test(task.due) ? "text-destructive-strong" : "text-white/55"}>
                    {task.due}
                  </Td>
                  <Td>
                    <span className="flex items-center gap-1.5 text-[10.5px]">
                      <Flag className={cn("size-3", PRIORITY_COLOR[task.priority])} />
                      {task.priority}
                    </span>
                  </Td>
                  <Td>
                    <Pill tone={taskTone(task.status)}>{taskStatusLabel(task.status)}</Pill>
                  </Td>
                  <Td className="text-right">
                    <RowActions
                      detailHref={`/dashboard/tasks/${task.id}`}
                      editHref={`/dashboard/tasks/${task.id}`}
                      deletePath={`/api/tasks/${task.id}`}
                      ariaLabel={`Aksi ${task.title}`}
                    />
                  </Td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr>
                  <Td colSpan={6} className="py-10 text-center text-white/35">
                    Tidak ada tugas yang cocok.
                  </Td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <div className="border-t border-white/[0.06] px-4 py-2 text-[10.5px] text-white/35">
          Menampilkan {rows.length} dari {tasks.length} tugas
        </div>
      </div>
    </div>
  );
}
