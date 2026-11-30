import { idr } from "@/lib/crm/data";
import { invoiceTotals } from "@/lib/crm/payments";

type InvoiceView = {
  number: string;
  status: string;
  issueDate: string;
  dueDate: string;
  client: string;
  total: number;
  paid: number;
  note?: string;
  items: { description: string; qty: number; price: number }[];
  payments?: { date: string; amount: number; method: string; note?: string }[];
};

type CustomerView = {
  industry?: string;
  address?: string;
  contacts?: { name: string; email?: string; primary?: boolean }[];
} | null;

type OfficeView = {
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  logoUrl?: string | null;
  signatureUrl?: string | null;
  signerName?: string | null;
  signerTitle?: string | null;
  bank?: string | null;
  accountNumber?: string | null;
  accountName?: string | null;
} | null;

const STATUS_DOT: Record<string, string> = {
  Draft: "#fde68a",
  Terkirim: "#93c5fd",
  Sebagian: "#fcd34d",
  "Jatuh tempo": "#fca5a5",
  Lunas: "#86efac",
  Dibatalkan: "#d6d3d1",
};

/**
 * The printable invoice sheet — shared by the workspace print route and the
 * public link the client receives by email. Layout follows the approved
 * "Tagihan" template: indigo header, detail parties, item table with the tax
 * line split out, payment box, and two signature blocks.
 */
