import { CalendarDays } from "lucide-react";
import { redirect } from "next/navigation";

import {
  Initials,
  PageHeader,
  Panel,
  PanelBody,
  PanelHead,
  Row,
  btnGhost,
} from "@/components/crm/primitives";
import { SegTabs } from "@/components/crm/tabs";
import { TaskDialog } from "@/components/crm/taskDialog";
import { taskTabs } from "@/components/layout/navItems";
import { listCustomersLite, listTasks, taskCounts } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";
import { cn } from "@/lib/shadcn/utils";

export const dynamic = "force-dynamic";

const GROUPS = [
  { key: "today", title: "Hari ini", hint: "Jadwal terdekat", test: (due: string) => due.startsWith("Hari ini") },
  { key: "tomorrow", title: "Besok", hint: "Persiapan", test: (due: string) => due.startsWith("Besok") },
  {
    key: "week",
    title: "Minggu ini",
    hint: "Sisanya",
    test: (due: string) =>
      !due.startsWith("Hari ini") && !due.startsWith("Besok") && !due.startsWith("Selesai"),
  },
] as const;

export default async function MyTasksPage() {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");

  const [tasks, customers, counts] = await Promise.all([
    listTasks(workspace.clientId),
    listCustomersLite(workspace.clientId),
    taskCounts(workspace.clientId),
  ]);

  const done = tasks.filter((task) => task.status === "done");
  const active = tasks.filter((task) => task.status !== "done");

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Tugas"
        title="Tugas saya"
        description={`${counts.active} tugas aktif · ${counts.overdue} lewat tenggat · diurutkan berdasarkan tenggat terdekat.`}
        actions={
          <>
            <SegTabs items={taskTabs} />
            <button type="button" className={btnGhost}>
              <CalendarDays className="size-3.5" />
              Kalender
            </button>
            <TaskDialog customers={customers} />
          </>
        }
      />

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          {GROUPS.map((group) => {
            const rows = active.filter((task) => group.test(task.due));
            if (rows.length === 0) return null;
            return (
              <Panel key={group.key}>
                <PanelHead
                  title={
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          "size-1.5 rounded-full",
                          group.key === "today"
                            ? "bg-destructive"
                            : group.key === "tomorrow"
                              ? "bg-warning"
                              : "bg-info",
                        )}
                      />
                      {group.title}
                      <span className="text-[10px] font-normal text-white/30">{rows.length}</span>
                    </span>
                  }
                  hint={group.hint}
                />
                <div className="px-4">
                  {rows.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center gap-2.5 border-t border-white/[0.05] py-2.5 first:border-t-0"
                    >
                      <span className="flex size-3.5 shrink-0 items-center justify-center rounded-[3px] border border-white/20" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11.5px] font-medium text-white/85">{task.title}</p>
                        <p className="truncate text-[10px] text-white/35">{task.client}</p>
                      </div>
                      <span className="shrink-0 text-[10px] text-white/30">
                        {task.due.split("·")[0].trim()}
                      </span>
                      <span
                        className={cn(
                          "w-10 shrink-0 text-right text-[10.5px] font-medium",
                          task.priority === "Tinggi" ? "text-destructive-strong" : "text-white/55",
                        )}
                      >
                        {task.due.includes("·") ? task.due.split("·")[1].trim() : "—"}
                      </span>
                    </div>
                  ))}
                </div>
              </Panel>
            );
          })}
        </div>

        <div className="space-y-3">
          <Panel>
            <PanelHead title="Ringkasan" />
            <PanelBody className="space-y-2 py-3">
              <Row>
                <span className="flex items-center gap-1.5 text-[10.5px] text-white/50">
                  <span className="size-1.5 rounded-full bg-success" />
                  Selesai
                </span>
                <span className="text-[11.5px] font-medium text-white">{counts.done} tugas</span>
              </Row>
              <Row>
                <span className="flex items-center gap-1.5 text-[10.5px] text-white/50">
                  <span className="size-1.5 rounded-full bg-destructive" />
                  Lewat tenggat
                </span>
                <span className="text-[11.5px] font-medium text-white">{counts.overdue} tugas</span>
              </Row>
              <Row>
                <span className="flex items-center gap-1.5 text-[10.5px] text-white/50">
                  <span className="size-1.5 rounded-full bg-white/35" />
                  Total
                </span>
                <span className="text-[11.5px] font-medium text-white">{counts.total} tugas</span>
              </Row>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Selesai terakhir" />
            <PanelBody className="space-y-2 py-3">
              {done.slice(0, 6).map((task) => (
                <div key={`done-${task.id}`} className="flex items-center gap-2">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-success-border bg-success-surface text-[9px] text-success">
                    ✓
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] text-white/75">{task.title}</p>
                    <p className="text-[9.5px] text-white/30">{task.due}</p>
                  </div>
                </div>
              ))}
              {done.length === 0 ? (
                <p className="text-[10.5px] text-white/30">Belum ada tugas selesai.</p>
              ) : null}
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Anggota" hint={`${new Set(tasks.map((task) => task.assignee)).size} orang`} />
            <PanelBody className="flex flex-wrap gap-2 py-3">
              {[...new Map(tasks.map((task) => [task.assigneeInitials, task.assignee])).entries()].map(
                ([initials, name]) => (
                  <span
                    key={initials}
                    className="flex items-center gap-1.5 rounded-full border border-white/[0.08] py-1 pr-2 pl-1"
                  >
                    <Initials text={initials} className="size-5 rounded-full text-[8px]" />
                    <span className="text-[10px] text-white/55">{name}</span>
                  </span>
                ),
              )}
              <span className="rounded-full border border-dashed border-white/10 px-2 py-1">
                <TaskDialog customers={customers} label="Tambah" variant="ghost" />
              </span>
            </PanelBody>
          </Panel>
        </div>
      </div>
    </div>
  );
}
