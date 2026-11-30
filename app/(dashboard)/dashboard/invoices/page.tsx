import Link from "next/link";
import { Download, Plus } from "lucide-react";
import { redirect } from "next/navigation";

import { InvoicesTable } from "@/components/crm/invoicesTable";
import { PageHeader, btnGhost, btnPrimary } from "@/components/crm/primitives";
import { SegTabs } from "@/components/crm/tabs";
import { listInvoices } from "@/lib/crm/repo";
import { idrShort } from "@/lib/crm/data";
import { getWorkspace } from "@/lib/crm/workspace";

export const dynamic = "force-dynamic";

export default async function InvoicePage() {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");

  const invoices = await listInvoices(workspace.clientId);
  const outstanding = invoices.reduce(
    (sum, invoice) => sum + Math.max(invoice.total - invoice.paid, 0),
    0,
  );
  const dueCount = invoices.filter((invoice) => invoice.status === "Jatuh tempo").length;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Invoicing"
        title="Invoice"
        description={`${invoices.length} invoice · ${idrShort(outstanding)} belum dibayar · ${dueCount} jatuh tempo.`}
        actions={
          <>
            <SegTabs
              items={[
                { label: "Daftar", href: "/dashboard/invoices" },
                { label: "Papan", href: "/dashboard/invoices/board" },
              ]}
            />
            <button type="button" className={btnGhost}>
              <Download className="size-3.5" />
              Ekspor
            </button>
            <Link href="/dashboard/invoices/new" className={btnPrimary}>
              <Plus className="size-3.5" />
              Buat invoice
            </Link>
          </>
        }
      />
      <InvoicesTable invoices={invoices} />
    </div>
  );
}