export function InvoiceSheet({
  invoice,
  customer,
  office,
}: {
  invoice: InvoiceView;
  customer: CustomerView;
  office: OfficeView;
}) {
  const { subtotal, tax, taxLabel, total } = invoiceTotals(invoice.items);
  const remaining = Math.max(total - invoice.paid, 0);
  const contact = customer?.contacts?.find((item) => item.primary) ?? customer?.contacts?.[0];
  const hasBank = Boolean(office?.bank || office?.accountNumber || office?.accountName);
  const officeName = office?.name ?? invoice.client;
  const contactLine = [office?.email, office?.phone].filter(Boolean).join(" · ");

  return (
    <article className="mx-auto mb-8 w-full max-w-[760px] overflow-hidden rounded-[20px] bg-white text-[#1c1917] shadow-[0_1px_2px_rgba(28,25,23,0.04),0_20px_40px_-16px_rgba(28,25,23,0.12)] print:mb-0 print:max-w-none print:rounded-none print:shadow-none">
      <header className="relative overflow-hidden bg-[linear-gradient(135deg,#151f80_0%,#1d2fb8_55%,#2e44d6_100%)] px-11 pt-10 pb-8 text-white">
        <span
          aria-hidden
          className="absolute -top-[60px] -right-[60px] size-[220px] rounded-full bg-white/[0.08]"
        />
        <span
          aria-hidden
          className="absolute right-10 -bottom-[90px] size-[160px] rounded-full bg-white/[0.06]"
        />
        <div className="relative z-10 flex items-start justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="flex size-[52px] shrink-0 items-center justify-center">
              {office?.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={office.logoUrl} alt={officeName} className="size-full object-contain" />
              ) : (
                <span className="grid size-full place-items-center rounded-xl bg-white/[0.16] text-[20px] font-bold">
                  {officeName.slice(0, 1).toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <div className="text-[17px] font-bold tracking-[-0.01em]">{officeName}</div>
              <div className="mt-0.5 text-[11.5px] tracking-[0.02em] text-white/80">
                {contactLine || "Invoice resmi"}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] font-semibold tracking-[0.14em] text-white/75 uppercase">
              Invoice
            </div>
            <div className="mt-0.5 text-[26px] font-extrabold tracking-[-0.01em]">Tagihan</div>
            <div className="mt-1.5 font-mono text-[13px] tracking-[0.02em] text-white/90">
              No. {invoice.number}
            </div>
          </div>
        </div>
        <div className="relative z-10 mt-6 inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-white/[0.16] px-3.5 py-1.5 text-[12.5px] font-semibold">
          <span
            className="size-[7px] rounded-full"
            style={{ backgroundColor: STATUS_DOT[invoice.status] ?? "#d6d3d1" }}
          />
          {invoice.status}
        </div>
      </header>

      <div className="px-11 pt-9">
        <section className="grid gap-6 border-b border-dashed border-[#e7e5e4] pb-7 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-[11px] font-semibold tracking-[0.1em] text-[#78716c] uppercase">
              Ditagihkan kepada
            </p>
            <p className="mb-1 text-[15.5px] font-bold">{invoice.client}</p>
            <div className="text-[13px] leading-relaxed text-[#78716c]">
              {customer?.industry ? <p>{customer.industry}</p> : null}
              {customer?.address ? <p>{customer.address}</p> : null}
              {contact ? <p>Up. {contact.name}</p> : null}
              {contact?.email && contact.email !== "—" ? <p>{contact.email}</p> : null}
            </div>
          </div>
          <div>
            <p className="mb-2 text-[11px] font-semibold tracking-[0.1em] text-[#78716c] uppercase">
              Detail Invoice
            </p>
            <div className="flex justify-between text-[13px]">
              <span className="text-[#78716c]">Tanggal Terbit</span>
              <span className="font-semibold">{invoice.issueDate}</span>
            </div>
            <div className="mt-1 flex justify-between text-[13px]">
              <span className="text-[#78716c]">Jatuh Tempo</span>
              <span className="font-semibold">{invoice.dueDate}</span>
            </div>
          </div>
        </section>

        <section className="mt-7">
          <table className="w-full border-collapse text-[14px]">
            <thead>
              <tr>
                <th className="w-[52%] border-b-2 border-[#1c1917] pb-2.5 text-left text-[10.5px] font-semibold tracking-[0.08em] text-[#78716c] uppercase">
                  Layanan
                </th>
                <th className="border-b-2 border-[#1c1917] pb-2.5 text-right text-[10.5px] font-semibold tracking-[0.08em] text-[#78716c] uppercase">
                  Harga
                </th>
                <th className="border-b-2 border-[#1c1917] pb-2.5 text-right text-[10.5px] font-semibold tracking-[0.08em] text-[#78716c] uppercase">
                  Qty
                </th>
                <th className="border-b-2 border-[#1c1917] pb-2.5 text-right text-[10.5px] font-semibold tracking-[0.08em] text-[#78716c] uppercase">
                  Jumlah
                </th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, index) => (
                <tr key={`${item.description}-${index}`} className="border-b border-[#e7e5e4]">
                  <td className="py-4 pr-3 align-top">
                    <div className="font-semibold">{item.description}</div>
                  </td>
                  <td className="py-4 text-right align-top font-mono text-[13.5px] whitespace-nowrap">
                    {idr(item.price)}
                  </td>
                  <td className="py-4 text-right align-top font-mono text-[13.5px]">{item.qty}</td>
                  <td className="py-4 text-right align-top font-mono text-[13.5px] whitespace-nowrap">
                    {idr(item.qty * item.price)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="flex justify-end pt-1 pb-7">
          <div className="w-[280px]">
            <div className="flex justify-between py-2 text-[13.5px] text-[#44403c]">
              <span>Subtotal</span>
              <span className="font-mono">{idr(subtotal)}</span>
            </div>
            <div className="flex justify-between py-2 text-[13.5px] text-[#44403c]">
              <span>{taxLabel || "Pajak"}</span>
              <span className="font-mono">{idr(tax)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between rounded-xl border border-[#c7d2fe] bg-[#eef2ff] px-4 py-3.5">
              <span className="text-[13px] font-bold text-[#151f80]">Grand Total</span>
              <span className="text-[19px] font-extrabold tracking-[-0.01em] text-[#1d2fb8]">
                {idr(total)}
              </span>
            </div>
            {invoice.paid > 0 ? (
              <>
                <div className="mt-2.5 flex justify-between text-[12.5px] text-[#78716c]">
                  <span>Dibayar</span>
                  <span className="font-mono">{idr(invoice.paid)}</span>
                </div>
                <div className="flex justify-between text-[12.5px] font-semibold">
                  <span>Sisa tagihan</span>
                  <span className="font-mono">{idr(remaining)}</span>
                </div>
              </>
            ) : null}
          </div>
        </section>

        {hasBank ? (
          <section className="mb-8 grid gap-4 rounded-[14px] border border-[#e7e5e4] bg-[#fafaf9] px-5 py-4.5 sm:grid-cols-3">
            <div>
              <div className="mb-1.5 text-[10.5px] font-semibold tracking-[0.08em] text-[#78716c] uppercase">
                Metode Pembayaran
              </div>
              <div className="text-[13.5px] font-semibold">{office?.bank || "Transfer Bank"}</div>
            </div>
            <div>
              <div className="mb-1.5 text-[10.5px] font-semibold tracking-[0.08em] text-[#78716c] uppercase">
                No. Rekening
              </div>
              <div className="font-mono text-[13px] font-semibold">{office?.accountNumber || "—"}</div>
            </div>
            <div>
              <div className="mb-1.5 text-[10.5px] font-semibold tracking-[0.08em] text-[#78716c] uppercase">
                Atas Nama
              </div>
              <div className="text-[13.5px] font-semibold">{office?.accountName || "—"}</div>
            </div>
          </section>
        ) : null}

        <section className="grid gap-7 pb-9 sm:grid-cols-2">
          <div className="text-center">
            <div className="mb-1 text-[11px] font-semibold tracking-[0.08em] text-[#78716c] uppercase">
              Diterima Oleh
            </div>
            <div className="mb-3.5 text-[12px] text-[#78716c]">{invoice.client}</div>
            <div className="mb-3.5 flex h-[93px] items-center justify-center">
              <span className="text-[11px] tracking-[0.04em] text-[#d6d3d1]">Tanda tangan &amp; cap</span>
            </div>
            <div className="mx-5 border-t-[1.5px] border-[#1c1917] pt-2.5">
              <div className="text-[14.5px] font-bold">{contact?.name ?? invoice.client}</div>
              <div className="mt-0.5 text-[11.5px] text-[#78716c]">
                {customer?.industry || "Perwakilan klien"}
              </div>
            </div>
          </div>
          <div className="text-center">
            <div className="mb-1 text-[11px] font-semibold tracking-[0.08em] text-[#78716c] uppercase">
              Dibuat Oleh
            </div>
            <div className="mb-3.5 text-[12px] text-[#78716c]">{officeName}</div>
            <div className="mb-3.5 flex h-[93px] items-center justify-center">
              {office?.signatureUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={office.signatureUrl}
                  alt="Tanda tangan"
                  className="max-h-[93px] max-w-[160px] object-contain"
                />
              ) : (
                <span className="text-[11px] tracking-[0.04em] text-[#d6d3d1]">
                  Tanda tangan &amp; cap
                </span>
              )}
            </div>
            <div className="mx-5 border-t-[1.5px] border-[#1c1917] pt-2.5">
              <div className="text-[14.5px] font-bold">{office?.signerName || officeName}</div>
              {office?.signerTitle ? (
                <div className="mt-0.5 text-[11.5px] text-[#78716c]">{office.signerTitle}</div>
              ) : null}
            </div>
          </div>
        </section>

        {invoice.note ? (
          <p className="mb-8 border-t border-[#e7e5e4] pt-4 text-[11px] leading-relaxed text-[#78716c]">
            {invoice.note}
          </p>
        ) : null}
      </div>

      <div className="relative h-[26px] bg-[#f5f5f4]">
        <span
          aria-hidden
          className="absolute inset-x-0 -top-[13px] h-[26px] bg-[radial-gradient(circle,#f5f5f4_10px,transparent_11px)] bg-[length:26px_26px] bg-[position:13px_center] bg-repeat-x"
        />
      </div>
      <div className="bg-[#f5f5f4] px-11 pt-5 pb-7 text-center">
        <p className="mb-1 text-[13px] font-bold text-[#1d2fb8]">Terima kasih atas kepercayaan Anda</p>
        <p className="text-[11.5px] leading-relaxed text-[#78716c]">
          Invoice ini sah tanpa cap basah. Untuk pertanyaan mengenai tagihan, hubungi tim kami.
          <br />
          {officeName}
          {office?.email ? ` · ${office.email}` : ""}
        </p>
      </div>
    </article>
  );
}
