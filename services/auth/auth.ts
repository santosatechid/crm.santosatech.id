import { PrismaClient } from "@/prisma/generated/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { admin, emailOTP, openAPI } from "better-auth/plugins";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
  adapter,
});

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      // Nomor WhatsApp untuk OTP. Disimpan ternormalisasi (`628…`).
      phone: { type: "string", required: false },
    },
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 30 * 60,
      strategy: "compact",
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  plugins: [
    openAPI(),
    // Pengiriman OTP dilakukan oleh `POST /api/auth/otp` supaya kanal
    // (Resend / Evolution WhatsApp) bisa dipilih. Hook ini wajib ada di tipe
    // plugin, jadi sengaja menolak: pemanggilan langsung
    // `/email-otp/send-verification-otp` tidak bisa melewati aturan kanal.
    emailOTP({
      expiresIn: 600,
      otpLength: 6,
      sendVerificationOTP() {
        throw new Error("Kode OTP hanya dikirim lewat POST /api/auth/otp.");
      },
    }),
    admin({
      // Optional: configure admin settings
      defaultRole: "user",
      adminRole: "admin",
      teacherRole: "teacher",
      studentRole: "student",
      parentRole: "parent",
    }),
    nextCookies(), // ✅ MOVED: Cookie plugin MUST be last
  ],
});
