"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { ChromaticImage } from "@/components/ui/chromatic-image";
import { cn } from "@/lib/shadcn/utils";

export type ChromaticCarouselItem = {
  image: string;
  title?: string;
  subtitle?: string;
  meta?: string;
};

/**
 * Chromatic image strip. Interactive by default; with `variant="backdrop"` it
 * becomes a silent, auto-scrolling layer behind page content.
 */
export function ChromaticImageCarousel({
  items,
  eyebrow,
  heading,
  variant = "showcase",
  className,
  itemClassName,
  imageClassName,
}: {
  items: ChromaticCarouselItem[];
  eyebrow?: string;
  heading?: string;
  variant?: "showcase" | "backdrop";
  className?: string;
  itemClassName?: string;
  imageClassName?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const backdrop = variant === "backdrop";
  // Backdrop duplicates the strip so the marquee loops without a visible seam.
  const slides = backdrop ? [...items, ...items] : items;

  const move = (direction: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth * 0.72, behavior: "smooth" });
  };

  return (
    <div
      aria-hidden={backdrop || undefined}
      className={cn(
        "w-full overflow-hidden",
        backdrop ? "pointer-events-none" : "py-8 pl-6 sm:py-10 sm:pl-8",
        className,
      )}
    >
      {!backdrop && (eyebrow || heading) && (
        <div className="flex items-end justify-between gap-6 pr-6 sm:pr-8">
          <div className="flex flex-col gap-2">
            {eyebrow && (
              <p className="font-mono text-sm tracking-wide text-[#EBEBF5]/40">{eyebrow}</p>
            )}
            {heading && (
              <h3 className="text-balance text-3xl font-medium tracking-tight sm:text-4xl">
                {heading}
              </h3>
            )}
          </div>
          <div className="flex shrink-0 gap-2">
            <CarouselButton label="Sebelumnya" onClick={() => move(-1)}>
              <ArrowLeft className="size-6 shrink-0" />
            </CarouselButton>
            <CarouselButton label="Berikutnya" onClick={() => move(1)} filled>
              <ArrowRight className="size-6 shrink-0" />
            </CarouselButton>
          </div>
        </div>
      )}

      <div
        ref={trackRef}
        className={cn(
          "flex gap-4 pt-8 sm:gap-5",
          backdrop ? "lg-marquee h-full w-max items-center gap-2 pt-0" : "snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        )}
      >
        {slides.map((item, index) => (
          <article
            key={`${item.image}-${index}`}
            className={cn(
              "flex snap-start flex-col gap-4",
              backdrop ? "w-[46vw] max-w-[440px] shrink-0 md:w-[30vw] lg:w-[22vw]" : "min-w-[82%] sm:min-w-[56%] lg:min-w-[42%]",
              itemClassName,
            )}
          >
            <ChromaticImage
              src={item.image}
              alt={item.title ?? "Visual Santosa"}
              backgroundColor="#171717"
              zoom={0.12}
              displacement={0.032}
              chromaticShift={0.008}
              tilt={backdrop ? 0 : 0.16}
              className={cn(
                "aspect-[4/5] rounded-[min(1vw,12px)] outline-1 -outline-offset-1 outline-white/10",
                imageClassName,
              )}
            />
            {!backdrop && (
              <div className="flex items-start justify-between gap-5">
                <div className="flex min-w-0 flex-col gap-1">
                  <h4 className="truncate text-xl font-medium">{item.title}</h4>
                  <p className="text-base/7 text-[#EBEBF5]/65 sm:text-sm/6">{item.subtitle}</p>
                </div>
                <p className="shrink-0 pt-1 font-mono text-sm tracking-wide text-[#EBEBF5]/40">
                  {item.meta}
                </p>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

function CarouselButton({
  label,
  onClick,
  filled = false,
  children,
}: {
  label: string;
  onClick: () => void;
  filled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "grid size-10 place-items-center rounded-full ring-1 transition",
        filled
          ? "bg-white text-[#0B0B12] ring-white"
          : "text-white ring-white/20 hover:bg-white/[0.08]",
      )}
    >
      {children}
    </button>
  );
}
