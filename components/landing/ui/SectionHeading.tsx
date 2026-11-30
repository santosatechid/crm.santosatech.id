import { cn } from "@/lib/shadcn/utils";

/** Eyebrow + title + optional lede, the heading block every section repeats. */
export function SectionHeading({
  eyebrow,
  title,
  lede,
  className,
  titleClassName,
}: {
  eyebrow: string;
  title: string;
  lede?: string;
  className?: string;
  titleClassName?: string;
}) {
  return (
    <div className={cn("flex max-w-[760px] flex-col gap-4", className)}>
      <p className="text-[12px] font-semibold tracking-[1.8px] text-[#EBEBF5]/40">{eyebrow}</p>
      <h2
        className={cn(
          "text-[32px] leading-[1.12] font-semibold tracking-[-1px] md:text-[38px] lg:text-[44px] lg:leading-[51px] lg:tracking-[-1.4px]",
          titleClassName,
        )}
      >
        {title}
      </h2>
      {lede && <p className="text-[15px] leading-[26px] text-[#EBEBF5]/65 md:text-base">{lede}</p>}
    </div>
  );
}
