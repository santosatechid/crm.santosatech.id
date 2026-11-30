import Link from "next/link";
import { ChevronRight, Download, Plus } from "lucide-react";
import { redirect } from "next/navigation";

import { InvoiceBoard } from "@/components/crm/invoiceBoard";
import { PageHeader, btnGhost, btnPrimary } from "@/components/crm/primitives";
import { SegTabs } from "@/components/crm/tabs";
import { idrShort } from "@/lib/crm/data";
import { listInvoices } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";

export const dynamic = "force-dynamic";

export default async function InvoiceBoardPage() {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");
  const invoices = await listInvoices(workspace.clientId);
  const outstanding = invoices.reduce(
    (sum, invoice) => sum + Math.max(invoice.total - invoice.paid, 0),
    0,
  );

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Invoicing · Papan"
        title="Papan invoice"
        description={`${invoices.length} invoice · ${idrShort(outstanding)} belum dibayar. Tarik kartu untuk mengubah status.`}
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

      <InvoiceBoard initial={invoices} />

      <p className="flex items-center gap-1 text-[10px] text-white/35">
        Tarik ke Terkirim atau Dibatalkan. Sebagian, Lunas, dan Jatuh tempo dihitung dari pembayaran
        dan tanggal jatuh tempo.
        <ChevronRight className="size-3" />
        <Link href="/dashboard/invoices" className="underline underline-offset-2 hover:text-white/70">
          Lihat daftar
        </Link>
      </p>
    </div>
  );
}
