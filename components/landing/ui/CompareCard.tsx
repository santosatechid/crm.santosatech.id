import { cn } from "@/lib/shadcn/utils";
import { IconRow } from "./IconRow";

/** "Sebelum / Dengan Santosa" comparison panel. */
export function CompareCard({
  title,
  note,
  items,
  variant = "muted",
}: {
  title: string;
  note: string;
  items: { title: string; detail: string }[];
  variant?: "muted" | "highlight";
}) {
  const highlight = variant === "highlight";
  return (
    <div
      className={cn(
        "lg-glass flex flex-col gap-[22px] rounded-[28px] p-8",
        highlight ? "bg-white/[0.09]" : "bg-white/[0.035]",
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <h3
          className={cn(
            "text-xl font-semibold tracking-[-0.3px]",
            highlight ? "text-white" : "text-[#EBEBF5]/65",
          )}
        >
          {title}
        </h3>
        <p className="text-[12px] text-[#EBEBF5]/35">{note}</p>
      </div>
      <ul>
        {items.map((item) => (
          <IconRow
            key={item.title}
            mutedTitle={!highlight}
            title={item.title}
            detail={item.detail}
            icon={
              <span
                className={cn(
                  "lg-glass-soft grid size-6 shrink-0 place-items-center rounded-lg",
                  highlight ? "bg-white/[0.12]" : "bg-white/[0.06]",
                )}
              >
                {highlight ? (
                  <CheckIcon />
                ) : (
                  <XIcon />
                )}
              </span>
            }
          />
        ))}
      </ul>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 13 13" className="size-[13px]" fill="none" aria-hidden>
      <path
        d="M2.5 7.2 5 9.7l5.5-6"
        stroke="#30D158"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 13 13" className="size-[13px]" fill="none" aria-hidden>
      <path
        d="M3.2 3.2l6.6 6.6M9.8 3.2 3.2 9.8"
        stroke="rgba(235,235,245,0.35)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
