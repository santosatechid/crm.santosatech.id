import { z } from "zod";

import { prisma } from "@/services/prisma";
import { withWorkspace, parseJson } from "@/lib/crm/route";

const commentSchema = z.object({
  body: z.string().trim().min(1, "Komentar tidak boleh kosong"),
  author: z.string().trim().default("Anda"),
  initials: z.string().trim().max(3).default("AN"),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return withWorkspace(request, async ({ clientId }) => {
    const task = await prisma.task.findFirst({
      where: { id, workspaceId: clientId },
      select: { id: true },
    });
    if (!task) {
      return Response.json({ success: false, message: "Tugas tidak ditemukan" }, { status: 404 });
    }

    const parsed = await parseJson(request, commentSchema);
    if (parsed.response) return parsed.response;

    const comment = await prisma.taskComment.create({
      data: { taskId: id, ...parsed.data },
    });
    return Response.json({ success: true, data: comment }, { status: 201 });
  });
}
