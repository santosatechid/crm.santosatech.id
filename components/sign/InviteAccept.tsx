"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

/**
 * Terima undangan. Email sudah dibuktikan saat masuk (OTP atau Google), jadi
 * tidak ada verifikasi kedua di sini — API tetap mencocokkan email sesi dengan
 * email undangan.
 */
export function InviteAccept({ token, workspace }: { token: string; workspace: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const accept = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/workspace/invites/${token}`, { method: "POST" });
      const body = await res.json();
      if (!res.ok || !body.success) {
        toast.error(body.message ?? "Gagal menerima undangan.");
        return;
      }
      toast.success(`Selamat datang di ${body.data.workspace}.`);
      router.replace("/dashboard");
      router.refresh();
    } catch {
      toast.error("Gagal terhubung ke server.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-2.5 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-green-600" />
        <p className="text-[11.5px] text-green-800">
          Email Anda sudah terverifikasi. Terima undangan untuk masuk ke workspace {workspace}.
        </p>
      </div>
      <button
        type="button"
        onClick={accept}
        disabled={busy}
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0a84ff] px-3 py-2 text-[12px] font-semibold text-white hover:bg-[#0071e3] disabled:opacity-60"
      >
        {busy ? <Loader2 className="size-3.5 animate-spin" /> : null}
        Terima &amp; gabung
        <ArrowRight className="size-3.5" />
      </button>
    </div>
  );
}
