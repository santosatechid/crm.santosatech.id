"use client";

import { useRef } from "react";

import { cn } from "@/lib/shadcn/utils";

/**
 * Six single-digit boxes with paste, backspace and arrow-key support. Keeps no
 * value of its own — the parent owns the string.
 */
export function OtpInput({
  value,
  onChange,
  length = 6,
  disabled = false,
  autoFocus = true,
}: {
  value: string;
  onChange: (next: string) => void;
  length?: number;
  disabled?: boolean;
  autoFocus?: boolean;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = value.padEnd(length, " ").slice(0, length).split("");

  const focusAt = (index: number) => {
    refs.current[Math.max(0, Math.min(length - 1, index))]?.focus();
  };

  const setDigit = (index: number, digit: string) => {
    const next = value.padEnd(length, " ").split("");
    next[index] = digit;
    onChange(next.join("").replace(/\s/g, ""));
    if (digit) focusAt(index + 1);
  };

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-3">
      {digits.map((digit, index) => {
        const filled = Boolean(digit.trim());
        return (
          <input
            key={index}
            ref={(node) => {
              refs.current[index] = node;
            }}
            value={digit.trim()}
            onChange={(event) => {
              const typed = event.target.value.replace(/\D/g, "");
              if (!typed) return setDigit(index, "");
              setDigit(index, typed.slice(-1));
            }}
            onKeyDown={(event) => {
              if (event.key === "Backspace") {
                event.preventDefault();
                if (digit.trim()) setDigit(index, "");
                else {
                  setDigit(index - 1, "");
                  focusAt(index - 1);
                }
              }
              if (event.key === "ArrowLeft") {
                event.preventDefault();
                focusAt(index - 1);
              }
              if (event.key === "ArrowRight") {
                event.preventDefault();
                focusAt(index + 1);
              }
            }}
            onPaste={(event) => {
              event.preventDefault();
              const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
              if (!pasted) return;
              onChange(pasted.slice(0, length));
              focusAt(Math.min(pasted.length, length - 1));
            }}
            onFocus={(event) => event.target.select()}
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            aria-label={`Digit ${index + 1}`}
            maxLength={1}
            disabled={disabled}
            autoFocus={autoFocus && index === 0}
            className={cn(
              "h-[58px] w-[46px] rounded-[14px] border bg-white/[0.06] text-center text-[22px] font-semibold text-white outline-none transition backdrop-blur-[8px] sm:w-[52px]",
              filled || value.length === index
                ? "border-[#0A84FF]/70 bg-white/[0.1] ring-2 ring-[#0A84FF]/20"
                : "border-white/12 focus:border-[#0A84FF]/70",
              disabled && "opacity-50",
            )}
          />
        );
      })}
    </div>
  );
}
