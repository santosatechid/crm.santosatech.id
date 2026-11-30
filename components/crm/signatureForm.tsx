"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { FieldLabel, btnGhost, btnPrimary, fieldCls } from "@/components/crm/primitives";
import { crmRequest } from "@/lib/crm/client";
import { fileToDataUrl } from "@/lib/crm/file";
import { cn } from "@/lib/shadcn/utils";

/**
 * Signature image plus the name/title printed under it on the invoice.
 * Stored as a data URL on the workspace row, same as the logo.
 */
export function SignatureForm({
  defaults,
}: {
  defaults: { signatureUrl: string | null; signerName: string; signerTitle: string };
}) {
  const router = useRouter();
  const [signatureUrl, setSignatureUrl] = useState(defaults.signatureUrl ?? "");
  const [signerName, setSignerName] = useState(defaults.signerName);
  const [signerTitle, setSignerTitle] = useState(defaults.signerTitle);
  const [saving, setSaving] = useState(false);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      toast.error("Tanda tangan maksimal 1,5 MB.");
      return;
    }
    try {
      setSignatureUrl(await fileToDataUrl(file));
    } catch {
      toast.error("Gagal membaca file tanda tangan.");
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await crmRequest("/api/workspace", "PATCH", {
        signatureUrl: signatureUrl || null,
        signerName: signerName.trim() || null,
        signerTitle: signerTitle.trim() || null,
      });
      toast.success("Tanda tangan invoice disimpan.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan tanda tangan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 py-3">
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "grid h-20 w-40 shrink-0 place-items-center overflow-hidden rounded-lg border border-dashed border-white/[0.12] bg-white/[0.03]",
          )}
        >
          {signatureUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={signatureUrl} alt="Tanda tangan" className="max-h-16 max-w-36 object-contain" />
          ) : (
            <span className="text-[10px] text-white/30">Belum ada tanda tangan</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] font-medium text-white">
            {signatureUrl ? "Tanda tangan terpasang" : "Unggah tanda tangan"}
          </p>
          <p className="text-[10px] leading-relaxed text-white/35">
            PNG transparan, maks 1,5 MB. Tampil di blok &ldquo;Dibuat Oleh&rdquo; pada invoice.
          </p>
          <div className="mt-1 flex items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-1 text-[10.5px] text-primary hover:underline">
              <input
                type="file"
                accept="image/png,image/webp"
                className="hidden"
                onChange={(event) => onFile(event.target.files?.[0])}
              />
              Pilih file tanda tangan
            </label>
            {signatureUrl ? (
              <button
                type="button"
                onClick={() => setSignatureUrl("")}
                className="inline-flex items-center gap-1 text-[10.5px] text-white/40 hover:text-destructive-strong"
              >
                <Trash2 className="size-3" />
                Hapus
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <FieldLabel>Nama penanda tangan</FieldLabel>
          <input
            value={signerName}
            onChange={(event) => setSignerName(event.target.value)}
            placeholder="Muhamad Alfito Santosa"
            className={fieldCls}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <FieldLabel>Jabatan</FieldLabel>
          <input
            value={signerTitle}
            onChange={(event) => setSignerTitle(event.target.value)}
            placeholder="Direktur"
            className={fieldCls}
          />
        </label>
      </div>

      <div className="flex justify-end gap-2">
        <button type="button" className={btnGhost} onClick={() => router.refresh()}>
          Batal
        </button>
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving ? <Loader2 className="size-3.5 animate-spin" /> : null}
          Simpan tanda tangan
        </button>
      </div>
    </form>
  );
}
