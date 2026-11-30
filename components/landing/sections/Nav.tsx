import { ArrowRight } from "lucide-react";

import { Brand } from "@/components/landing/ui/Brand";
import { NAV_LINKS } from "@/components/landing/content";
import { Cta } from "@/components/ui/cta";

const navLink =
  "rounded-full px-3.5 py-2 text-sm font-medium text-[#EBEBF5]/65 transition hover:text-white";

/** Floating pill navigation over the hero. */
export function Nav() {
  return (
    <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pt-6 md:px-10 lg:px-[120px] lg:pt-7">
      <div className="lg-glass flex items-center justify-between gap-2 rounded-full bg-white/[0.07] p-2 pl-4 lg:gap-4 lg:p-2.5 lg:pl-5">
        <Brand />
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className={navLink}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1 lg:gap-2">
          <Cta href="/auth" variant="plain" size="sm" className="px-2.5 text-[13px] lg:px-4 lg:text-sm">
            Masuk
          </Cta>
          <Cta
            href="/auth"
            size="sm"
            className="px-3 text-[13px] shadow-[0_6px_18px_rgba(10,132,255,0.4)] lg:px-4 lg:text-sm"
          >
            Coba gratis
            <ArrowRight className="size-[15px]" />
          </Cta>
        </div>
      </div>
    </div>
  );
}
