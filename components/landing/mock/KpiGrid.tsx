import { KPIS } from "./data";

/** Four headline numbers of the fake dashboard. */
export function KpiGrid() {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {KPIS.map((kpi) => (
        <div key={kpi.label} className="lg-glass-soft rounded-[18px] bg-white/[0.04] p-4">
          <p className="text-[11px] font-medium text-[#EBEBF5]/40">{kpi.label}</p>
          <p className="mt-1.5 text-xl font-semibold tracking-[-0.6px] lg:text-2xl">{kpi.value}</p>
          <p className="mt-1 text-[11px] text-[#EBEBF5]/40">{kpi.note}</p>
        </div>
      ))}
    </div>
  );
}
