import { idr } from "@/lib/crm/data";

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
  address?: string;
  contacts?: { name: string; email?: string; primary?: boolean }[];
} | null;

type OfficeView = {
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
} | null;

/**
 * The printable invoice sheet, shared by the workspace print page and the
 * public link the client receives by email.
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
  const remaining = Math.max(invoice.total - invoice.paid, 0);
  const subtotal = invoice.items.reduce((sum, item) => sum + item.qty * item.price, 0);
  const contact = customer?.contacts?.find((item) => item.primary) ?? customer?.contacts?.[0];

  return (
    <article className="mx-auto mb-8 max-w-[820px] bg-white px-10 py-9 text-neutral-900 shadow-sm print:mb-0 print:max-w-none print:px-0 print:py-0 print:shadow-none">
      <header className="flex items-start justify-between border-b border-neutral-200 pb-5">
        <div>
          <p className="text-[15px] font-semibold">{office?.name ?? invoice.client}</p>
          <div className="mt-1 space-y-0.5 text-[11px] leading-relaxed text-neutral-500">
            {office?.address ? <p>{office.address}</p> : null}
            {office?.phone ? <p>{office.phone}</p> : null}
            {office?.email ? <p>{office.email}</p> : null}
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] tracking-[0.18em] text-neutral-400 uppercase">Invoice</p>
          <p className="text-[20px] font-semibold tracking-tight">{invoice.number}</p>
          <p className="mt-1 text-[11px] text-neutral-500">Status: {invoice.status}</p>
        </div>
      </header>

      <section className="grid gap-6 py-5 sm:grid-cols-2">
        <div>
          <p className="text-[10px] tracking-[0.12em] text-neutral-400 uppercase">Ditagihkan kepada</p>
          <p className="mt-1 text-[13px] font-semibold">{invoice.client}</p>
          <div className="mt-0.5 space-y-0.5 text-[11px] text-neutral-500">
            {customer?.address ? <p>{customer.address}</p> : null}
            {contact ? <p>Up. {contact.name}</p> : null}
            {contact?.email && contact.email !== "—" ? <p>{contact.email}</p> : null}
          </div>
        </div>
        <div className="sm:text-right">
          <p className="text-[10px] tracking-[0.12em] text-neutral-400 uppercase">Rincian</p>
          <dl className="mt-1 space-y-1 text-[11px]">
            <div className="flex justify-between gap-6 sm:justify-end sm:gap-3">
              <dt className="text-neutral-500">Tanggal terbit</dt>
              <dd className="font-medium">{invoice.issueDate}</dd>
            </div>
            <div className="flex justify-between gap-6 sm:justify-end sm:gap-3">
              <dt className="text-neutral-500">Jatuh tempo</dt>
              <dd className="font-medium">{invoice.dueDate}</dd>
            </div>
          </dl>
        </div>
      </section>

      <table className="w-full border-collapse text-[11px]">
        <thead>
          <tr className="border-y border-neutral-200 bg-neutral-50 text-left">
            <th className="py-2 pl-3 font-medium text-neutral-500">Deskripsi</th>
            <th className="py-2 text-center font-medium text-neutral-500">Qty</th>
            <th className="py-2 text-right font-medium text-neutral-500">Harga</th>
            <th className="py-2 pr-3 text-right font-medium text-neutral-500">Jumlah</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, index) => (
            <tr key={`${item.description}-${index}`} className="border-b border-neutral-100">
              <td className="py-2.5 pl-3">{item.description}</td>
              <td className="py-2.5 text-center text-neutral-500">{item.qty}</td>
              <td className="py-2.5 text-right text-neutral-500">{idr(item.price)}</td>
              <td className="py-2.5 pr-3 text-right font-medium">{idr(item.qty * item.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 ml-auto w-full max-w-[280px] space-y-1.5 text-[11px]">
        <div className="flex justify-between">
          <span className="text-neutral-500">Subtotal</span>
          <span>{idr(subtotal)}</span>
        </div>
        <div className="flex justify-between border-t border-neutral-200 pt-1.5 font-semibold">
          <span>Total</span>
          <span>{idr(invoice.total)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-neutral-500">Dibayar</span>
          <span>{idr(invoice.paid)}</span>
        </div>
        <div className="flex justify-between border-t border-neutral-200 pt-1.5 font-semibold">
          <span>Sisa tagihan</span>
          <span>{idr(remaining)}</span>
        </div>
      </div>

      {invoice.payments?.length ? (
        <section className="mt-6 border-t border-neutral-200 pt-4">
          <p className="text-[10px] tracking-[0.12em] text-neutral-400 uppercase">Pembayaran</p>
          <ul className="mt-2 space-y-1 text-[11px]">
            {invoice.payments.map((payment, index) => (
              <li key={`${payment.date}-${index}`} className="flex justify-between gap-4">
                <span className="text-neutral-500">
                  {payment.date} · {payment.method}
                  {payment.note ? ` · ${payment.note}` : ""}
                </span>
                <span className="font-medium">{idr(payment.amount)}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {invoice.note ? (
        <p className="mt-6 border-t border-neutral-200 pt-4 text-[11px] leading-relaxed text-neutral-500">
          {invoice.note}
        </p>
      ) : null}

      <footer className="mt-8 text-[10px] text-neutral-400">
        Dokumen dibuat dari {office?.name ?? invoice.client} · {invoice.number}
      </footer>
    </article>
  );
}
