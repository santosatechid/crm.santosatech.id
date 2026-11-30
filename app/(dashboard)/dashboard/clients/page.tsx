import { Download } from "lucide-react";
import { redirect } from "next/navigation";

import { ClientsTable } from "@/components/crm/clientsTable";
import { CustomerDialog } from "@/components/crm/customerDialog";
import { PageHeader, btnGhost } from "@/components/crm/primitives";
import { listCustomers } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";

export const dynamic = "force-dynamic";

export default async function KlienPage() {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");

  const clients = await listCustomers(workspace.clientId);
  const active = clients.filter((client) => client.status === "Aktif").length;
  const prospects = clients.filter((client) => client.status === "Prospek").length;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CRM"
        title="Klien"
        description={`${clients.length} klien · ${active} aktif · ${prospects} prospek.`}
        actions={
          <>
            <button type="button" className={btnGhost}>
              <Download className="size-3.5" />
              Ekspor
            </button>
            <CustomerDialog />
          </>
        }
      />
      <ClientsTable clients={clients} />
    </div>
  );
}
