import { z } from "zod";

import { prisma } from "@/services/prisma";
import { withWorkspace, parseJson } from "@/lib/crm/route";

const TASK_STATUS = z.enum(["todo", "progress", "done"]);

const createSchema = z.object({
  title: z.string().trim().min(2, "Judul tugas minimal 2 karakter"),
  customerId: z.string().nullable().optional(),
  assignee: z.string().trim().default(""),
  assigneeInitials: z.string().trim().max(3).default(""),
  due: z.string().trim().default(""),
  dueDate: z.string().datetime().nullable().optional(),
  priority: z.enum(["Rendah", "Sedang", "Tinggi"]).default("Sedang"),
  status: TASK_STATUS.default("todo"),
  tags: z.array(z.string()).default([]),
  description: z.string().default(""),
});

export async function GET(request: Request) {
  return withWorkspace(request, async ({ clientId }) => {
    const tasks = await prisma.task.findMany({
      where: { workspaceId: clientId },
      include: { customer: { select: { id: true, name: true } }, comments: true },
      orderBy: [{ status: "asc" }, { position: "asc" }],
    });
    return Response.json({ success: true, data: tasks });
  });
}

export async function POST(request: Request) {
  return withWorkspace(request, async ({ clientId }) => {
    const parsed = await parseJson(request, createSchema);
    if (parsed.response) return parsed.response;
    const input = parsed.data;

    const position = await prisma.task.count({
      where: { workspaceId: clientId, status: input.status },
    });

    if (input.customerId) {
      const customer = await prisma.customer.findFirst({
        where: { id: input.customerId, workspaceId: clientId },
        select: { id: true },
      });
      if (!customer) {
        return Response.json({ success: false, message: "Klien tidak ditemukan" }, { status: 404 });
      }
    }

    const task = await prisma.task.create({
      data: {
        workspaceId: clientId,
        customerId: input.customerId ?? null,
        title: input.title,
        assignee: input.assignee,
        assigneeInitials: input.assigneeInitials,
        due: input.due,
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
        priority: input.priority,
        status: input.status,
        position: position + 1,
        tags: input.tags,
        description: input.description,
      },
    });

    return Response.json({ success: true, data: task }, { status: 201 });
  });
}
