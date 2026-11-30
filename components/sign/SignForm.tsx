"use client";

import { useState } from "react";
import { Check, Loader2, ShieldX } from "lucide-react";

const field =
  "w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-[13px] text-neutral-900 placeholder:text-neutral-400 focus:border-[#0a84ff] focus:ring-2 focus:ring-[#0a84ff]/25 focus:outline-none";

export function SignForm({
  token,
  status,
  signerName,
  signedAt,
}: {
  token: string;
  status: string;
  signerName: string | null;
  signedAt: Date | null;
}) {
  const [name, setName] = useState("");
  const [signature, setSignature] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ hash: string } | null>(null);

  if (status === "Ditandatangani" && signerName && !done) {
    return (
      <div className="flex items-start gap-2.5 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-[12px] text-green-800">
        <Check className="mt-0.5 size-3.5 shrink-0" />
        Dokumen sudah ditandatangani oleh <span className="font-medium">{signerName}</span>
        {signedAt
          ? ` pada ${new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(signedAt))}`
          : ""}
        . Link tidak berlaku lagi.
      </div>
    );
  }

  if (status === "Kedaluwarsa") {
    return (
      <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-[12px] text-amber-800">
        <ShieldX className="mt-0.5 size-3.5 shrink-0" />
        Link tanda tangan ini sudah kedaluwarsa. Minta pengirim membuat link baru.
      </div>
    );
  }

  if (status === "Draf") {
    return (
      <div className="flex items-start gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-[12px] text-neutral-600">
        <ShieldX className="mt-0.5 size-3.5 shrink-0" />
        Dokumen belum dikirim untuk ditandatangani.
      </div>
    );
  }

  if (done) {
    return (
      <div className="space-y-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-[12px] text-green-800">
        <p className="flex items-start gap-2">
          <Check className="mt-0.5 size-3.5 shrink-0" />
          Terima kasih, dokumen berhasil ditandatangani.
        </p>
        <p className="break-all text-[10.5px] text-green-700/80">Hash dokumen: {done.hash}</p>
      </div>
    );
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/sign/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, signature, agreed }),
      });
      const body = await res.json();
      if (!res.ok || !body.success) {
        setError(body.message ?? "Gagal menandatangani.");
        return;
      }
      setDone(body.data);
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block">
        <span className="mb-1 block text-[11px] font-medium text-neutral-600">Nama lengkap</span>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={field}
          placeholder="Nama sesuai KTP"
          required
          minLength={2}
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-[11px] font-medium text-neutral-600">Tanda tangan</span>
        <input
          value={signature}
          onChange={(event) => setSignature(event.target.value)}
          className={`${field} font-signature text-[16px] italic`}
          placeholder="Ketik nama Anda"
          required
          minLength={2}
        />
      </label>
      <label className="flex items-start gap-2 text-[11px] text-neutral-500">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(event) => setAgreed(event.target.checked)}
          className="mt-0.5 size-3.5 accent-[#0a84ff]"
          required
        />
        Saya menyetujui isi dokumen dan menandatangani secara sah atas nama pihak yang disebutkan.
      </label>
      {error ? <p className="text-[11px] text-red-600">{error}</p> : null}
      <button
        type="submit"
        disabled={busy}
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0a84ff] px-3 py-2 text-[12px] font-semibold text-white hover:bg-[#0071e3] disabled:opacity-60"
      >
        {busy ? <Loader2 className="size-3.5 animate-spin" /> : null}
        Tanda tangani dokumen
      </button>
    </form>
  );
}
