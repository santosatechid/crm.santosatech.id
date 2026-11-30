import { ReceiptText } from "lucide-react";

import { BOARDS } from "./data";

/** Mini kanban inside the task module card. */
export function TaskBoardPreview() {
  const dot = (color: string) => <span className={`size-1.5 shrink-0 rounded-full ${color}`} />;

  return (
    <>
      <div className="flex w-full items-start gap-2">
        {BOARDS.map((column) => (
          <div key={column.label} className="flex min-w-0 flex-1 flex-col gap-1.5">
            <p className="flex items-center gap-1 text-[9.5px] font-semibold whitespace-nowrap text-[#EBEBF5]/40">
              {dot(column.dot)}
              {column.label}
            </p>
            {column.cards.map((card) => (
              <div
                key={card}
                className="lg-glass-soft flex flex-col gap-1 rounded-lg bg-white/[0.07] px-2 py-1.5"
              >
                <p className="text-[10px] leading-[13px] font-medium">{card}</p>
                <p className="flex items-center gap-1 text-[9px] text-[#EBEBF5]/40">
                  {dot(column.dot)}
                  28 Nov
                </p>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="mt-1 flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#0A84FF] px-3 py-2 text-[10.5px] font-semibold whitespace-nowrap">
        <ReceiptText className="size-3" />
        Buat invoice dari tugas ini
      </div>
    </>
  );
}
