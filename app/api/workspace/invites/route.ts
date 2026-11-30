import { z } from "zod";

import { prisma } from "@/services/prisma";
import { withWorkspace, parseJson } from "@/lib/crm/route";
import { sendInviteEmail } from "@/services/mail/resend";

const inviteSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email tidak valid"),
  role: z.enum(["Owner", "Admin", "Member"]).default("Member"),
});

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL ?? process.env.BETTER_AUTH_URL ?? "http://localhost:3000";

export async function GET(request: Request) {
  return withWorkspace(request, async ({ clientId }) => {
    const invites = await prisma.workspaceInvite.findMany({
      where: { workspaceId: clientId },
      orderBy: { createdAt: "desc" },
    });
    return Response.json({ success: true, data: invites });
  });
}

export async function POST(request: Request) {
  return withWorkspace(request, async (workspace) => {
    const parsed = await parseJson(request, inviteSchema);
    if (parsed.response) return parsed.response;
    const { email, role } = parsed.data;

    const existing = await prisma.user.findFirst({
      where: { email, clientId: workspace.clientId },
      select: { id: true },
    });
    if (existing) {
      return Response.json(
        { success: false, message: "Orang ini sudah menjadi anggota workspace." },
        { status: 400 },
      );
    }

    const pending = await prisma.workspaceInvite.findFirst({
      where: { workspaceId: workspace.clientId, email, status: "Menunggu" },
      select: { id: true },
    });
    if (pending) {
      return Response.json(
        { success: false, message: "Undangan untuk email ini masih menunggu." },
        { status: 400 },
      );
    }

    const token = crypto.randomUUID();
    const invite = await prisma.workspaceInvite.create({
      data: {
        workspaceId: workspace.clientId,
        email,
        role,
        token,
      },
    });

    const sent = await sendInviteEmail({
      to: email,
      workspaceName: workspace.name,
      inviteUrl: `${appUrl}/invite/${token}`,
    });
    if (!sent.ok) {
      await prisma.workspaceInvite.delete({ where: { id: invite.id } });
      return Response.json(
        { success: false, message: `Gagal mengirim email: ${sent.error}` },
        { status: 502 },
      );
    }

    return Response.json({ success: true, data: invite }, { status: 201 });
  });
}
