import { cn } from "@/lib/shadcn/utils";
import { type ReactNode } from "react";

import { type Tone } from "@/lib/crm/data";

/** Glass panel — the one surface every card in the workspace sits on. */
export function Panel({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "crm-glass flex flex-col overflow-hidden rounded-xl",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function PanelHead({
  title,
  hint,
  action,
  className,
}: {
  title: ReactNode;
  hint?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "flex min-h-10 items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-2.5",
        className,
      )}
    >
      <div className="flex min-w-0 items-baseline gap-2">
        <h2 className="truncate text-[12.5px] font-semibold text-white">{title}</h2>
        {hint ? <span className="text-[10px] whitespace-nowrap text-white/35">{hint}</span> : null}
      </div>
      {action}
    </header>
  );
}

export function PanelBody({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn("p-4", className)}>{children}</div>;
}

/** 10px tracked label above a value, as in the reference's form rows. */
export function FieldLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "text-[10px] font-medium tracking-[0.06em] text-white/40 uppercase",
        className,
      )}
    >
      {children}
    </span>
  );
}

const TONES: Record<Tone, string> = {
  blue: "border-info-border bg-info-surface text-info-strong",
  green: "border-success-border bg-success-surface text-success-strong",
  amber: "border-warning-border bg-warning-surface text-warning-strong",
  red: "border-destructive-border bg-destructive-surface text-destructive-strong",
  gray: "border-white/10 bg-white/[0.05] text-white/55",
  violet: "border-[#b4a7fe]/25 bg-[#b4a7fe]/10 text-[#cfc6ff]",
};

const DOTS: Record<Tone, string> = {
  blue: "bg-info",
  green: "bg-success",
  amber: "bg-warning",
  red: "bg-destructive",
  gray: "bg-white/35",
  violet: "bg-[#b4a7fe]",
};

export function Pill({
  tone = "gray",
  dot = true,
  children,
  className,
}: {
  tone?: Tone;
  dot?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 text-[10.5px] font-medium whitespace-nowrap",
        TONES[tone],
        className,
      )}
    >
      {dot ? <span className={cn("size-1 rounded-full", DOTS[tone])} /> : null}
      {children}
    </span>
  );
}

export function Dot({ tone = "gray", className }: { tone?: Tone; className?: string }) {
  return <span className={cn("inline-block size-1.5 rounded-full", DOTS[tone], className)} />;
}

/** The initials block used everywhere instead of a photo. */
export function Initials({
  text,
  className,
  tone,
}: {
  text: string;
  className?: string;
  tone?: Tone;
}) {
  return (
    <span
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/[0.06] text-[10px] font-semibold text-white/80",
        tone === "blue" && "border-info-border bg-info-surface text-info-strong",
        tone === "green" && "border-success-border bg-success-surface text-success-strong",
        tone === "amber" && "border-warning-border bg-warning-surface text-warning-strong",
        tone === "red" && "border-destructive-border bg-destructive-surface text-destructive-strong",
        tone === "violet" && "border-[#b4a7fe]/25 bg-[#b4a7fe]/10 text-[#cfc6ff]",
        className,
      )}
    >
      {text}
    </span>
  );
}

export function KpiCard({
  label,
  value,
  note,
  noteTone = "gray",
  hint,
}: {
  label: string;
  value: ReactNode;
  note?: ReactNode;
  noteTone?: Tone;
  hint?: ReactNode;
}) {
  return (
    <Panel className="gap-0 px-4 py-3.5">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11.5px] text-white/55">{label}</span>
        {hint ? <span className="text-white/25">{hint}</span> : null}
      </div>
      <div className="mt-2 text-[24px] leading-none font-semibold tracking-[-0.02em] text-white">
        {value}
      </div>
      {note ? (
        <div className="mt-2.5 flex items-center gap-1.5 text-[10px] text-white/40">
          {noteTone !== "gray" ? <Dot tone={noteTone} /> : null}
          {note}
        </div>
      ) : null}
    </Panel>
  );
}

/** Page title block: eyebrow, title, one line of context, actions on the right. */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  badges,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  badges?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-1.5 text-[10px] font-medium tracking-[0.12em] text-white/35 uppercase">
            {eyebrow}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-[24px] leading-none font-semibold tracking-[-0.02em] text-white">
            {title}
          </h1>
          {badges}
        </div>
        {description ? (
          <p className="mt-1.5 max-w-3xl text-[12px] text-white/45">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

/** Toolbar row of pill buttons, e.g. period pickers. `active` is the chosen one. */
export function Segmented({
  items,
  className,
}: {
  items: { label: string; active?: boolean }[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-white/[0.08] bg-white/[0.02] p-0.5",
        className,
      )}
    >
      {items.map((item) => (
        <span
          key={item.label}
          className={cn(
            "rounded-md px-2.5 py-1 text-[11px] font-medium",
            item.active ? "bg-white/[0.09] text-white" : "text-white/45",
          )}
        >
          {item.label}
        </span>
      ))}
    </div>
  );
}

/** Horizontal rule used to split rows inside a panel body. */
export function Row({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 border-t border-white/[0.05] py-2.5 first:border-t-0 first:pt-0 last:pb-0",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Small key/value line in side panels. */
export function KV({ k, v, className }: { k: ReactNode; v: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center justify-between gap-3 text-[11px]", className)}>
      <span className="text-white/40">{k}</span>
      <span className="text-right font-medium text-white/70">{v}</span>
    </div>
  );
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <th
      className={cn(
        "h-8 px-3 text-left text-[9.5px] font-medium tracking-[0.08em] text-white/35 uppercase",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  className,
  colSpan,
}: {
  children?: ReactNode;
  className?: string;
  colSpan?: number;
}) {
  return (
    <td colSpan={colSpan} className={cn("px-3 py-2.5 text-[11.5px] text-white/75", className)}>
      {children}
    </td>
  );
}

/** A tiny inline sparkline-free bar chart: current month in blue, prior in gray. */
export function RevenueBars({
  data,
  className,
}: {
  data: { month: string; current: number; prior: number }[];
  className?: string;
}) {
  const max = Math.max(...data.flatMap((d) => [d.current, d.prior])) * 1.15;
  return (
    <div className={cn("flex items-end gap-3", className)}>
      {data.map((d) => (
        <div key={d.month} className="flex flex-1 flex-col items-center gap-1.5">
          <span className="text-[9.5px] font-medium text-white/45">{d.current}</span>
          <div className="flex h-28 w-full items-end justify-center gap-1">
            <div
              className="w-1/3 rounded-t-[3px] bg-white/15"
              style={{ height: `${(d.prior / max) * 100}%` }}
            />
            <div
              className="w-1/3 rounded-t-[3px] bg-primary/85"
              style={{ height: `${(d.current / max) * 100}%` }}
            />
          </div>
          <span className="text-[10px] text-white/35">{d.month}</span>
        </div>
      ))}
    </div>
  );
}

/** Primary action: the one blue pill on a screen. */
export const btnPrimary =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded-full bg-primary px-3.5 text-[11.5px] font-semibold text-primary-foreground shadow-[0_6px_18px_rgba(10,132,255,0.35)] transition-colors hover:bg-primary-hover";

/** Quiet action on the canvas. */
export const btnGhost =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-white/[0.1] bg-white/[0.03] px-3 text-[11.5px] font-medium text-white/75 transition-colors hover:bg-white/[0.07] hover:text-white";

/** Field surface used by every form in the workspace. */
export const fieldCls =
  "h-9 w-full rounded-lg border border-white/[0.1] bg-white/[0.05] px-2.5 text-[12px] text-white placeholder:text-white/30 outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20";
