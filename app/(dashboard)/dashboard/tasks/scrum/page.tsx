import { CalendarDays, Flag } from "lucide-react";
import { redirect } from "next/navigation";

import { Initials, Panel, Pill } from "@/components/crm/primitives";
import { SegTabs } from "@/components/crm/tabs";
import { TaskDialog } from "@/components/crm/taskDialog";
import { taskTabs } from "@/components/layout/navItems";
import { type Task, priorityTone, taskColumns } from "@/lib/crm/data";
import { listCustomersLite, listTasks, taskCounts } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";
import { cn } from "@/lib/shadcn/utils";

export const dynamic = "force-dynamic";

const POINTS: Record<Task["priority"], number> = { Tinggi: 3, Sedang: 2, Rendah: 1 };

const COLUMN_TONE = {
  todo: "bg-white/35",
  progress: "bg-info",
  done: "bg-success",
} as const;

export default async function ScrumPage() {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");

  const [tasks, customers, counts] = await Promise.all([
    listTasks(workspace.clientId),
    listCustomersLite(workspace.clientId),
    taskCounts(workspace.clientId),
  ]);

  const columns = taskColumns.map((column) => {
    const items = tasks.filter((task) => task.status === column.status);
    return {
      ...column,
      items,
      points: items.reduce((sum, task) => sum + POINTS[task.priority], 0),
    };
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="mb-1.5 text-[10px] font-medium tracking-[0.12em] text-white/35 uppercase">
            Tugas · Scrum
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[24px] leading-none font-semibold tracking-[-0.02em] text-white">
              Sprint berjalan
            </h1>
            <Pill tone="blue">{counts.active} tugas aktif</Pill>
            <Pill tone={counts.overdue > 0 ? "red" : "green"}>
              <Flag className="size-2.5" />
              {counts.overdue} lewat tenggat
            </Pill>
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-white/30">
            <CalendarDays className="size-3" />
            {counts.total} tugas · {counts.done} selesai · semua klien
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SegTabs items={taskTabs} />
          <TaskDialog customers={customers} />
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        {columns.map((column) => (
          <Panel key={column.status} className="flex min-h-[420px] flex-col">
            <div className="flex items-center justify-between px-3.5 py-3">
              <div className="flex items-center gap-2 text-[11.5px] font-semibold text-white/80">
                <span className={cn("size-1.5 rounded-full", COLUMN_TONE[column.status])} />
                {column.title}
                <span className="text-[10px] font-normal text-white/30">{column.points} poin</span>
              </div>
              <span className="rounded bg-white/[0.06] px-1.5 text-[10px] text-white/45">
                {column.items.length}
              </span>
            </div>
            <div className="flex flex-1 flex-col gap-2 px-2.5 pb-2.5">
              {column.items.map((task) => (
                <div
                  key={task.id}
                  className="rounded-lg border border-white/[0.08] bg-white/[0.04] p-2.5"
                >
                  <p className="text-[11.5px] leading-snug font-medium text-white">{task.title}</p>
                  <p className="mt-0.5 text-[10px] text-white/40">{task.client}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <Initials
                      text={task.assigneeInitials || "—"}
                      className="size-5 rounded-full text-[8px]"
                    />
                    <Pill tone={priorityTone(task.priority)} dot={false}>
                      {task.priority}
                    </Pill>
                  </div>
                </div>
              ))}
              {column.items.length === 0 ? (
                <p className="rounded-lg border border-dashed border-white/[0.08] px-2 py-6 text-center text-[10.5px] text-white/25">
                  Tidak ada tugas
                </p>
              ) : null}
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
