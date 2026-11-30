"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/shadcn/utils";

/**
 * Copies text through the async clipboard API, falling back to a hidden
 * textarea + execCommand for insecure contexts (LAN IP, http) and browsers
 * that block navigator.clipboard. Either path reports what it did.
 */
export function CopyButton({
  value,
  label,
  className,
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const fallbackCopy = (text: string): boolean => {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  };

  const copy = async () => {
    if (!value) {
      toast.error("Link belum dibuat");
      return;
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else if (!fallbackCopy(value)) {
        toast.error("Browser menolak akses clipboard");
        return;
      }
      toast.success("Disalin ke clipboard");
    } catch {
      if (!fallbackCopy(value)) {
        toast.error("Browser menolak akses clipboard");
        return;
      }
      toast.success("Disalin ke clipboard");
    }
  };

  return (
    <button
      type="button"
      aria-label={label ?? "Salin"}
      onClick={copy}
      className={cn("text-white/35 transition-colors hover:text-white", className)}
    >
      <Copy className="size-3.5" />
    </button>
  );
}
