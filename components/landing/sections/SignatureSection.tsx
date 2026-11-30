import { Signature } from "lucide-react";

import { SignPagePreview } from "@/components/landing/mock/SignPagePreview";
import { SIGN_STEPS } from "@/components/landing/content";

/** The differentiator: public invoice signing, on a warm gradient panel. */
export function SignatureSection() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-5 pt-20 md:px-10 lg:pt-[110px]">
      <div
        className="flex flex-col gap-10 rounded-[36px] border border-white/20 p-8 shadow-[0_24px_70px_rgba(0,0,0,0.35)] md:p-12 lg:flex-row lg:items-center lg:gap-14 lg:p-[64px_56px]"
        style={{
          backgroundColor: "#150D28",
          backgroundImage:
            "radial-gradient(40% 40% at 85% 5%, rgba(255,255,255,0.3), transparent 100%), linear-gradient(-116.946deg, #FF7A3D 14.645%, #FF2D87 44.343%, #7C4DFF 69.799%, #00C2FF 85.355%)",
        }}
      >
        <div className="flex flex-1 flex-col gap-[22px]">
          <span className="flex w-fit items-center gap-1.5 rounded-full bg-black/25 px-3 py-1.5 text-[11px] font-semibold tracking-[1.6px]">
            <Signature className="size-[13px]" />
            PEMBEDA UTAMA
          </span>
          <h2 className="text-[32px] leading-[1.14] font-semibold tracking-[-1.1px] md:text-[38px] lg:text-[42px] lg:leading-[48px] lg:tracking-[-1.3px]">
            Klien menandatangani invoice tanpa membuat akun.
          </h2>
          <p className="text-[15px] leading-[26px] text-white/85 md:text-base">
            Satu link, berlaku 7 hari, dapat dicabut kapan saja. Tidak ada cetak, scan, atau kirim
            balik lewat chat — dan tidak ada data workspace lain yang bisa diakses dari halaman itu.
          </p>
          <ol className="pt-1.5">
            {SIGN_STEPS.map((item) => (
              <li key={item.step} className="flex gap-4 border-t border-white/20 py-3.5">
                <span className="text-[12px] font-semibold text-white/65">{item.step}</span>
                <div>
                  <p className="text-[15px] font-semibold">{item.title}</p>
                  <p className="mt-0.5 text-[13px] leading-[19px] text-white/70">{item.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <SignPagePreview />
      </div>
    </div>
  );
}
