import { type ReactNode } from "react";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/shadcn/utils";

/** Shared control styling for dark glass forms (input, textarea, select). */
export const glassControlClass =
  "w-full rounded-xl border border-white/12 bg-white/[0.06] px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[#0A84FF]/70 focus:bg-white/[0.09] focus:ring-2 focus:ring-[#0A84FF]/20 disabled:opacity-50";

/** Label + control + one line of hint or error, the unit every glass form repeats. */
export function GlassField({
  id,
  label,
  hint,
  error,
  optional = false,
  className,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <Label htmlFor={id} className="text-[12.5px] font-medium text-white/75">
          {label}
        </Label>
        {optional && <span className="text-[11px] text-white/30">Opsional</span>}
      </div>
      {children}
      {error ? (
        <p role="alert" className="text-[11.5px] text-[#FF453A]">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[11.5px] text-white/30">{hint}</p>
      ) : null}
    </div>
  );
}
