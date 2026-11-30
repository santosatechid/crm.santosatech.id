import { z } from "zod";

import { prisma } from "@/services/prisma";
import { withWorkspace, parseJson } from "@/lib/crm/route";
import { invoiceStatusAfterPayment, itemsTotal } from "@/lib/crm/payments";

const paymentSchema = z.object({
  amount: z.number().positive("Nominal harus lebih dari 0"),
  method: z.string().trim().min(1).default("Transfer"),
  date: z.string().datetime().optional(),
  note: z.string().optional(),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return withWorkspace(request, async ({ clientId }) => {
    const invoice = await prisma.invoice.findFirst({
      where: { id, workspaceId: clientId },
      include: { payments: true },
    });
    if (!invoice) {
      return Response.json({ success: false, message: "Invoice tidak ditemukan" }, { status: 404 });
    }

    const parsed = await parseJson(request, paymentSchema);
    if (parsed.response) return parsed.response;

    const total = itemsTotal(invoice.items);
    const paid = invoice.payments.reduce((sum, payment) => sum + payment.amount, 0) + parsed.data.amount;
    if (paid > total) {
      return Response.json(
        { success: false, message: "Nominal melebihi sisa tagihan" },
        { status: 400 },
      );
    }

    const [payment] = await prisma.$transaction([
      prisma.payment.create({
        data: {
          invoiceId: id,
          amount: parsed.data.amount,
          method: parsed.data.method,
          note: parsed.data.note,
          date: parsed.data.date ? new Date(parsed.data.date) : new Date(),
        },
      }),
      prisma.invoice.update({
        where: { id },
        data: { status: invoiceStatusAfterPayment(invoice.dueDate, total, paid) },
      }),
    ]);

    return Response.json({ success: true, data: payment }, { status: 201 });
  });
}
