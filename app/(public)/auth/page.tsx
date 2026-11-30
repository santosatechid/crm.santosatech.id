"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Loader2, Mail, MessageCircle } from "lucide-react";
import { toast } from "sonner";

import { GoogleMark } from "@/components/entry/GoogleMark";
import {
  EntryDivider,
  EntryField,
  EntryFooter,
  EntryForm,
  EntryHeading,
  EntryScreen,
  entryInputClass,
} from "@/components/entry/Entry";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/shadcn/utils";
import { signIn } from "@/services/auth/authClients";

type Channel = "email" | "wa";

/** Hanya path internal yang boleh dipakai sebagai tujuan setelah masuk. */
function safeNext(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "";
  return value;
}

export default function AuthPage() {
  return (
    <Suspense fallback={null}>
      <AuthEntry />
    </Suspense>
  );
}

function AuthEntry() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));

  const [email, setEmail] = useState("");
  const [channel, setChannel] = useState<Channel>("email");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  const nextSuffix = next ? `&next=${encodeURIComponent(next)}` : "";

  const sendCode = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim()) {
      toast.error("Isi email Anda dulu.");
      return;
    }
    if (channel === "wa" && phone.trim().length < 8) {
      toast.error("Isi nomor WhatsApp yang terdaftar di akun Anda.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          channel,
          phone: channel === "wa" ? phone.trim() : undefined,
        }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok || !body?.success) {
        toast.error(body?.message ?? "Gagal mengirim kode. Coba lagi.");
        return;
      }
      toast.success(
        body.channel === "wa"
          ? "Kode dikirim ke WhatsApp Anda."
          : "Kode dikirim ke email Anda.",
      );
      router.push(
        `/auth/verify?email=${encodeURIComponent(email.trim().toLowerCase())}&channel=${body.channel}${nextSuffix}`,
      );
    } catch {
      toast.error("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    setLoading(true);
    await signIn.social(
      {
        provider: "google",
        callbackURL: next ? `/auth/finish?next=${encodeURIComponent(next)}` : "/auth/finish",
      },
      {
        onError: (ctx) => {
          setLoading(false);
          toast.error(ctx.error.message || "Gagal masuk dengan Google.");
        },
      },
    );
  };

  return (
    <EntryScreen>
      <EntryForm>
        <EntryHeading
          title="Masuk atau buat akun"
          description="Satu langkah. Kode 6 digit dikirim ke email atau WhatsApp Anda."
        />

        <form onSubmit={sendCode} className="flex flex-col gap-6" noValidate>
          <EntryField label="Email" htmlFor="email">
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#EBEBF5]/35" />
              <input
                id="email"
                type="email"
                placeholder="nama@kantor.id"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={cn(entryInputClass, "pl-11")}
              />
            </div>
          </EntryField>

          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-medium text-[#EBEBF5]/65">Kirim kode ke</span>
            <div className="grid grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-white/[0.04] p-1">
              {(
                [
                  { value: "email", label: "Email", icon: Mail },
                  { value: "wa", label: "WhatsApp", icon: MessageCircle },
                ] as const
              ).map((option) => {
                const active = channel === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setChannel(option.value)}
                    className={cn(
                      "flex h-11 items-center justify-center gap-2 rounded-xl text-[14px] font-semibold transition",
                      active
                        ? "bg-[#0A84FF] text-white shadow-[0_8px_22px_rgba(10,132,255,0.35)]"
                        : "text-[#EBEBF5]/55 hover:bg-white/[0.06] hover:text-white",
                    )}
                  >
                    <option.icon className="size-4" />
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {channel === "wa" ? (
            <EntryField
              label="Nomor WhatsApp"
              htmlFor="phone"
              hint={<span className="text-[12px] text-[#EBEBF5]/40">harus nomor akun Anda</span>}
            >
              <input
                id="phone"
                type="tel"
                inputMode="tel"
                placeholder="08xxxxxxxxxx"
                autoComplete="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className={entryInputClass}
              />
            </EntryField>
          ) : null}

          <Button
            type="submit"
            disabled={loading}
            className="h-[52px] w-full rounded-full bg-[#0A84FF] text-base font-semibold text-white shadow-[0_10px_28px_rgba(10,132,255,0.4),inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-[#2B95FF]"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Mengirim kode...
              </>
            ) : (
              <>
                Kirim kode
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </form>

        <EntryDivider label="atau" />

        <Button
          type="button"
          variant="outline"
          disabled={loading}
          onClick={signInWithGoogle}
          className="lg-glass h-[52px] w-full rounded-full border-0 bg-white/[0.08] text-[15px] font-semibold text-white hover:bg-white/[0.12] hover:text-white"
        >
          <GoogleMark />
          Lanjutkan dengan Google
        </Button>

        <EntryFooter>
          Dengan masuk, Anda menyetujui Syarat Layanan dan Kebijakan Privasi Santosa. Jika
          WhatsApp belum terdaftar pada akun Anda, kode dikirim lewat email.
        </EntryFooter>
      </EntryForm>
    </EntryScreen>
  );
}
