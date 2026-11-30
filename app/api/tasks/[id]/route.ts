import { z } from "zod";

import { prisma } from "@/services/prisma";
import { withWorkspace, parseJson } from "@/lib/crm/route";

const updateSchema = z.object({
  title: z.string().trim().min(2).optional(),
  customerId: z.string().nullable().optional(),
  assignee: z.string().trim().optional(),
  assigneeInitials: z.string().trim().max(3).optional(),
  due: z.string().trim().optional(),
  dueDate: z.string().datetime().nullable().optional(),
  priority: z.enum(["Rendah", "Sedang", "Tinggi"]).optional(),
  status: z.enum(["todo", "progress", "done"]).optional(),
  position: z.number().int().min(0).optional(),
  tags: z.array(z.string()).optional(),
  description: z.string().optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return withWorkspace(request, async ({ clientId }) => {
    const parsed = await parseJson(request, updateSchema);
    if (parsed.response) return parsed.response;
    const input = parsed.data;

    const existing = await prisma.task.findFirst({
      where: { id, workspaceId: clientId },
      select: { id: true, status: true, position: true },
    });
    if (!existing) {
      return Response.json({ success: false, message: "Tugas tidak ditemukan" }, { status: 404 });
    }

    const nextStatus = input.status ?? existing.status;

    // A cross-column move renumbers both columns so positions stay contiguous.
    if (input.status && input.status !== existing.status) {
      const targetCount = await prisma.task.count({
        where: { workspaceId: clientId, status: nextStatus },
      });
      const targetIndex = Math.min(input.position ?? targetCount, targetCount);

      await prisma.$transaction([
        prisma.task.update({
          where: { id },
          data: {
            ...input,
            dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
            status: nextStatus,
            position: targetIndex,
          },
        }),
        prisma.task.updateMany({
          where: {
            workspaceId: clientId,
            status: nextStatus,
            id: { not: id },
            position: { gte: targetIndex },
          },
          data: { position: { increment: 1 } },
        }),
      ]);
    } else {
      await prisma.task.update({
        where: { id },
        data: {
          ...input,
          dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
        },
      });
    }

    const task = await prisma.task.findUnique({
      where: { id },
      include: { customer: { select: { id: true, name: true } }, comments: true },
    });
    return Response.json({ success: true, data: task });
  });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return withWorkspace(request, async ({ clientId }) => {
    const deleted = await prisma.task.deleteMany({ where: { id, workspaceId: clientId } });
    if (deleted.count === 0) {
      return Response.json({ success: false, message: "Tugas tidak ditemukan" }, { status: 404 });
    }
    return Response.json({ success: true });
  });
}
