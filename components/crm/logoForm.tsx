"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { FieldLabel, btnPrimary } from "@/components/crm/primitives";
import { crmRequest } from "@/lib/crm/client";

function fileToDataUrl(file: File): Promise<string> {
  const { promise, resolve, reject } = Promise.withResolvers<string>();
  const reader = new FileReader();
  reader.onloadend = () => resolve(reader.result as string);
  reader.onerror = reject;
  reader.readAsDataURL(file);
  return promise;
}

/**
 * Logo + invoice accent color. The logo is stored as a data URL on the
 * workspace row; swap for object storage once invoices need public CDN URLs.
 */
export function LogoForm({
  defaults,
}: {
  defaults: { logoUrl: string | null; invoiceColor: string };
}) {
  const router = useRouter();
  const [logoUrl, setLogoUrl] = useState(defaults.logoUrl ?? "");
  const [color, setColor] = useState(defaults.invoiceColor);
  const [saving, setSaving] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await crmRequest("/api/workspace", "PATCH", {
        logoUrl: logoUrl || null,
        invoiceColor: color,
      });
      toast.success("Logo & warna invoice disimpan.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan logo.");
    } finally {
      setSaving(false);
    }
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      toast.error("Logo maksimal 1,5 MB.");
      return;
    }
    try {
      setLogoUrl(await fileToDataUrl(file));
    } catch {
      toast.error("Gagal membaca file logo.");
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center">
      <span
        className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg text-[18px] font-bold text-white"
        style={{ backgroundColor: color }}
      >
        {logoUrl ? <img src={logoUrl} alt="Logo kantor" className="size-full object-cover" /> : "S"}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11.5px] font-medium text-white">
          {logoUrl ? "Logo terpasang" : "Belum ada logo"}
        </p>
        <p className="text-[10px] text-white/35">PNG, SVG, atau JPG — tampil di header PDF invoice.</p>
        <label className="mt-1 inline-flex cursor-pointer items-center gap-1 text-[10.5px] text-primary hover:underline">
          <input
            type="file"
            accept="image/png,image/svg+xml,image/jpeg"
            className="hidden"
            onChange={(event) => onFile(event.target.files?.[0])}
          />
          Pilih file logo
        </label>
      </div>
      <label className="flex items-center gap-1.5 rounded border border-white/[0.1] px-2 py-1.5 text-[10px] text-white/55">
        <input
          type="color"
          value={color}
          onChange={(event) => setColor(event.target.value)}
          className="size-4 cursor-pointer rounded border-0 bg-transparent p-0"
        />
        <FieldLabel className="text-white/55">{color.toUpperCase()}</FieldLabel>
      </label>
      <button type="submit" disabled={saving} className={btnPrimary}>
        {saving ? <Loader2 className="size-3.5 animate-spin" /> : null}
        Simpan
      </button>
    </form>
  );
}
