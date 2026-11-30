import { Users } from "lucide-react";
import { redirect } from "next/navigation";

import { PageHeader, btnGhost } from "@/components/crm/primitives";
import { SegTabs } from "@/components/crm/tabs";
import { TaskBoard } from "@/components/crm/taskBoard";
import { TaskDialog } from "@/components/crm/taskDialog";
import { taskTabs } from "@/components/layout/navItems";
import { listCustomersLite, listTasks, taskCounts } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";

export const dynamic = "force-dynamic";

export default async function TaskBoardPage() {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");

  const [tasks, customers, counts] = await Promise.all([
    listTasks(workspace.clientId),
    listCustomersLite(workspace.clientId),
    taskCounts(workspace.clientId),
  ]);

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Tugas · Papan"
        title="Papan proyek"
        description={`${counts.active} tugas aktif · ${counts.overdue} lewat tenggat · semua klien`}
        actions={
          <>
            <SegTabs items={taskTabs} />
            <button type="button" className={btnGhost}>
              <Users className="size-3.5" />
              Semua anggota
            </button>
            <TaskDialog customers={customers} />
          </>
        }
      />
      <TaskBoard initial={tasks} />

    </div>
  );
}
