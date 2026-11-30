import { z } from "zod";

import { prisma } from "@/services/prisma";
import { withWorkspace, parseJson } from "@/lib/crm/route";
import type { InvoiceStatus } from "@/lib/crm/data";
import { canChangeInvoiceStatus, invoiceMoveHint } from "@/lib/crm/invoiceStatus";

const itemSchema = z.object({
  description: z.string().trim().min(1),
  qty: z.number().positive(),
  price: z.number().nonnegative(),
});

const updateSchema = z.object({
  status: z.enum(["Draft", "Terkirim", "Sebagian", "Lunas", "Jatuh tempo", "Dibatalkan"]).optional(),
  note: z.string().nullable().optional(),
  dueDate: z.string().datetime().optional(),
  items: z.array(itemSchema).min(1).optional(),
});

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return withWorkspace(request, async ({ clientId }) => {
    const invoice = await prisma.invoice.findFirst({
      where: { id, workspaceId: clientId },
      include: { customer: { select: { name: true } }, payments: true },
    });
    if (!invoice) {
      return Response.json({ success: false, message: "Invoice tidak ditemukan" }, { status: 404 });
    }
    return Response.json({ success: true, data: invoice });
  });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return withWorkspace(request, async ({ clientId }) => {
    const parsed = await parseJson(request, updateSchema);
    if (parsed.response) return parsed.response;

    const existing = await prisma.invoice.findFirst({
      where: { id, workspaceId: clientId },
      select: { id: true, status: true },
    });
    if (!existing) {
      return Response.json({ success: false, message: "Invoice tidak ditemukan" }, { status: 404 });
    }

    const nextStatus = parsed.data.status;
    if (nextStatus && !canChangeInvoiceStatus(existing.status as InvoiceStatus, nextStatus)) {
      return Response.json(
        {
          success: false,
          message:
            invoiceMoveHint(existing.status as InvoiceStatus, nextStatus) ??
            "Status invoice tidak dapat diubah.",
        },
        { status: 400 },
      );
    }

    const invoice = await prisma.invoice.update({
      where: { id },
      data: {
        status: parsed.data.status,
        note: parsed.data.note,
        items: parsed.data.items,
        dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : undefined,
      },
    });
    return Response.json({ success: true, data: invoice });
  });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return withWorkspace(request, async ({ clientId }) => {
    const deleted = await prisma.invoice.deleteMany({ where: { id, workspaceId: clientId } });
    if (deleted.count === 0) {
      return Response.json({ success: false, message: "Invoice tidak ditemukan" }, { status: 404 });
    }
    return Response.json({ success: true });
  });
}
