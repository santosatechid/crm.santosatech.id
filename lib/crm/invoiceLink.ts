import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Tanda tangan tautan invoice publik. Cukup HMAC id invoice dengan secret
 * aplikasi — tidak perlu kolom token di database, dan tautan tetap mati sendiri
 * bila secret diganti.
 */
function key() {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("BETTER_AUTH_SECRET belum diisi");
  return secret;
}

function sign(invoiceId: string) {
  return createHmac("sha256", key()).update(`invoice:${invoiceId}`).digest("base64url");
}

export function invoiceToken(invoiceId: string): string {
  return `${invoiceId}.${sign(invoiceId)}`;
}

/** `null` bila tanda tangan tidak cocok; id invoice bila valid. */
export function readInvoiceToken(token: string): string | null {
  const separator = token.lastIndexOf(".");
  if (separator <= 0) return null;
  const id = token.slice(0, separator);
  const signature = Buffer.from(token.slice(separator + 1));
  const expected = Buffer.from(sign(id));
  if (signature.length !== expected.length) return null;
  if (!timingSafeEqual(signature, expected)) return null;
  return id;
}

export function invoicePublicUrl(invoiceId: string): string {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? process.env.BETTER_AUTH_URL ?? "";
  return `${base.replace(/\/$/, "")}/invoice/${invoiceToken(invoiceId)}`;
}
