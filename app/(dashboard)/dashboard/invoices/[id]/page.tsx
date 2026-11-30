import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Download, ExternalLink, RotateCcw } from "lucide-react";

import { PaymentDialog } from "@/components/crm/paymentDialog";
import {
  Dot,
  FieldLabel,
  KV,
  PageHeader,
  Panel,
  PanelBody,
  PanelHead,
  Pill,
  Row,
  Td,
  Th,
  btnGhost,
} from "@/components/crm/primitives";
import { idr, invoiceTone } from "@/lib/crm/data";
import { getCustomerDetail, getInvoiceDetail } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");

  const { id } = await params;
  const invoice = await getInvoiceDetail(workspace.clientId, id);
  if (!invoice) notFound();
  const customer = await getCustomerDetail(workspace.clientId, invoice.clientId);

  const remaining = Math.max(invoice.total - invoice.paid, 0);
  const subtotal = invoice.items.reduce((sum, item) => sum + item.qty * item.price, 0);
  const signed = invoice.status === "Lunas";

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Invoice"
        title={invoice.number}
        badges={<Pill tone={invoiceTone(invoice.status)}>{invoice.status}</Pill>}
        description={`${invoice.client} · terbit ${invoice.issueDate} · jatuh tempo ${invoice.dueDate}`}
        actions={
          <>
            <Link
              href={`/print/invoices/${invoice.id}`}
              target="_blank"
              className={btnGhost}
            >
              <Download className="size-3.5" />
              Unduh PDF
            </Link>
            <button type="button" className={btnGhost}>
              <RotateCcw className="size-3.5" />
              Kirim ulang
            </button>
            <PaymentDialog
              invoiceId={invoice.id}
              invoiceNumber={invoice.number}
              client={invoice.client}
              total={invoice.total}
              paid={invoice.paid}
            />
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
                  <p className="text-[9.5px] text-white/35">
                    NPWP 09.876.543.2-101.000 · Jakarta
                  </p>
                </div>
              </div>
              <div className="sm:text-right">
                <p className="text-[9.5px] tracking-[0.1em] text-white/35 uppercase">Invoice</p>
                <p className="text-[20px] font-semibold tracking-[-0.02em] text-white">
                  {invoice.number}
                </p>
                <p className="text-[10px] text-white/35">Termin 2 dari 2 · 14 hari</p>
              </div>
            </div>

            <div className="grid gap-4 px-5 py-4 sm:grid-cols-2">
              <div>
                <FieldLabel>Ditagihkan kepada</FieldLabel>
                <p className="mt-1 text-[12px] font-semibold text-white">{invoice.client}</p>
                <p className="text-[10.5px] text-white/40">{customer?.address ?? "—"}</p>
                <p className="text-[10.5px] text-white/40">Up. {customer?.contacts[0]?.name ?? "—"}</p>
              </div>
              <div className="sm:text-right">
                <FieldLabel>Rincian</FieldLabel>
                <div className="mt-1 space-y-0.5 text-[10.5px] text-white/40">
                  <p>Nomor PO: NS/PO/2026-041</p>
                  <p>Proyek: Identitas merek 2026</p>
                  <p>Metode: Transfer bank</p>
                </div>
              </div>
            </div>

            <table className="w-full border-collapse">
              <thead>
                <tr className="border-y border-white/[0.06]">
                  <Th className="pl-5">Deskripsi</Th>
                  <Th className="text-center">Qty</Th>
                  <Th className="text-right">Harga</Th>
                  <Th className="pr-5 text-right">Jumlah</Th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item) => (
                  <tr key={item.description} className="border-b border-white/[0.04]">
                    <Td className="pl-5">
                      <span className="block font-medium text-white/85">{item.description}</span>
                      <span className="block text-[10px] text-white/35">
                        Pengerjaan sesuai lingkup yang disepakati
                      </span>
                    </Td>
                    <Td className="text-center text-white/55">{item.qty}</Td>
                    <Td className="text-right text-white/55">{idr(item.price)}</Td>
                    <Td className="pr-5 text-right font-medium text-white">
                      {idr(item.qty * item.price)}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="ml-auto w-full max-w-xs space-y-1.5 px-5 py-4 text-[10.5px]">
              <Row className="border-t-0 py-0">
                <span className="text-white/40">Subtotal</span>
                <span className="text-white/80">{idr(subtotal)}</span>
              </Row>
              <Row className="border-t-0 py-0">
                <span className="text-white/40">Termasuk PPN 11%</span>
                <span className="text-white/45">—</span>
              </Row>
              <div className="flex items-center justify-between border-t border-white/[0.07] pt-1.5">
                <span className="font-medium text-white">Total</span>
                <span className="font-semibold text-white">{idr(invoice.total)}</span>
              </div>
              <Row className="border-t-0 py-0">
                <span className="text-white/40">Dibayar</span>
                <span className="text-white/45">– {idr(invoice.paid)}</span>
              </Row>
              <div className="flex items-center justify-between border-t border-white/[0.07] pt-1.5">
                <span className="font-medium text-white">Sisa tagihan</span>
                <span className="font-semibold text-white">{idr(remaining)}</span>
              </div>
            </div>

            <div className="flex flex-col gap-1 border-t border-white/[0.06] px-5 py-3 text-[9.5px] text-white/30 sm:flex-row sm:justify-between">
              <p>Pembayaran ke BCA 1234567890 a.n. Santosa Studio.</p>
              <p>Terima kasih atas kepercayaan Anda.</p>
            </div>
          </Panel>

          <Panel>
            <PanelHead
              title="Pembayaran"
              hint={
                invoice.payments?.length
                  ? `${invoice.payments.length} pembayaran · lunas ${invoice.dueDate}`
                  : "belum ada pembayaran"
              }
            />
            <PanelBody className="py-2">
              {invoice.payments?.length ? (
                invoice.payments.map((payment) => (
                  <div
                    key={payment.date}
                    className="flex items-center gap-2.5 border-t border-white/[0.05] py-2 first:border-t-0"
                  >
                    <span className="flex size-6 items-center justify-center rounded-full border border-success-border bg-success-surface text-[9px] text-success">
                      ✓
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11.5px] font-medium text-white">
                        {payment.method} · {payment.date}
                      </p>
                      <p className="text-[10px] text-white/35">{payment.note}</p>
                    </div>
                    <span className="text-[11.5px] font-medium text-white">{idr(payment.amount)}</span>
                    <span className="text-white/20">···</span>
                  </div>
                ))
              ) : (
                <p className="py-4 text-center text-[11px] text-white/30">
                  Pembayaran belum dicatat. Gunakan “Catat pembayaran” di kanan atas.
                </p>
              )}
            </PanelBody>
          </Panel>
        </div>

        <div className="space-y-3">
          <Panel>
            <PanelHead
              title="Tanda tangan"
              action={
                <Pill tone={signed ? "green" : "amber"}>
                  {signed ? "Ditandatangani" : "Belum ditandatangani"}
                </Pill>
              }
            />
            <PanelBody className="space-y-3 py-3">
              <div className="flex h-20 items-center justify-center rounded-md border border-white/[0.1] bg-white/[0.02]">
                {signed ? (
                  <span className="text-[22px] text-white/80 italic">Rina Prasetyo</span>
                ) : (
                  <span className="text-[10.5px] text-white/30">Menunggu tanda tangan klien</span>
                )}
              </div>
              <div className="space-y-1.5">
                <KV k="Nama" v="Rina Prasetyo · Direktur" />
                <KV k="Waktu" v={signed ? "24 Nov 2026, 14.32 WIB" : "—"} />
                <KV k="IP" v="103.28.14.7" />
                <KV k="Hash" v="a91d4f…8f3c2b" />
              </div>
              <div className="rounded-md border border-white/[0.08] px-2.5 py-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-white/40">Link publik</span>
                  <span className="text-[9.5px] text-white/30">Aktif s/d 5 Des</span>
                </div>
                <button
                  type="button"
                  className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded border border-white/[0.1] py-1.5 text-[10.5px] text-white/55 hover:text-white"
                >
                  <ExternalLink className="size-3" />
                  Lihat halaman tanda tangan
                </button>
              </div>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Pengiriman" />
            <PanelBody className="space-y-1.5 py-3">
              <KV k="Email" v={customer?.email ?? "—"} />
              <KV k="Dikirim" v={`${invoice.issueDate}, 09.12`} />
              <KV k="Dibuka" v="3 kali · terakhir 24 Nov" />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHead title="Riwayat" />
            <PanelBody className="py-3">
              {[
                { label: "Invoice dibuat", meta: `${invoice.issueDate} · oleh Sari`, tone: "gray" as const },
                { label: "Dikirim ke klien", meta: `${invoice.issueDate} · email`, tone: "blue" as const },
                { label: "Klien membuka link", meta: `${invoice.issueDate} · IP 103.28.14.7`, tone: "violet" as const },
                ...(signed
                  ? [
                      { label: "Ditandatangani klien", meta: `${invoice.dueDate} · 14.32 WIB`, tone: "green" as const },
                      { label: "Pembayaran lunas", meta: invoice.dueDate, tone: "green" as const },
                    ]
                  : []),
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-start gap-2 border-t border-white/[0.05] py-2 first:border-t-0 first:pt-0"
                >
                  <Dot tone={item.tone} className="mt-1.5" />
                  <div>
                    <p className="text-[11px] text-white/80">{item.label}</p>
                    <p className="text-[9.5px] text-white/35">{item.meta}</p>
                  </div>
                </div>
              ))}
            </PanelBody>
          </Panel>

          <Link
            href="/dashboard/invoices"
            className="block rounded-lg border border-white/[0.07] px-3 py-2 text-center text-[10.5px] text-white/40 hover:text-white"
          >
            Kembali ke daftar invoice
          </Link>
        </div>
      </div>
    </div>
  );
}
