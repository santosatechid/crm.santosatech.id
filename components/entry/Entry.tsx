import Link from "next/link";
import { type ReactNode } from "react";
import { Lock } from "lucide-react";

import { Brand } from "@/components/landing/ui/Brand";
import { GlassPanel } from "@/components/ui/glass";
import { cn } from "@/lib/shadcn/utils";

/** Shared control styling for the dark auth card (input, select, textarea). */
export const entryInputClass =
  "h-[52px] w-full rounded-2xl border border-white/12 bg-white/[0.06] px-4 text-[15px] text-white outline-none transition placeholder:text-white/25 focus:border-[#0A84FF]/70 focus:bg-white/[0.09] focus:ring-2 focus:ring-[#0A84FF]/20 disabled:opacity-50";

/**
 * The entry screens: dark canvas, one floating glass card, brand top bar and a
 * quiet footer line. Every auth page routes through this frame.
 */
export function EntryScreen({
  topRight,
  children,
}: {
  topRight?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="landing landing-canvas flex min-h-svh flex-col justify-between">
      <header className="flex items-center justify-between gap-3 px-5 py-6 sm:px-14 sm:py-[38px]">
        <Brand />
        {topRight}
      </header>

      <main className="flex flex-col items-center px-4 py-6 sm:px-14">
        <div className="relative flex w-full max-w-[520px] justify-center">
          <div
            aria-hidden
            className="absolute top-0 left-1/2 size-[470px] -translate-x-1/2 rounded-[100px] bg-[radial-gradient(45%_45%_at_50%_50%,rgba(10,132,255,0.24),transparent_100%)] blur-[20px]"
          />
          <GlassPanel className="relative z-10 w-full max-w-[452px] rounded-[32px] bg-white/[0.06] p-7 backdrop-blur-[16px] sm:p-10 sm:pb-8">
            {children}
          </GlassPanel>
        </div>
      </main>

      <footer className="flex flex-col items-start justify-between gap-2 px-5 pb-8 text-[12px] text-[#EBEBF5]/35 sm:flex-row sm:items-center sm:px-14 sm:pb-[38px]">
        <p>© 2026 Santosa · crm.santosatech.id</p>
        <p className="flex items-center gap-1.5">
          <Lock className="size-3" />
          Koneksi terenkripsi · data terisolasi per workspace
        </p>
      </footer>
    </div>
  );
}

/** Card body stack: heading, fields, actions. */
export function EntryForm({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-6">{children}</div>;
}

/** Blue mark, title and one-sentence promise at the top of the card. */
export function EntryHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col gap-[18px]">
      <span className="grid size-[46px] shrink-0 place-items-center rounded-2xl bg-[#0A84FF] text-2xl font-bold shadow-[0_8px_22px_rgba(10,132,255,0.35)]">
        S
      </span>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-[26px] leading-[32px] font-semibold tracking-[-0.9px] text-balance sm:text-[28px]">
          {title}
        </h1>
        <p className="text-sm leading-[21px] text-pretty text-[#EBEBF5]/55">{description}</p>
      </div>
    </div>
  );
}

/** One labelled field with optional hint or inline error. */
export function EntryField({
  label,
  htmlFor,
  hint,
  error,
  delay,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  error?: string;
  delay?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-2", delay)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-[13px] font-medium text-[#EBEBF5]/65">
          {label}
        </label>
        {hint}
      </div>
      {children}
      {error ? (
        <p role="alert" className="text-[11.5px] text-[#FF453A]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** A named run of fields — a small uppercase section label, no extra chrome. */
export function EntryGroup({
  label,
  delay,
  children,
}: {
  label: string;
  delay?: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={label} className={cn("flex flex-col gap-4", delay)}>
      <h2 className="text-[11px] font-semibold tracking-[1.2px] text-[#EBEBF5]/40 uppercase">
        {label}
      </h2>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}

/** The rule that says what comes next, with its label riding on the line. */
export function EntryDivider({
  label,
  delay,
}: {
  label: string;
  delay?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3", delay)}>
      <span className="h-px flex-1 bg-white/10" />
      <span className="text-[12px] font-medium text-[#EBEBF5]/35">{label}</span>
      <span className="h-px flex-1 bg-white/10" />
    </div>
  );
}

/** The legal line at the bottom of the card. */
export function EntryFooter({
  delay,
  children,
}: {
  delay?: string;
  children: ReactNode;
}) {
  return (
    <p
      className={cn(
        "text-center text-[11px] leading-[17px] text-pretty text-[#EBEBF5]/35",
        delay,
      )}
    >
      {children}
    </p>
  );
}

/** A link inside a sentence — the only place the accent appears as text. */
export function EntryLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-lg font-semibold text-white underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-[#0A84FF]/60 focus-visible:outline-none"
    >
      {children}
    </Link>
  );
}

/** Top-bar question + link, the one navigation the auth card does not repeat. */
export function EntryTopLink({ prompt, href, label }: { prompt: string; href: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5 text-[13px] sm:text-sm">
      <span className="hidden text-[#EBEBF5]/35 sm:inline">{prompt}</span>
      <Link
        href={href}
        className="rounded-lg font-semibold text-white underline-offset-4 hover:underline"
      >
        {label}
      </Link>
    </div>
  );
}
