import { Linkedin, Mail, Twitter } from "lucide-react";

import { CONTACT_EMAIL, FOOTER_COLUMNS } from "@/components/landing/content";
import { Brand } from "@/components/landing/ui/Brand";

const SOCIALS = [
  { icon: Twitter, label: "Twitter", href: "#" },
  { icon: Linkedin, label: "LinkedIn", href: "#" },
  { icon: Mail, label: "Email", href: `mailto:${CONTACT_EMAIL}` },
];

/** Site footer: brand, link columns, socials. */
export function Footer() {
  return (
    <footer className="mx-auto flex w-full max-w-[1440px] flex-col gap-9 px-5 pt-20 pb-12 md:px-10 lg:px-[120px] lg:pt-24">
      <div className="flex flex-col gap-10 lg:flex-row lg:justify-between">
        <div className="lg:w-[320px]">
          <Brand />
          <p className="mt-3.5 text-[13px] leading-[21px] text-[#EBEBF5]/35">
            CRM, invoice, dan task management untuk kantor jasa di Indonesia. Satu workspace, satu
            siklus kerja.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:gap-16">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="text-[12px] font-semibold tracking-[0.6px] text-[#EBEBF5]/35">
                {column.title}
              </p>
              <ul className="mt-3 flex flex-col gap-[11px]">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm font-medium text-[#EBEBF5]/65 hover:text-white"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="lg-hairline flex flex-col items-start justify-between gap-4 pt-[22px] sm:flex-row sm:items-center">
        <p className="text-[12px] text-[#EBEBF5]/35">© 2026 Santosa · crm.santosatech.id</p>
        <div className="flex items-center gap-2">
          {SOCIALS.map((social) => (
            <a
              key={social.label}
              href={social.href}
              aria-label={social.label}
              className="lg-glass grid size-8 place-items-center rounded-full bg-white/[0.06] text-[#EBEBF5]/65 transition hover:text-white"
            >
              <social.icon className="size-3.5" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
