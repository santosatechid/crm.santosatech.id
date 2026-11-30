import { z } from "zod";

import { auth } from "@/services/auth/auth";
import { sendOtpEmail } from "@/services/mail/resend";
import { prisma } from "@/services/prisma";
import { formatPhoneNumber, sendWhatsAppMessage } from "@/services/whatsapp/whatsapp";

/**
 * Satu-satunya pintu pengiriman OTP login. Memilih kanal, menegakkan aturan
 * nomor, dan membatasi laju kirim. Token OTP-nya sendiri dibuat better-auth
 * (`createVerificationOTP`) lalu diverifikasi oleh `signIn.emailOtp`.
 */

const bodySchema = z.object({
  email: z.string().trim().toLowerCase().email("Email tidak valid"),
  channel: z.enum(["email", "wa"]).default("email"),
  phone: z.string().trim().max(24).optional(),
});

const COOLDOWN_MS = 60_000;
const IP_LIMIT = 30;
const IP_WINDOW_MS = 60 * 60_000;

// ponytail: batas per-proses. Pindah ke Redis kalau aplikasi jalan >1 replika.
const cooldowns = new Map<string, number>();
const ipBuckets = new Map<string, { count: number; resetAt: number }>();

function coolingDown(key: string, now: number) {
  const until = cooldowns.get(key) ?? 0;
  if (until > now) return true;
  cooldowns.set(key, now + COOLDOWN_MS);
  if (cooldowns.size > 5_000) {
    for (const [entry, expiry] of cooldowns) if (expiry <= now) cooldowns.delete(entry);
  }
  return false;
}

function overIpLimit(ip: string, now: number) {
  const bucket = ipBuckets.get(ip);
  if (!bucket || bucket.resetAt <= now) {
    ipBuckets.set(ip, { count: 1, resetAt: now + IP_WINDOW_MS });
    return false;
  }
  bucket.count += 1;
  return bucket.count > IP_LIMIT;
}

async function deliver(input: {
  email: string;
  channel: "email" | "wa";
  phone: string | null;
  otp: string;
}) {
  if (input.channel === "wa" && input.phone) {
    const sent = await sendWhatsAppMessage(
      input.phone,
      `Kode verifikasi Santosa: ${input.otp}\n\nBerlaku 10 menit. Jangan bagikan kode ini, termasuk kepada staf Santosa.`,
    );
    return sent.success;
  }
  const sent = await sendOtpEmail({ to: input.email, otp: input.otp, type: "sign-in" });
  return sent.ok;
}

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json(
      { success: false, message: parsed.error.issues[0]?.message ?? "Permintaan tidak valid." },
      { status: 400 },
    );
  }

  const { email, phone } = parsed.data;
  const now = Date.now();
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "local";

  if (overIpLimit(ip, now) || coolingDown(`email:${email}`, now)) {
    return Response.json(
      { success: false, message: "Terlalu sering. Tunggu sebentar lalu coba lagi." },
      { status: 429 },
    );
  }

  let channel = parsed.data.channel;
  let target: string | null = null;

  if (channel === "wa") {
    // Nomor harus milik akun ini. Kalau tidak cocok, jatuh ke email — OTP akun
    // tidak boleh pernah dikirim ke nomor yang belum terbukti milik pemilik akun.
    const user = await prisma.user.findUnique({ where: { email }, select: { phone: true } });
    const candidate = phone ? formatPhoneNumber(phone) : "";
    if (user?.phone && candidate && formatPhoneNumber(user.phone) === candidate) {
      target = candidate;
      if (coolingDown(`phone:${candidate}`, now)) {
        return Response.json(
          { success: false, message: "Terlalu sering. Tunggu sebentar lalu coba lagi." },
          { status: 429 },
        );
      }
    } else {
      channel = "email";
    }
  }

  const otp = await auth.api.createVerificationOTP({
    body: { email, type: "sign-in" },
  });

  const sent = await deliver({ email, channel, phone: target, otp });
  if (!sent) {
    await prisma.verification.deleteMany({ where: { identifier: `sign-in-otp-${email}` } });
    return Response.json(
      { success: false, message: "Kode gagal dikirim. Coba lagi sebentar." },
      { status: 502 },
    );
  }

  return Response.json({ success: true, channel });
}
