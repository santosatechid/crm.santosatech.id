/** Static sample data for the product previews on the landing page. */

export type Kpi = { label: string; value: string; note: string };

export type InvoiceRow = {
  client: string;
  number: string;
  amount: string;
  status: string;
  dot: string;
};

export type TaskRow = {
  title: string;
  client: string;
  done: boolean;
  priority: string;
};

export const KPIS: Kpi[] = [
  { label: "Klien aktif", value: "128", note: "+6 bulan ini" },
  { label: "Belum dibayar", value: "Rp 84,5 jt", note: "7 invoice" },
  { label: "Jatuh tempo", value: "3 invoice", note: "Rp 12,4 jt" },
  { label: "Diterima bulan ini", value: "Rp 52,1 jt", note: "+18,2%" },
];

export const INVOICES: InvoiceRow[] = [
  { client: "Nusantara Studio", number: "INV-2026-0148", amount: "Rp 24.500.000", status: "Lunas", dot: "bg-[#30D158]" },
  { client: "Karya Arsitek", number: "INV-2026-0147", amount: "Rp 12.400.000", status: "Jatuh tempo", dot: "bg-[#FF9F0A]" },
  { client: "Pasar Digital", number: "INV-2026-0146", amount: "Rp 8.750.000", status: "Sebagian", dot: "bg-[#0A84FF]" },
  { client: "Rumah Kopi", number: "INV-2026-0145", amount: "Rp 5.200.000", status: "Terkirim", dot: "bg-[#EBEBF5]/65" },
  { client: "Studio Cahaya", number: "INV-2026-0144", amount: "Rp 31.000.000", status: "Lunas", dot: "bg-[#30D158]" },
];

export const TASKS: TaskRow[] = [
  { title: "Kirim invoice termin 2", client: "Nusantara Studio", done: false, priority: "bg-[#FF453A]" },
  { title: "Review desain kemasan", client: "Pasar Digital", done: true, priority: "bg-[#FF9F0A]" },
  { title: "Rapat kickoff proyek", client: "Karya Arsitek", done: false, priority: "bg-[#40C8E0]" },
  { title: "BAST & tanda tangan", client: "Rumah Kopi", done: false, priority: "bg-[#FF453A]" },
  { title: "Update harga katalog", client: "Internal", done: true, priority: "bg-[#40C8E0]" },
];

export const BOARDS = [
  { label: "To Do", dot: "bg-[#EBEBF5]/35", cards: ["Brief kemasan", "Riset kompetitor"] },
  { label: "Progress", dot: "bg-[#FF9F0A]", cards: ["Desain layout"] },
  { label: "Selesai", dot: "bg-[#30D158]", cards: ["Moodboard", "Foto produk"] },
];

export const INVOICE_PREVIEW_LINES = [
  { label: "Desain identitas", amount: "Rp 18.000.000" },
  { label: "Revisi & finalisasi", amount: "Rp 6.500.000" },
];
