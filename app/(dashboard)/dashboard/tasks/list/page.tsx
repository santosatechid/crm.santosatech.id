import { redirect } from "next/navigation";

import { PageHeader } from "@/components/crm/primitives";
import { SegTabs } from "@/components/crm/tabs";
import { TaskDialog } from "@/components/crm/taskDialog";
import { TasksTable } from "@/components/crm/tasksTable";
import { taskTabs } from "@/components/layout/navItems";
import { listCustomersLite, listTasks, taskCounts } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";

export const dynamic = "force-dynamic";

export default async function TaskListPage() {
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
        eyebrow="Tugas · Semua"
        title="Semua tugas"
        description={`${counts.total} tugas · ${counts.overdue} lewat tenggat · ${counts.done} selesai.`}
        actions={
          <>
            <SegTabs items={taskTabs} />
            <TaskDialog customers={customers} />
          </>
        }
      />
      <TasksTable tasks={tasks} />
    </div>
  );
}
