import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { InvoiceSheet } from "@/components/crm/invoiceSheet";
import { PrintButton } from "@/components/crm/printButton";
import { getCustomerDetail, getInvoiceDetail } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";
import { prisma } from "@/services/prisma";

export const dynamic = "force-dynamic";

/**
 * Print-friendly invoice sheet for the signed-in workspace. "Unduh PDF" opens
 * this page and the browser's print dialog saves it as PDF.
 */
export default async function InvoicePrintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");

  const { id } = await params;
  const invoice = await getInvoiceDetail(workspace.clientId, id);
  if (!invoice) notFound();

  const [customer, office] = await Promise.all([
    getCustomerDetail(workspace.clientId, invoice.clientId),
    prisma.client.findUnique({
      where: { id: workspace.clientId },
select: {
          name: true,
          email: true,
          phone: true,
          address: true,
          logoUrl: true,
          signatureUrl: true,
          signerName: true,
          signerTitle: true,
          bank: true,
          accountNumber: true,
          accountName: true,
        },
    }),
  ]);

  return (
    <div className="min-h-svh bg-neutral-100 text-neutral-900 print:bg-white">
      <div className="mx-auto flex max-w-[820px] items-center justify-between px-6 py-4 print:hidden">
        <Link
          href={`/dashboard/invoices/${invoice.id}`}
          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-neutral-600 hover:text-neutral-900"
        >
          <ArrowLeft className="size-3.5" />
          Kembali ke invoice
        </Link>
        <PrintButton />
      </div>

      <InvoiceSheet invoice={invoice} customer={customer} office={office} />
    </div>
  );
}
