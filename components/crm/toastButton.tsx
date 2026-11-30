"use client";

import { toast } from "sonner";

import { btnGhost, btnPrimary } from "@/components/crm/primitives";
import { cn } from "@/lib/shadcn/utils";

/**
 * A button that acknowledges the click. Every settings save in the workspace
 * is local-only until the API is wired; the toast is the honest receipt.
 */
export function ToastButton({
  children,
  message,
  variant = "primary",
  className,
}: {
  children: React.ReactNode;
  message: string;
  variant?: "primary" | "ghost";
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => toast.success(message)}
      className={cn(variant === "primary" ? btnPrimary : btnGhost, className)}
    >
      {children}
    </button>
  );
}
