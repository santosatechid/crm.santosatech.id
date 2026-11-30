"use client";

type ApiAnswer<T> = { success: boolean; data?: T; message?: string };

/** Small fetch wrapper for CRM mutations; throws the server message on failure. */
export async function crmRequest<T = unknown>(
  path: string,
  method: "POST" | "PATCH" | "DELETE",
  body?: unknown,
): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const answer = (await response.json().catch(() => null)) as ApiAnswer<T> | null;
  if (!response.ok || !answer?.success) {
    throw new Error(answer?.message ?? "Permintaan gagal. Coba lagi.");
  }
  return answer.data as T;
}
