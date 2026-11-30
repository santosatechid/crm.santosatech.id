import { FileText, User } from "lucide-react";

/** Client detail preview inside the CRM module card. */
export function CrmPreview() {
  return (
    <>
      <div className="flex items-center gap-2.5">
        <span className="size-[34px] shrink-0 rounded-[10px] bg-[#0A84FF] bg-[linear-gradient(-140deg,rgba(255,255,255,0.3),rgba(255,255,255,0))]" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold">Nusantara Studio</p>
          <p className="truncate text-[11px] text-[#EBEBF5]/35">Agensi · Jakarta Selatan</p>
        </div>
        <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#30D158]/12 px-2.5 py-1 text-[10px] font-medium">
          <span className="size-1.5 rounded-full bg-[#30D158]" />
          Aktif
        </span>
      </div>

      <MetaRow icon={<User className="size-3 shrink-0 text-[#EBEBF5]/35" />} label="Kontak utama" value="Rina Prasetyo" />
      <MetaRow icon={<FileText className="size-3 shrink-0 text-[#EBEBF5]/35" />} label="NPWP" value="01.234.567.8-901.000" />

      <div className="lg-hairline flex items-center gap-2 pt-2.5 pb-1">
        <span className="size-1.5 rounded-full bg-[#0A84FF]" />
        <p className="min-w-0 flex-1 text-[11px] text-[#EBEBF5]/65">
          Telepon kickoff proyek — 12 Nov, Andi
        </p>
      </div>
    </>
  );
}

function MetaRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="lg-hairline flex items-center gap-2 py-[9px]">
      {icon}
      <p className="text-[11px] text-[#EBEBF5]/35">{label}</p>
      <p className="min-w-0 flex-1 truncate text-right text-[11px] font-medium text-[#EBEBF5]/65">
        {value}
      </p>
    </div>
  );
}
