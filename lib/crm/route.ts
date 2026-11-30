import { type z } from "zod";

import { prisma } from "@/services/prisma";
import { getWorkspace, type Workspace } from "./workspace";

const MUTATIONS: Record<string, true> = {
  POST: true,
  PUT: true,
  PATCH: true,
  DELETE: true,
};

/** Appends an append-only workspace audit row; never lets logging break the response. */
async function auditMutation(
  workspace: Workspace,
  request: Request,
  response: Response,
): Promise<void> {
  try {
    await prisma.workspaceLog.create({
      data: {
        workspaceId: workspace.clientId,
        actor: workspace.email,
        action: request.method,
        target: new URL(request.url).pathname,
        status: response.status,
      },
    });
  } catch (error) {
    console.error("[audit] gagal mencatat log:", error);
  }
}

/** Runs a route handler inside the signed-in user's workspace, or answers 401/400. */
export async function withWorkspace(
  request: Request,
  handler: (workspace: Workspace) => Promise<Response>,
): Promise<Response> {
  const workspace = await getWorkspace(request);
  if (!workspace) {
    return Response.json(
      { success: false, message: "Sesi atau workspace tidak ditemukan" },
      { status: 401 },
    );
  }
  const response = await handler(workspace);
  if (MUTATIONS[request.method]) {
    await auditMutation(workspace, request, response);
  }
  return response;
}

/** Parses and validates a JSON body; returns a ready 400 response on failure. */
export async function parseJson<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<{ data: z.infer<T>; response?: never } | { data?: never; response: Response }> {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return {
      response: Response.json({ success: false, message: "Body JSON tidak valid" }, { status: 400 }),
    };
  }

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    return {
      response: Response.json(
        { success: false, message: "Data tidak valid", issues: parsed.error.flatten() },
        { status: 400 },
      ),
    };
  }
  return { data: parsed.data };
}
