"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileText, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdownMenu";
import { crmRequest } from "@/lib/crm/client";
import { cn } from "@/lib/shadcn/utils";

export type RowAction = {
  label: string;
  href?: string;
  /** Deletes through the given API path after a confirm. */
  deletePath?: string;
  onClick?: () => void;
};

/**
 * Per-row "···" menu: detail, edit, delete. Delete confirms first, calls the
 * API, and refreshes the page data.
 */
export function RowActions({
  detailHref,
  editHref,
  deletePath,
  extra,
  ariaLabel,
}: {
  detailHref?: string;
  editHref?: string;
  deletePath?: string;
  extra?: RowAction[];
  ariaLabel?: string;
}) {
  const router = useRouter();

  const remove = async () => {
    if (!deletePath) return;
    if (!window.confirm("Hapus data ini? Tindakan tidak dapat dibatalkan.")) return;
    try {
      await crmRequest(deletePath, "DELETE");
      toast.success("Data dihapus.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menghapus data.");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={ariaLabel ?? "Aksi baris"}
        className="flex size-6 items-center justify-center rounded text-white/25 hover:bg-white/[0.06] hover:text-white"
      >
        <span className="text-[13px] leading-none">···</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {detailHref ? (
          <DropdownMenuItem asChild>
            <Link href={detailHref}>
              <FileText className="size-3.5" />
              Lihat detail
            </Link>
          </DropdownMenuItem>
        ) : null}
        {editHref ? (
          <DropdownMenuItem asChild>
            <Link href={editHref}>
              <Pencil className="size-3.5" />
              Edit
            </Link>
          </DropdownMenuItem>
        ) : null}
        {extra?.map((action) => (
          <DropdownMenuItem
            key={action.label}
            asChild={!!action.href}
            onClick={action.href ? undefined : action.onClick}
          >
            {action.href ? (
              <Link href={action.href}>{action.label}</Link>
            ) : (
              <span>{action.label}</span>
            )}
          </DropdownMenuItem>
        ))}
        {deletePath ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={remove}
              className={cn(
                "text-destructive-strong focus:text-destructive-strong data-highlighted:text-destructive-strong",
              )}
            >
              <Trash2 className="size-3.5" />
              Hapus
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
