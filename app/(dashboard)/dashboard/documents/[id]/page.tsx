import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { MousePointerClick } from "lucide-react";

import { CopyButton } from "@/components/crm/copyButton";
import { DocStatusControl } from "@/components/crm/docStatusControl";
import {
  FieldLabel,
  Initials,
  KV,
  PageHeader,
  Panel,
  PanelBody,
  PanelHead,
  Pill,
  btnGhost,
  fieldCls,
} from "@/components/crm/primitives";
import { type DocKind, docTone } from "@/lib/crm/data";
import { getDocumentDetail, getDocumentLink } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";

type Section = { heading: string; body?: string; bullets?: string[]; ordered?: boolean };

const CONTENT: Record<DocKind, Section[]> = {
  Perjanjian: [
    { heading: "Para pihak", body: "Perjanjian ini dibuat antara Santosa Studio (Penyedia) dan klien (Pihak Kedua), masing-masing diwakili oleh penanda tangan yang sah." },
    { heading: "Ruang lingkup pekerjaan", body: "Identitas merek utama, panduan merek 48 halaman, dan 10 aset social media untuk periode 2027, sesuai lampiran A." },
    { heading: "Biaya & pembayaran", body: "Nilai kontrak Rp 148.200.000, dibayar 50% saat penandatanganan dan 50% saat serah terima. Jatuh tempo 14 hari setelah invoice diterbitkan." },
    { heading: "Jangka waktu", body: "Berlaku 1 Januari – 31 Desember 2027 dan dapat diperpanjang melalui addendum tertulis yang ditandatangani kedua pihak." },
    { heading: "Kerahasiaan & kepemilikan", body: "Kedua pihak menjaga kerahasiaan data dan dokumen. Hak atas karya beralih kepada Klien setelah pelunasan penuh diterima." },
    { heading: "Pengakhiran & hukum", body: "Perjanjian dapat diakhiri dengan pemberitahuan 30 hari. Perjanjian ini tunduk pada hukum Republik Indonesia." },
    { heading: "Force majeure", body: "Kedua pihak dibebaskan dari kewajiban apabila terjadi keadaan di luar kendali, dengan pemberitahuan tertulis maksimal 7 hari." },
    { heading: "Lampiran", body: "Lampiran A (lingkup kerja) dan Lampiran B (jadwal pembayaran) merupakan bagian tidak terpisahkan dari perjanjian ini." },
  ],
  "PRD request": [
    { heading: "Latar belakang", body: "Tim finance membuat invoice termin dua secara manual setiap bulan; sering ada tagihan yang terlewat sebelum rilis 2027." },
    { heading: "Permintaan fitur", bullets: [
      "Invoice otomatis terbentuk dari tugas berstatus selesai, dengan klien dan item terisi.",
      "Satu tugas boleh menghasilkan lebih dari satu invoice (penagihan bertahap).",
      "Pengingat email H-3 sebelum jatuh tempo, dapat dimatikan per workspace.",
    ] },
    { heading: "Kriteria penerimaan", ordered: true, bullets: [
      "Invoice draft muncul di daftar dengan tautan ke tugas asal.",
      "Status invoice mengikuti aturan pembayaran yang sudah ada.",
      "Semua perubahan tercatat di bukti audit dan dapat diekspor.",
    ] },
  ],
  "Berita acara": [
    { heading: "Lingkup serah terima", body: "Pekerjaan interior tahap kedua telah diselesaikan sesuai lingkup yang disepakati pada 12 November 2026." },
    { heading: "Catatan", bullets: [
      "Seluruh item pada checklist serah terima diperiksa bersama.",
      "Dua catatan kosmetik disepakati selesai dalam masa pemeliharaan 14 hari.",
    ] },
    { heading: "Kesimpulan", body: "Kedua pihak menyatakan pekerjaan diterima dan kewajiban serah terima dinyatakan selesai pada tanggal dokumen ini." },
  ],
  Proposal: [
    { heading: "Ringkasan", body: "Kampanye akhir tahun 2026 untuk Nusantara Studio: 12 aset sosial, satu film pendek, dan panduan nada bicara merek." },
    { heading: "Lingkup pekerjaan", bullets: [
      "Riset audiens dan penyusunan pesan utama.",
      "Produksi 12 aset sosial untuk Instagram dan TikTok.",
      "Satu film pendek 60 detik dan potongan vertikal.",
    ] },
    { heading: "Investasi", body: "Total Rp 31.500.000 termasuk produksi dan revisi dua putaran. Pembayaran dibagi dua termin." },
    { heading: "Jadwal", body: "Kickoff 3 November, produksi 3 minggu, publikasi 1 Desember 2026." },
  ],
};

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");

  const { id } = await params;
  const doc = await getDocumentDetail(workspace.clientId, id);
  if (!doc) notFound();
  const signLink = (await getDocumentLink(workspace.clientId, id)) ?? "";

  const linkActive = doc.status === "Menunggu";
  const sections = CONTENT[doc.kind];

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={`Dokumen · ${doc.kind}`}
        title={doc.title}
        badges={<Pill tone={docTone(doc.status)}>{doc.status}</Pill>}
        description={`${doc.client} · ${doc.number} · ${doc.version} · dibuat ${doc.createdAt} oleh ${doc.owner}`}
        actions={
          <>
            <CopyButton value={signLink} label="Salin link" className={btnGhost} />
            <DocStatusControl documentId={doc.id} status={doc.status} />
          </>
        }
      />

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <Panel>
            <div className="flex flex-col gap-4 border-b border-white/[0.06] px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-[15px] font-bold text-white">
                  S
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-white">Santosa Studio</p>
                  <p className="text-[9.5px] text-white/35">crm.santosatech.id</p>
                </div>
              </div>
              <div className="sm:text-right">
                <p className="text-[9px] tracking-[0.1em] text-white/35 uppercase">{doc.kind}</p>
                <p className="text-[15px] font-semibold tracking-[-0.01em] text-white">{doc.number}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-b border-white/[0.06] px-5 py-3 sm:grid-cols-4">
              <div>
                <FieldLabel>{doc.kind === "Perjanjian" ? "Para pihak" : "Klien"}</FieldLabel>
                <p className="mt-0.5 text-[10.5px] text-white/70">Santosa ↔ {doc.client}</p>
              </div>
              <div>
                <FieldLabel>Diserahkan</FieldLabel>
                <p className="mt-0.5 text-[10.5px] text-white/70">{doc.owner}</p>
              </div>
              <div>
                <FieldLabel>Tanggal</FieldLabel>
                <p className="mt-0.5 text-[10.5px] text-white/70">{doc.createdAt}</p>
              </div>
              <div>
                <FieldLabel>Berlaku s/d</FieldLabel>
                <p className="mt-0.5 text-[10.5px] text-white/70">
                  {doc.status === "Kedaluwarsa" ? "Kedaluwarsa" : "5 Des 2026"}
                </p>
              </div>
            </div>

            <div className="space-y-4 px-5 py-4">
              {sections.map((section, index) => (
                <div key={section.heading}>
                  <h3 className="text-[12px] font-semibold text-white">
                    <span className="mr-2 font-serif text-white/50 italic">{index + 1}</span>
                    {section.heading}
                  </h3>
                  {section.body ? (
                    <p className="mt-1 text-[10.5px] leading-relaxed text-white/50">{section.body}</p>
                  ) : null}
                  {section.bullets ? (
                    <ul className={`mt-1 space-y-0.5 pl-0.5 text-[10.5px] leading-relaxed text-white/50 ${section.ordered ? "list-decimal pl-4" : "list-disc pl-4"}`}>
                      {section.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-white/[0.06] px-5 py-3">
              <div>
                <FieldLabel>Pemberi</FieldLabel>
                <p className="mt-0.5 text-[10.5px] text-white/70">Andi Rahmat · Owner</p>
                <p className="text-[9.5px] text-white/35">{doc.createdAt}</p>
              </div>
              <div>
                <FieldLabel>Penerima</FieldLabel>
                <p className="mt-0.5 text-[10.5px] text-white/70">
                  {doc.signer?.name} · {doc.signer?.role}
                </p>
                <p className={`text-[9.5px] ${doc.status === "Ditandatangani" ? "text-success-strong" : "text-warning-strong"}`}>
                  {doc.status === "Ditandatangani" ? `ditandatangani ${doc.signedAt}` : "menunggu tanda tangan"}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.06] px-5 py-2 text-[9.5px] text-white/30">
              <span>
                Halaman 1 dari {doc.pages} · {doc.version}
              </span>
              <span>100% · PDF {doc.pages * 0.8} MB</span>
            </div>
          </Panel>

          <Panel>
            <PanelHead title="Penanda tangan" hint="1 dari 2 selesai" />
            <PanelBody className="space-y-2 py-3">
              <div className="flex items-center gap-2">
                <Initials text="SW" className="size-6 rounded-full text-[9px]" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-white">Sari Wulandari</p>
                  <p className="text-[9.5px] text-white/35">Pemberi · internal</p>
                </div>
                <Pill tone="green">Ditandatangani 24 Nov</Pill>
              </div>
              <div className="flex items-center gap-2">
                <Initials text={doc.signer?.name.split(" ").map((p) => p[0]).join("").slice(0, 2) ?? "?"} className="size-6 rounded-full text-[9px]" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-white">{doc.signer?.name}</p>
                  <p className="text-[9.5px] text-white/35">Penerima · klien</p>
                </div>
                <Pill tone={doc.status === "Ditandatangani" ? "green" : doc.status === "Kedaluwarsa" ? "red" : "amber"}>
                  {doc.status === "Ditandatangani" ? "Ditandatangani" : doc.status === "Kedaluwarsa" ? "Kedaluwarsa" : "Menunggu · link s/d 5 Des"}
                </Pill>
              </div>
            </PanelBody>
          </Panel>
        </div>

        <div className="space-y-3">
          <Panel>
            <PanelHead
              title="Permintaan tanda tangan"
              action={<Pill tone={linkActive ? "green" : doc.status === "Kedaluwarsa" ? "red" : "gray"}>{linkActive ? "Link aktif" : doc.status === "Kedaluwarsa" ? "Kedaluwarsa" : "Belum ada link"}</Pill>}
            />
            <PanelBody className="space-y-2 py-3">
              <KV k="Penanda tangan" v={doc.signer?.name} />
              <KV k="Email" v={doc.signer?.email} />
              <KV k="Berlaku" v={linkActive ? "7 hari · s/d 5 Des" : doc.status === "Kedaluwarsa" ? "berakhir 21 Nov" : "—"} />
              <KV k="Dibuka" v="2 kali · terakhir 2 jam lalu" />
              <div className="flex items-center gap-1.5 rounded-md border border-white/[0.1] bg-white/[0.03] px-2 py-1.5">
                <code className="flex-1 truncate text-[10px] text-white/50">/sign/•••••••••73a</code>
                <CopyButton value={signLink} label="Salin token tanda tangan" />
              </div>
              <p className="text-[9.5px] leading-relaxed text-white/30">
                Token 256-bit disimpan sebagai hash — link aksi hanya tampil sekali saat dibuat.
              </p>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Bukti audit" hint="tidak dapat diubah" />
            <PanelBody className="py-3">
              {doc.history.map((item) => (
                <div key={`${item.at}-${item.label}`} className="flex items-start gap-2 border-t border-white/[0.05] py-2 first:border-t-0 first:pt-0">
                  <span className={`mt-1 size-1.5 shrink-0 rounded-full ${item.tone === "green" ? "bg-success" : item.tone === "blue" ? "bg-info" : item.tone === "violet" ? "bg-[#b4a7fe]" : item.tone === "red" ? "bg-destructive" : "bg-white/35"}`} />
                  <div>
                    <p className="text-[11px] text-white/75">{item.label}</p>
                    <p className="text-[9.5px] text-white/30">
                      {item.at} · {item.by}
                    </p>
                  </div>
                </div>
              ))}
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Setelah ditandatangani" />
            <PanelBody className="space-y-1.5 py-3">
              {[
                "PDF final diberi tanda tangan, nama, waktu, dan hash dokumen.",
                "Status berubah menjadi Ditandatangani; link otomatis mati.",
                "Email notifikasi ke pembuat link dan penanda tangan.",
                "PDF final dapat diunduh tim dan klien kapan saja.",
              ].map((rule) => (
                <p key={rule} className="flex items-start gap-2 text-[10px] leading-relaxed text-white/45">
                  <span className="text-success">✓</span>
                  {rule}
                </p>
              ))}
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Bagikan" hint="hanya internal" />
            <PanelBody className="space-y-2 py-3">
              <div className="flex items-center gap-2">
                <input readOnly value={signLink} className={`${fieldCls} h-7 text-[10px]`} />
                <CopyButton value={signLink} className="shrink-0" />
              </div>
              <div className="flex items-center gap-1.5 text-[9.5px] text-white/30">
                <MousePointerClick className="size-3" />
                Klien membuka tanpa akun; tindakan tercatat di bukti audit.
              </div>
            </PanelBody>
          </Panel>

          <Link
            href="/dashboard/documents"
            className="block rounded-lg border border-white/[0.07] px-3 py-2 text-center text-[10.5px] text-white/40 hover:text-white"
          >
            Kembali ke dokumen
          </Link>
        </div>
      </div>
    </div>
  );
}
