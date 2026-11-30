"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Loader2, Timer } from "lucide-react";
import { toast } from "sonner";

import {
  EntryField,
  EntryFooter,
  EntryForm,
  EntryHeading,
  EntryLink,
  EntryScreen,
  EntryTopLink,
  entryInputClass,
} from "@/components/entry/Entry";
import { OtpInput } from "@/components/entry/OtpInput";
import { Button } from "@/components/ui/button";
import { authClient } from "@/services/auth/authClients";
import { formatPhoneNumber } from "@/services/whatsapp/whatsapp";

/**
 * Verifikasi kode login, lalu — hanya untuk akun yang baru dibuat oleh OTP —
 * lengkapi nama dan nomor WhatsApp. Nomor tersimpan supaya login berikutnya
 * bisa memakai kanal WhatsApp.
 */
export function VerifyForm() {
  const router = useRouter();
  const params = useSearchParams();
  const email = params.get("email") ?? "";
  const channel = params.get("channel") ?? "email";
  const rawNext = params.get("next") ?? "";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendIn, setResendIn] = useState(60);
  const [sending, setSending] = useState(false);
  const [needsProfile, setNeedsProfile] = useState(params.get("profile") === "1");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  const finish = () => {
    router.replace(next || "/auth/finish");
    router.refresh();
  };

  const send = async (silent = false) => {
    if (!email) {
      toast.error("Email tidak ditemukan. Ulangi dari halaman masuk.");
      return;
    }
    setSending(true);
    const response = await fetch("/api/auth/otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, channel }),
    });
    const body = await response.json().catch(() => null);
    setSending(false);
    if (!response.ok || !body?.success) {
      toast.error(body?.message ?? "Gagal mengirim kode. Coba lagi.");
      return;
    }
    setResendIn(60);
    if (!silent) toast.success("Kode baru sudah dikirim.");
  };

  const verify = async (event: React.FormEvent) => {
    event.preventDefault();
    if (otp.length !== 6) {
      toast.error("Masukkan 6 digit kode.");
      return;
    }

    setLoading(true);
    const { data, error } = await authClient.signIn.emailOtp({ email, otp });
    setLoading(false);
    if (error || !data?.user) {
      toast.error(error?.message ?? "Kode salah atau kedaluwarsa.");
      return;
    }

    if (!data.user.name?.trim()) {
      setNeedsProfile(true);
      return;
    }
    finish();
  };

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Nama minimal 2 karakter.");
      return;
    }

    setLoading(true);
    const { error } = await authClient.updateUser({
      name: name.trim(),
      ...(phone.trim() ? { phone: formatPhoneNumber(phone.trim()) } : {}),
    });
    setLoading(false);
    if (error) {
      toast.error(error.message ?? "Gagal menyimpan profil.");
      return;
    }
    toast.success("Akun siap dipakai.");
    finish();
  };

  if (needsProfile) {
    return (
      <EntryScreen>
        <EntryForm>
          <EntryHeading
            title="Lengkapi akun Anda"
            description="Nama tampil di dokumen dan aktivitas tim. Nomor WhatsApp opsional, untuk menerima kode saat masuk nanti."
          />
          <form onSubmit={saveProfile} className="flex flex-col gap-6" noValidate>
            <EntryField label="Nama lengkap" htmlFor="name">
              <input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ahmad Ramadhan"
                autoComplete="name"
                autoFocus
                required
                className={entryInputClass}
              />
            </EntryField>
            <EntryField
              label="Nomor WhatsApp"
              htmlFor="phone"
              hint={<span className="text-[12px] text-[#EBEBF5]/40">opsional</span>}
            >
              <input
                id="phone"
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="08xxxxxxxxxx"
                autoComplete="tel"
                className={entryInputClass}
              />
            </EntryField>
            <Button
              type="submit"
              disabled={loading}
              className="h-[52px] w-full rounded-full bg-[#0A84FF] text-base font-semibold text-white shadow-[0_10px_28px_rgba(10,132,255,0.4),inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-[#2B95FF]"
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  Simpan dan lanjut
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </form>
        </EntryForm>
      </EntryScreen>
    );
  }

  return (
    <EntryScreen topRight={<EntryTopLink prompt="Email salah?" href="/auth" label="Ubah" />}>
      <EntryForm>
        <EntryHeading
          title="Masukkan kode verifikasi"
          description={`Kami mengirim kode 6 digit ke ${
            channel === "wa" ? "WhatsApp" : "email"
          } ${email}. Kode berlaku 10 menit.`}
        />

        <form onSubmit={verify} className="flex flex-col gap-6">
          <EntryField label="Kode verifikasi" htmlFor="otp">
            <OtpInput value={otp} onChange={setOtp} disabled={loading} />
          </EntryField>

          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-1.5 text-[13px] text-[#EBEBF5]/55">
              <Timer className="size-3.5" />
              {resendIn > 0
                ? `Kirim ulang kode dalam 00:${String(resendIn).padStart(2, "0")}`
                : "Belum menerima kode?"}
            </p>
            <button
              type="button"
              onClick={() => send()}
              disabled={resendIn > 0 || sending}
              className="rounded-full border border-white/10 bg-white/[0.07] px-2.5 py-1.5 text-[12px] font-semibold text-[#EBEBF5]/65 transition hover:bg-white/[0.12] hover:text-white disabled:opacity-40"
            >
              {sending ? "Mengirim…" : "Kirim ulang"}
            </button>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="h-[52px] w-full rounded-full bg-[#0A84FF] text-base font-semibold text-white shadow-[0_10px_28px_rgba(10,132,255,0.4),inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-[#2B95FF]"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Memverifikasi…
              </>
            ) : (
              <>
                Verifikasi &amp; masuk
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </form>

        <EntryFooter>
          Tidak menerima kode? Periksa folder spam, atau kirim ulang setelah hitungan selesai.{" "}
          <EntryLink href="/auth">Kembali masuk</EntryLink>
        </EntryFooter>
      </EntryForm>
    </EntryScreen>
  );
}
