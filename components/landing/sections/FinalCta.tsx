import { ArrowRight, CalendarClock } from "lucide-react";

import { CONTACT_EMAIL } from "@/components/landing/content";
import { Cta } from "@/components/ui/cta";

/** Closing gradient call-to-action. */
export function FinalCta() {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 pt-20 md:px-10 lg:px-[120px] lg:pt-[110px]">
      <div
        className="flex flex-col items-center gap-[22px] rounded-[36px] border border-white/15 px-6 py-14 text-center shadow-[0_24px_60px_rgba(0,0,0,0.4)] md:px-10 lg:p-[72px_64px]"
        style={{
          backgroundColor: "#0F1024",
          backgroundImage:
            "radial-gradient(45% 45% at 85% 0%, rgba(192,64,255,0.3), transparent 100%), radial-gradient(55% 50% at 50% 110%, rgba(10,132,255,0.35), transparent 100%)",
        }}
      >
        <h2 className="max-w-[760px] text-[34px] leading-[1.1] font-semibold tracking-[-1.2px] md:text-[44px] lg:text-[52px] lg:leading-[57px] lg:tracking-[-1.8px]">
          Mulai dari satu klien hari ini.
        </h2>
        <p className="max-w-[560px] text-[15px] leading-[26px] text-[#EBEBF5]/65 md:text-base">
          Uji coba 14 hari, tanpa kartu kredit. Tambah klien, buat tugas pertama, lalu kirim invoice
          pertama Anda sebelum hari ke-14.
        </p>
        <div className="flex flex-col items-center gap-3 pt-1.5 sm:flex-row">
          <Cta href="/auth" size="md" className="px-6">
            Buat workspace gratis
            <ArrowRight className="size-4" />
          </Cta>
          <Cta href={`mailto:${CONTACT_EMAIL}`} variant="ghost" size="md">
            <CalendarClock className="size-[15px]" />
            Jadwalkan demo
          </Cta>
        </div>
        <p className="text-[12px] text-[#EBEBF5]/35">
          Beta tertutup · 5–10 kantor · Bahasa Indonesia &amp; Rupiah
        </p>
      </div>
    </div>
  );
}
