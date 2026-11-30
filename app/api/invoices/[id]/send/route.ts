import { prisma } from "@/services/prisma";
import { withWorkspace } from "@/lib/crm/route";
import { formatDate } from "@/lib/crm/format";
import { invoicePublicUrl } from "@/lib/crm/invoiceLink";
import { itemsTotal } from "@/lib/crm/payments";
import { sendInvoiceEmail } from "@/services/mail/resend";

/**
 * Sends the invoice to the customer's billing contact through Resend and
 * records the transition Draft → Terkirim. Overdue or partially paid invoices
 * keep their status; only the email is (re)sent.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return withWorkspace(request, async (workspace) => {
    const { id } = await params;

    const invoice = await prisma.invoice.findFirst({
      where: { id, workspaceId: workspace.clientId },
      include: { customer: { select: { name: true, email: true } } },
    });
    if (!invoice) {
      return Response.json({ success: false, message: "Invoice tidak ditemukan" }, { status: 404 });
    }
    if (invoice.status === "Lunas" || invoice.status === "Dibatalkan") {
      return Response.json(
        { success: false, message: `Invoice berstatus ${invoice.status} tidak perlu dikirim.` },
        { status: 400 },
      );
    }

    const to = invoice.customer.email?.trim();
    if (!to) {
      return Response.json(
        {
          success: false,
          message: "Klien ini belum punya email. Isi email klien dulu sebelum mengirim.",
        },
        { status: 400 },
      );
    }

    const office = await prisma.client.findUnique({
      where: { id: workspace.clientId },
      select: { name: true },
    });

    const sent = await sendInvoiceEmail({
      to,
      customerName: invoice.customer.name,
      workspaceName: office?.name ?? workspace.name,
      number: invoice.number,
      total: itemsTotal(invoice.items),
      dueDate: formatDate(invoice.dueDate),
      url: invoicePublicUrl(invoice.id),
    });
    if (!sent.ok) {
      return Response.json(
        { success: false, message: `Email gagal dikirim: ${sent.error}` },
        { status: 502 },
      );
    }

    if (invoice.status === "Draft") {
      await prisma.invoice.update({ where: { id: invoice.id }, data: { status: "Terkirim" } });
    }

    return Response.json({ success: true, data: { sentTo: to } });
  });
}
