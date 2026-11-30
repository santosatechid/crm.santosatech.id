import { notFound } from "next/navigation";

import { InvoiceSheet } from "@/components/crm/invoiceSheet";
import { PrintButton } from "@/components/crm/printButton";
import { readInvoiceToken } from "@/lib/crm/invoiceLink";
import { getCustomerDetail, getInvoiceDetail } from "@/lib/crm/repo";
import { prisma } from "@/services/prisma";

export const dynamic = "force-dynamic";

/**
 * Public invoice view reached from the email link. Access is granted by the
 * HMAC signature in the token, not by a session, so the client needs no
 * account. Nothing here is editable.
 */
export default async function PublicInvoicePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const invoiceId = readInvoiceToken(token);
  if (!invoiceId) notFound();

  const found = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    select: { workspaceId: true },
  });
  if (!found) notFound();

  const invoice = await getInvoiceDetail(found.workspaceId, invoiceId);
  if (!invoice) notFound();

  const [customer, office] = await Promise.all([
    getCustomerDetail(found.workspaceId, invoice.clientId),
    prisma.client.findUnique({
      where: { id: found.workspaceId },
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
        <p className="text-[11px] font-medium text-neutral-500">Invoice {invoice.number}</p>
        <PrintButton label="Simpan PDF" />
      </div>

      <InvoiceSheet invoice={invoice} customer={customer} office={office} />
    </div>
  );
}
