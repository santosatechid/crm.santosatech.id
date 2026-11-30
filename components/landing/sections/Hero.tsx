import { ArrowRight, Play } from "lucide-react";

import { AppMock } from "@/components/landing/mock/AppMock";
import { Cta } from "@/components/ui/cta";
import { GlassPill } from "@/components/ui/glass";

/** Headline block plus the dashboard preview. */
export function Hero() {
  return (
    <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-center gap-6 px-5 pt-16 pb-14 md:px-10 md:pt-20 lg:px-[120px] lg:pt-[92px] lg:pb-20">
      <GlassPill className="gap-[9px] bg-white/[0.06] py-[7px] pr-[15px] pl-[11px] text-[13px] font-medium">
        <span className="size-[7px] rounded-full bg-[#30D158]" />
        Baru · Klien menandatangani invoice lewat link, tanpa akun
      </GlassPill>

      <h1 className="max-w-[1080px] text-center text-[40px] leading-[1.08] font-bold tracking-[-1.6px] md:text-[56px] md:tracking-[-2.2px] lg:text-[72px] lg:leading-[74px] lg:tracking-[-2.6px]">
        Klien, pekerjaan, dan tagihan.
        <br />
        Akhirnya di satu tempat.
      </h1>

      <p className="max-w-[660px] text-center text-[17px] leading-[29px] text-[#EBEBF5]/65 md:text-[19px]">
        Santosa menyatukan CRM, invoice, dan task management untuk kantor jasa 3–30 orang. Buat
        invoice dalam 2 menit, lalu biarkan klien menandatanganinya dari satu link.
      </p>

      <div className="flex flex-col items-center gap-3 pt-2 sm:flex-row">
        <Cta href="/auth" size="lg">
          Mulai uji coba 14 hari
          <ArrowRight className="size-[17px]" />
        </Cta>
        <Cta href="#alur-kerja" variant="ghost" size="lg" className="px-6">
          <Play className="size-[15px]" />
          Lihat demo 2 menit
        </Cta>
      </div>

      <p className="max-w-[660px] text-center text-[13px] text-[#EBEBF5]/35">
        Tanpa kartu kredit · Bahasa Indonesia &amp; Rupiah · Data terisolasi per workspace
      </p>

      <div className="w-full max-w-[1160px] pt-[22px]">
        <AppMock />
      </div>
    </div>
  );
}
