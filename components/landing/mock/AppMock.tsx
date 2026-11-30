import { Search } from "lucide-react";

import { InvoiceTable } from "./InvoiceTable";
import { KpiGrid } from "./KpiGrid";
import { TaskList } from "./TaskList";

/** The dashboard chrome shown under the hero. */
export function AppMock() {
  return (
    <div className="lg-glass w-full rounded-[30px] bg-[#0B0B12]/72 p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="grid size-5 place-items-center rounded-[7px] bg-[#0A84FF] text-[11px] font-bold">
            S
          </span>
          <span className="text-[13px] font-semibold">santosa</span>
          <span className="h-3.5 w-px bg-white/10" />
          <span className="text-[13px] text-[#EBEBF5]/65">Dashboard</span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-[7px] rounded-full bg-white/[0.06] px-3 py-1.5 text-[12px] text-[#EBEBF5]/40 sm:flex">
            <Search className="size-3" />
            Cari klien, invoice, tugas…
          </span>
          <span className="grid size-[26px] place-items-center rounded-full bg-white/[0.12] text-[10px] font-semibold">
            AR
          </span>
        </div>
      </div>

      <div className="mt-4">
        <KpiGrid />
      </div>

      <div className="mt-3 flex flex-col gap-3 lg:flex-row">
        <InvoiceTable />
        <TaskList />
      </div>
    </div>
  );
}
