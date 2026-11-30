import { Shield, User } from "lucide-react";

import { redirect } from "next/navigation";

import { InviteDialog } from "@/components/crm/inviteDialog";
import { InvoicePrefsForm } from "@/components/crm/invoicePrefsForm";
import { MembersTable } from "@/components/crm/membersTable";
import { SegTabs } from "@/components/crm/tabs";
import {
  KV,
  PageHeader,
  Panel,
  PanelBody,
  PanelHead,
  btnGhost,
} from "@/components/crm/primitives";
import { getWorkspaceSettings, listMembers } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";

const TABS = [
  { label: "Anggota & peran", href: "/dashboard/settings" },
  { label: "Profil kantor", href: "/dashboard/settings/office-profile" },
  { label: "Log aktivitas", href: "/dashboard/settings/activity-log" },
];

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const current = await getWorkspace();
  if (!current) redirect("/auth");
  const [members, settings] = await Promise.all([
    listMembers(current.clientId),
    getWorkspaceSettings(current.clientId),
  ]);
  const workspace = {
    name: settings?.name ?? current.name,
    id: current.clientId,
    domain: settings?.domain ?? "crm.santosatech.id",
    planUsage: members.length,
    planLimit: 20,
    plan: "Paket Tim",
    invoicePrefix: "INV-{tahun}-{urut}",
    taxDefault: "11%",
    paymentTerm: "14 hari",
    currency: "IDR · Rupiah",
    timezone: "Asia/Jakarta (WIB)",
    locale: "Bahasa Indonesia",
    storage: "— / 10 GB",
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Pengaturan"
        title="Anggota & peran"
        description={`${workspace.planUsage} dari ${workspace.planLimit} pengguna ${workspace.plan} · data terisolasi per workspace.`}
        actions={
          <>
            <button type="button" className={btnGhost}>
              Bukti audit
            </button>
            <InviteDialog />
          </>
        }
      />

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <Panel>
            <PanelHead title="Anggota workspace" />
            <PanelBody className="py-3">
              <MembersTable members={members} />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Preferensi invoice" />
            <PanelBody>
              <InvoicePrefsForm
                defaults={{
                  invoicePrefix: settings?.invoicePrefix ?? "INV-{tahun}-{urut}",
                  taxDefault: settings?.taxDefault ?? "11%",
                  paymentTerm: settings?.paymentTerm ?? "14 hari",
                }}
              />
            </PanelBody>
          </Panel>
        </div>

        <div className="space-y-3">
          <Panel>
            <PanelHead title="Peran & izin" />
            <PanelBody className="space-y-3 py-3">
              {[
                { icon: Shield, title: "Owner", text: "Akses penuh: laporan owner, kelola peran & tagihan." },
                { icon: User, title: "Admin", text: "Kelola klien, invoice, dan tugas. Tanpa akses peran & tagihan." },
                { icon: User, title: "Member", text: "Kerjakan tugas yang ditugaskan, lihat klien & invoice terkait." },
              ].map((role) => (
                <div key={role.title} className="flex items-start gap-2.5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04]">
                    <role.icon className="size-3.5 text-white/45" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold text-white">{role.title}</p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-white/40">{role.text}</p>
                  </div>
                </div>
              ))}
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Workspace" />
            <PanelBody className="space-y-1.5 py-3">
              <KV k="Nama" v={workspace.name} />
              <KV k="Workspace ID" v={workspace.id} />
              <KV k="Paket" v={workspace.plan} />
              <KV k="Isolasi data" v="workspace_id aktif" />
              <KV k="Zona waktu" v={workspace.timezone} />
              <KV k="Domain publik" v={workspace.domain} />
              <KV k="Bahasa" v={workspace.locale} />
              <KV k="Retensi data" v="7 tahun" />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Penggunaan" />
            <PanelBody className="space-y-2.5 py-3">
              <div>
                <div className="flex items-center justify-between text-[10.5px]">
                  <span className="text-white/50">Pengguna</span>
                  <span className="text-white/70">
                    {workspace.planUsage} / {workspace.planLimit}
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                  <div className="h-full w-[40%] rounded-full bg-primary" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-[10.5px]">
                  <span className="text-white/50">Penyimpanan</span>
                  <span className="text-white/70">{workspace.storage}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                  <div className="h-full w-[24%] rounded-full bg-primary" />
                </div>
              </div>
              <p className="text-[10.5px] text-primary">Kelola workspace ↗</p>
            </PanelBody>
          </Panel>
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-white/[0.06] pt-3">
        <SegTabs items={TABS} />
      </div>
    </div>
  );
}
