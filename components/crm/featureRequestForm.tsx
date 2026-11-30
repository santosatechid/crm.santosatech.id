"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Send } from "lucide-react";
import { toast } from "sonner";

import {
  FieldLabel,
  KV,
  PageHeader,
  Panel,
  PanelBody,
  PanelHead,
  btnGhost,
  btnPrimary,
  fieldCls,
} from "@/components/crm/primitives";
import { crmRequest } from "@/lib/crm/client";

const acceptance = [
  "Invoice draft muncul di daftar dengan tautan ke tugas asal.",
  "Status invoice mengikuti aturan pembayaran yang sudah ada.",
  "Semua perubahan tercatat di bukti audit dan dapat diekspor.",
];

/** Permintaan fitur — the single-page PRD form; send/save end in a toast. */
export function FeatureRequestForm({ customers }: { customers: { id: string; name: string }[] }) {
  const router = useRouter();
  const [criteria, setCriteria] = useState(acceptance);
  const [draft, setDraft] = useState("");
  const [clientId, setClientId] = useState(customers[0]?.id ?? "");
  const [title, setTitle] = useState("Invoice otomatis dari tugas selesai");
  const [saving, setSaving] = useState(false);

  const submit = async (status: "Draf" | "Menunggu") => {
    if (title.trim().length < 2) {
      toast.error("Judul fitur wajib diisi.");
      return;
    }
    setSaving(true);
    try {
      await crmRequest("/api/documents", "POST", {
        title,
        kind: "PRD request",
        customerId: clientId || null,
        status,
      });
      toast.success(status === "Draf" ? "Draft permintaan disimpan." : "Permintaan dikirim untuk ditandatangani.");
      router.push("/dashboard/documents");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan permintaan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Dokumen · Permintaan fitur"
        title="Permintaan fitur baru"
        description="Formulir ini menjadi dokumen PRD request yang ditandatangani klien lewat satu link."
        actions={
          <>
            <Link href="/dashboard/documents" className={btnGhost}>
              Batal
            </Link>
            <button type="button" disabled={saving} className={btnGhost} onClick={() => submit("Draf")}>
              Simpan draft
            </button>
            <button
              type="button"
              disabled={saving}
              className={btnPrimary}
              onClick={() => submit("Menunggu")}
            >
              <Send className="size-3.5" />
              Kirim untuk ditandatangani
            </button>
          </>
        }
      />

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <Panel>
            <PanelHead title="Pemohon & klien" hint="wajib" />
            <PanelBody className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <FieldLabel>Klien</FieldLabel>
                <select
                  className={fieldCls}
                  value={clientId}
                  onChange={(event) => setClientId(event.target.value)}
                >
                  {customers.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <FieldLabel>Prioritas</FieldLabel>
                <select className={fieldCls} defaultValue="Tinggi">
                  <option>Tinggi</option>
                  <option>Sedang</option>
                  <option>Rendah</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <FieldLabel>Diminta oleh</FieldLabel>
                <input className={fieldCls} defaultValue="Rina Prasetyo · klien" />
              </label>
              <label className="flex flex-col gap-1.5">
                <FieldLabel>Tanggal permintaan</FieldLabel>
                <input className={fieldCls} defaultValue="24 Nov 2026" />
              </label>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Isi permintaan" hint="3 bagian" />
            <PanelBody className="space-y-3">
              <label className="flex flex-col gap-1.5">
                <FieldLabel>Judul fitur</FieldLabel>
                <input
                  className={fieldCls}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <FieldLabel>Latar belakang</FieldLabel>
                <textarea
                  rows={3}
                  className={`${fieldCls} h-auto py-2`}
                  defaultValue="Tim finance membuat invoice termin dua secara manual setiap bulan; sering ada tagihan yang terlewat sebelum rilis 2027."
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <FieldLabel>Permintaan fitur</FieldLabel>
                <textarea
                  rows={3}
                  className={`${fieldCls} h-auto py-2`}
                  defaultValue="Invoice draft terbentuk otomatis dari tugas berstatus selesai, klien dan item terisi; satu tugas boleh menghasilkan lebih dari satu invoice."
                />
              </label>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Kriteria penerimaan" hint="target Q1 2027 · modul Invoicing" />
            <PanelBody className="space-y-2 py-3">
              <ol className="space-y-1.5">
                {criteria.map((item, index) => (
                  <li key={item} className="flex items-start gap-2 text-[11px] text-white/70">
                    <span className="flex size-4 shrink-0 items-center justify-center rounded-full border border-white/[0.12] text-[9px] text-white/40">
                      {index + 1}
                    </span>
                    {item}
                  </li>
                ))}
              </ol>
              <div className="flex items-center gap-2">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Tambah kriteria penerimaan…"
                  className={`${fieldCls} h-8`}
                />
                <button
                  type="button"
                  aria-label="Tambah kriteria"
                  onClick={() => {
                    const text = draft.trim();
                    if (!text) return;
                    setCriteria((prev) => [...prev, text]);
                    setDraft("");
                  }}
                  className={btnGhost}
                >
                  <Plus className="size-3.5" />
                </button>
              </div>
            </PanelBody>
          </Panel>
        </div>

        <div className="space-y-3">
          <Panel>
            <PanelHead title="Dokumen yang dibuat" hint="otomatis" />
            <PanelBody className="space-y-2 py-3">
              <KV k="Jenis" v="PRD request" />
              <KV k="Nomor" v="DOC-2026-0188" />
              <KV k="Versi" v="1.0 · 2 halaman" />
              <KV k="Bahasa" v="Bahasa Indonesia" />
              <KV k="Tanda tangan" v="1 penanda tangan" />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Setelah dikirim" />
            <PanelBody className="space-y-2 py-3">
              {[
                "Link tanda tangan dibuat (berlaku 7 hari, dapat dicabut).",
                "Klien membuka link tanpa akun dan memeriksa dokumen.",
                "Klien menandatangani; status berubah otomatis.",
                "PDF final + hash dokumen dikirim ke kedua pihak.",
              ].map((step, index) => (
                <p key={step} className="flex items-start gap-2 text-[10.5px] leading-relaxed text-white/45">
                  <span className="flex size-4 shrink-0 items-center justify-center rounded-full border border-white/[0.12] text-[9px] text-white/40">
                    {index + 1}
                  </span>
                  {step}
                </p>
              ))}
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Catatan internal" hint="tidak tampil ke klien" />
            <PanelBody className="space-y-2 py-3">
              <p className="text-[10.5px] leading-relaxed text-white/40">
                Dipakai tim untuk menyepakati lingkup sebelum permintaan dikirim.
              </p>
              <textarea
                rows={4}
                className={`${fieldCls} h-auto py-2`}
                defaultValue="Perkiraan effort 2 minggu, masuk sprint 13."
              />
            </PanelBody>
          </Panel>
        </div>
      </div>
    </div>
  );
}
