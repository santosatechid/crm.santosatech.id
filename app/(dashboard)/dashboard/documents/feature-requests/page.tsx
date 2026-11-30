import { redirect } from "next/navigation";

import { FeatureRequestForm } from "@/components/crm/featureRequestForm";
import { listCustomersLite } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";

export const dynamic = "force-dynamic";

export default async function FeatureRequestPage() {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");

  const customers = await listCustomersLite(workspace.clientId);
  return <FeatureRequestForm customers={customers} />;
}
