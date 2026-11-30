import { redirect } from "next/navigation";

import { InvoiceForm } from "@/components/crm/invoiceForm";
import { listCustomersLite } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";

export const dynamic = "force-dynamic";

export default async function NewInvoicePage() {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");

  const customers = await listCustomersLite(workspace.clientId);
  return <InvoiceForm customers={customers} />;
}
