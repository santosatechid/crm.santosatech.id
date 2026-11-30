import { prisma } from "@/services/prisma";
import { withWorkspace } from "@/lib/crm/route";

/**
 * Removes a member from the workspace: deletes their userData row and clears
 * their workspace binding. The user account itself is kept.
 */
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return withWorkspace(request, async ({ clientId }) => {
    const member = await prisma.userData.findFirst({
      where: { id, clientId },
      select: { userId: true },
    });
    if (!member) {
      return Response.json({ success: false, message: "Anggota tidak ditemukan" }, { status: 404 });
    }

    await prisma.$transaction([
      prisma.userData.delete({ where: { id } }),
      ...(member.userId
        ? [
            prisma.user.updateMany({
              where: { id: member.userId, clientId },
              data: { clientId: null },
            }),
          ]
        : []),
    ]);

    return Response.json({ success: true });
  });
}
