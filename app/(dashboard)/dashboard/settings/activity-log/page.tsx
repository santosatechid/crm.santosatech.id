import { redirect } from "next/navigation";

import { ActivityLogTable, type LogRow } from "@/components/crm/activityLogTable";
import { SegTabs } from "@/components/crm/tabs";
import { PageHeader, Panel, PanelBody, PanelHead } from "@/components/crm/primitives";
import { formatDate } from "@/lib/crm/format";
import { getWorkspace } from "@/lib/crm/workspace";
import { prisma } from "@/services/prisma";

const TABS = [
  { label: "Anggota & peran", href: "/dashboard/settings" },
  { label: "Profil kantor", href: "/dashboard/settings/office-profile" },
  { label: "Log aktivitas", href: "/dashboard/settings/activity-log" },
];

export const dynamic = "force-dynamic";

export default async function ActivityLogPage() {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");

  const logs = await prisma.workspaceLog.findMany({
    where: { workspaceId: workspace.clientId },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  const rows: LogRow[] = logs.map((log) => ({
    id: log.id,
    actor: log.actor,
    action: log.action,
    target: log.target,
    status: log.status,
    createdAt: formatDate(log.createdAt),
  }));

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Pengaturan"
        title="Log aktivitas"
        description="Setiap pembuatan, perubahan, dan penghapusan di workspace — tercatat otomatis dan tidak bisa diubah."
      />
      <Panel>
        <PanelHead title={`${rows.length} kejadian terakhir`} />
        <PanelBody className="py-3">
          <ActivityLogTable logs={rows} />
        </PanelBody>
      </Panel>
      <div className="flex items-center gap-2 border-t border-white/[0.06] pt-3">
        <SegTabs items={TABS} />
      </div>
    </div>
  );
}
