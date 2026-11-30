"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { GripVertical } from "lucide-react";

import { Initials, Pill } from "@/components/crm/primitives";
import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanColumnHandle,
  KanbanItem,
  KanbanItemHandle,
  KanbanOverlay,
} from "@/components/reui/kanban";
import { cn } from "@/lib/shadcn/utils";
import { type Task, priorityTone, taskColumns } from "@/lib/crm/data";
import { groupTasksByStatus, type TaskColumns } from "@/lib/crm/taskBoard";
import { crmRequest } from "@/lib/crm/client";

/**
 * Kanban board for the tasks screen. Drag state lives in local state; the
 * persistence step waits for the tasks API, which is why there is no
 * `onValueCommit` yet.
 */
export function TaskBoard({ initial }: { initial: Task[] }) {
  const router = useRouter();
  const [columns, setColumns] = useState<TaskColumns>(() => groupTasksByStatus(initial));
  // dnd-kit adds roles/ARIA after mount; render on the client only so the
  // server HTML and the first client paint match.
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => setColumns(groupTasksByStatus(initial)), [initial]);

  if (!mounted) {
    return (
      <div className="grid gap-3 lg:grid-cols-3">
        {taskColumns.map((column) => (
          <div
            key={column.status}
            className="min-h-[420px] rounded-xl border border-white/[0.07] bg-white/[0.02]"
          />
        ))}
      </div>
    );
  }

  return (
    <Kanban
      value={columns}
      onValueChange={setColumns}
      getItemValue={(task) => task.id}
      restoreOnCancel
      onValueCommit={async (next, meta) => {
        if (meta.kind !== "item") return;
        try {
          await crmRequest(`/api/tasks/${String(meta.event.active.id)}`, "PATCH", {
            status: meta.overContainer,
            position: meta.overIndex,
          });
          router.refresh();
        } catch (error) {
          setColumns(groupTasksByStatus(initial));
          toast.error(error instanceof Error ? error.message : "Gagal memindahkan tugas.");
        }
      }}
    >
      <KanbanBoard className="gap-3">
        {taskColumns.map((col) => {
          const items = columns[col.status] ?? [];
          return (
            <KanbanColumn
              key={col.status}
              value={col.status}
              className="min-h-[420px] gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5"
            >
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-white/80">
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      col.status === "done"
                        ? "bg-success"
                        : col.status === "progress"
                          ? "bg-info"
                          : "bg-white/35",
                    )}
                  />
                  {col.title}
                </div>
                <div className="flex items-center gap-1">
                  <span className="rounded bg-white/[0.06] px-1.5 text-[10px] text-white/45">
                    {items.length}
                  </span>
                  <KanbanColumnHandle
                    aria-label={`Pindahkan kolom ${col.title}`}
                    className="grid size-5 place-items-center rounded text-white/30 hover:text-white/70"
                  >
                    <GripVertical className="size-3.5" />
                  </KanbanColumnHandle>
                </div>
              </div>

              <KanbanColumnContent value={col.status} className="min-h-[340px] gap-2">
                {items.map((task) => (
                  <KanbanItem key={task.id} value={task.id}>
                    <KanbanItemHandle>
                      <TaskCard task={task} />
                    </KanbanItemHandle>
                  </KanbanItem>
                ))}
                {items.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-white/[0.08] px-2 py-6 text-center text-[10.5px] text-white/25">
                    Tarik kartu ke sini
                  </p>
                ) : null}
              </KanbanColumnContent>
            </KanbanColumn>
          );
        })}
      </KanbanBoard>

      <KanbanOverlay>
        {({ value, variant }) => {
          if (variant !== "item") return null;
          const task = Object.values(columns)
            .flat()
            .find((item) => item.id === String(value));
          return task ? (
            <div className="w-[300px] rotate-2 opacity-95">
              <TaskCard task={task} />
            </div>
          ) : null;
        }}
      </KanbanOverlay>
    </Kanban>
  );
}

function TaskCard({ task }: { task: Task }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-white/[0.08] bg-white/[0.04] p-2.5 transition-colors hover:border-white/[0.16] hover:bg-white/[0.06]">
      <Link
        href={`/dashboard/tasks/${task.id}`}
        className="text-[11.5px] leading-snug font-medium text-white hover:underline"
      >
        {task.title}
      </Link>
      <p className="text-[10px] text-white/40">{task.client}</p>
      <div className="flex flex-wrap gap-1">
        <Pill tone={priorityTone(task.priority)} dot={false}>
          {task.priority}
        </Pill>
        {task.tags.slice(0, 1).map((tag) => (
          <span
            key={tag}
            className="rounded border border-white/[0.08] px-1.5 py-0.5 text-[9.5px] text-white/40"
          >
            {tag}
          </span>
        ))}
      </div>
      <div className="mt-0.5 flex items-center justify-between">
        <Initials text={task.assigneeInitials} className="size-6 rounded-full text-[9px]" />
        <span className="text-[10px] text-white/35">{task.due}</span>
      </div>
    </div>
  );
}
