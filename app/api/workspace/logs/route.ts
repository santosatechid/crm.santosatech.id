import { prisma } from "@/services/prisma";
import { withWorkspace } from "@/lib/crm/route";

/** Last 100 append-only audit rows for the workspace, newest first. */
export async function GET(request: Request) {
  return withWorkspace(request, async ({ clientId }) => {
    const logs = await prisma.workspaceLog.findMany({
      where: { workspaceId: clientId },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return Response.json({ success: true, data: logs });
  });
}
