import { redirect } from "next/navigation";

import { BankForm } from "@/components/crm/bankForm";
import { LogoForm } from "@/components/crm/logoForm";
import { SignatureForm } from "@/components/crm/signatureForm";
import { WorkspaceForm } from "@/components/crm/workspaceForm";
import { SegTabs } from "@/components/crm/tabs";
import {
  KV,
  PageHeader,
  Panel,
  PanelBody,
  PanelHead,
  btnGhost,
} from "@/components/crm/primitives";
import { getWorkspaceSettings } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";

const TABS = [
  { label: "Anggota & peran", href: "/dashboard/settings" },
  { label: "Profil kantor", href: "/dashboard/settings/office-profile" },
  { label: "Log aktivitas", href: "/dashboard/settings/activity-log" },
];

export const dynamic = "force-dynamic";

export default async function OfficeProfilePage() {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");
  const settings = await getWorkspaceSettings(workspace.clientId);
  const accent = settings?.invoiceColor ?? "#0A84FF";
  const bankFooter =
    [settings?.bank, settings?.accountNumber, settings?.accountName]
      .filter((value) => value)
      .join(" ") || null;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Pengaturan"
        title="Profil kantor"
        description="Nama, logo, alamat, kontak, dan rekening yang tampil di setiap invoice."
        actions={
          <a href="/dashboard/settings" className={btnGhost}>
            Anggota & peran
          </a>
        }
      />

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <Panel>
            <PanelHead title="Identitas kantor" hint="terlihat oleh klien di invoice" />
            <PanelBody>
              <WorkspaceForm
                defaults={{
                  name: settings?.name ?? workspace.name,
                  email: settings?.email === "—" ? "" : (settings?.email ?? ""),
                  phone: settings?.phone === "—" ? "" : (settings?.phone ?? ""),
                  address: settings?.address === "—" ? "" : (settings?.address ?? ""),
                }}
              />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Logo & warna invoice" />
            <PanelBody>
              <LogoForm
                defaults={{
                  logoUrl: settings?.logoUrl ?? null,
                  invoiceColor: accent,
                }}
              />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Tanda tangan invoice" hint="blok Dibuat Oleh" />
            <PanelBody>
              <SignatureForm
                defaults={{
                  signatureUrl: settings?.signatureUrl ?? null,
                  signerName: settings?.signerName ?? "",
                  signerTitle: settings?.signerTitle ?? "",
                }}
              />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Rekening pembayaran" hint="tercetak di footer invoice" />
            <PanelBody>
              <BankForm
                defaults={{
                  bank: settings?.bank ?? "",
                  accountNumber: settings?.accountNumber ?? "",
                  accountName: settings?.accountName ?? "",
                  branch: settings?.branch ?? "",
                }}
              />
            </PanelBody>
          </Panel>
        </div>

        <div className="space-y-3">
          <Panel>
            <PanelHead title="Pratinjau di invoice" />
            <PanelBody className="py-3">
              <div className="flex items-start gap-2.5">
                {settings?.logoUrl ? (
                  <img
                    src={settings.logoUrl}
                    alt="Logo kantor"
                    className="size-7 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <span
                    className="flex size-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold text-white"
                    style={{ backgroundColor: accent }}
                  >
                    S
                  </span>
                )}
                <div>
                  <p className="text-[11.5px] font-semibold text-white">
                    {settings?.name ?? workspace.name}
                  </p>
                  {settings?.address && settings.address !== "—" ? (
                    <p className="text-[9.5px] leading-relaxed text-white/35">{settings.address}</p>
                  ) : null}
                  {settings?.email && settings.email !== "—" ? (
                    <p className="text-[9.5px] text-white/35">
                      {settings.email}
                      {settings.phone && settings.phone !== "—" ? ` · ${settings.phone}` : ""}
                    </p>
                  ) : null}
                </div>
              </div>
              {bankFooter ? (
                <p className="mt-3 border-t border-white/[0.06] pt-2 text-[9.5px] text-white/35">
                  Pembayaran ke {bankFooter}
                </p>
              ) : (
                <p className="mt-3 border-t border-white/[0.06] pt-2 text-[9.5px] text-white/25">
                  Rekening belum diisi — tidak tampil di footer invoice.
                </p>
              )}
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Regional" />
            <PanelBody className="space-y-1.5 py-3">
              <KV k="Zona waktu" v="Asia/Jakarta (WIB)" />
              <KV k="Bahasa" v="Bahasa Indonesia" />
              <KV k="Mata uang" v="IDR · Rupiah" />
              <KV k="Format tanggal" v="28 Nov 2026" />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Perubahan & invoice lama" />
            <PanelBody className="space-y-2 py-3">
              <p className="text-[10px] leading-relaxed text-white/40">
                Info kantor dan rekening dipakai pada invoice baru. Invoice yang sudah terkirim
                tidak berubah.
              </p>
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
