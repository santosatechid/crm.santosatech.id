import { ChromaticImageCarousel, type ChromaticCarouselItem } from "@/components/ui/chromatic-image-carousel";

/** Vertical 4K stills of green valleys, stored locally so the page never waits on a CDN. */
const BACKDROP_ITEMS: ChromaticCarouselItem[] = [
  { image: "/landing/valley-1.webp" },
  { image: "/landing/valley-2.webp" },
  { image: "/landing/valley-3.webp" },
];

/**
 * One fixed chromatic strip behind the whole landing page. Sections paint their
 * own glass panels on top, so the strip stays quiet: dimmed, blurred, and
 * faded only at the horizontal edges — never at the bottom, so every section
 * keeps a lit backdrop as the page scrolls.
 */
export function LandingBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <ChromaticImageCarousel
        items={BACKDROP_ITEMS}
        variant="backdrop"
        className="h-full opacity-50 blur-[2px] [mask-image:linear-gradient(to_right,transparent_0%,black_10%,black_90%,transparent_100%)]"
        itemClassName="h-full w-auto"
        imageClassName="h-full w-auto aspect-[3/4] rounded-none"
      />
      <div className="absolute inset-0 bg-[#08080C]/65" />
      <div className="absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_0%,rgba(8,8,12,0.55),transparent_70%)]" />
    </div>
  );
}
