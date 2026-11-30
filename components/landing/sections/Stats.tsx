import { STATS } from "@/components/landing/content";

/** Four proof points in one glass strip. */
export function Stats() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-5 md:px-10">
      <div className="lg-glass grid grid-cols-2 gap-y-6 rounded-[26px] bg-white/[0.06] px-2 py-2 lg:flex lg:items-center">
        {STATS.map((item, index) => (
          <div key={item.value} className="flex flex-1 items-center">
            {index > 0 && <span className="hidden h-11 w-px bg-white/10 lg:block" />}
            <div className="px-5 py-[22px] lg:px-[26px]">
              <p className="text-[22px] font-semibold tracking-[-0.6px] whitespace-nowrap lg:text-[26px]">
                {item.value}
              </p>
              <p className="mt-1 text-[13px] text-[#EBEBF5]/40">{item.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
