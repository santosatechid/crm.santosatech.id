import { redirect } from "next/navigation";

import { InvoiceForm } from "@/components/crm/invoiceForm";
import { getWorkspaceSettings, listCustomersLite } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";

export const dynamic = "force-dynamic";

export default async function NewInvoicePage() {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");

  const [customers, settings] = await Promise.all([
    listCustomersLite(workspace.clientId),
    getWorkspaceSettings(workspace.clientId),
  ]);

  const parsedTax = Number.parseFloat(settings?.taxDefault ?? "");
  const note = settings?.accountNumber
    ? `Pembayaran ke ${settings.bank || "bank"} ${settings.accountNumber}${
        settings.accountName ? ` a.n. ${settings.accountName}` : ""
      }.`
    : "";

  return (
    <InvoiceForm
      customers={customers}
      taxPercent={Number.isFinite(parsedTax) ? parsedTax : 11}
      note={note}
    />
  );
}
