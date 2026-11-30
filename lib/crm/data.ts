/**
 * Sample workspace data for the CRM screens, kept as the seeding source for a
 * new workspace and as the shape reference for the server mappers.
 */

export type Tone = "blue" | "green" | "amber" | "red" | "gray" | "violet";

export type ClientStatus = "Aktif" | "Prospek" | "Tidak aktif";
export type InvoiceStatus =
  | "Draft"
  | "Terkirim"
  | "Sebagian"
  | "Lunas"
  | "Jatuh tempo"
  | "Dibatalkan";
export type TaskStatus = "todo" | "progress" | "done";
export type Priority = "Rendah" | "Sedang" | "Tinggi";
export type DocKind = "Perjanjian" | "PRD request" | "Berita acara" | "Proposal";
export type DocStatus = "Draf" | "Menunggu" | "Ditandatangani" | "Kedaluwarsa";

export type Client = {
  id: string;
  name: string;
  initials: string;
  industry: string;
  email: string;
  phone: string;
  address: string;
  status: ClientStatus;
  since: string;
  outstanding: number;
  paid: number;
  openInvoices: number;
  openTasks: number;
  lastActivity: string;
  tags: string[];
  contacts: { name: string; role: string; email: string; phone: string; primary?: boolean }[];
  notes: { at: string; by: string; text: string }[];
};

export type Invoice = {
  id: string;
  number: string;
  clientId: string;
  client: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  total: number;
  paid: number;
  items: { description: string; qty: number; price: number }[];
  payments?: { date: string; amount: number; method: string; note?: string }[];
  note?: string;
};

export type Task = {
  id: string;
  title: string;
  client: string;
  clientId?: string;
  assignee: string;
  assigneeInitials: string;
  due: string;
  priority: Priority;
  status: TaskStatus;
  tags: string[];
  description: string;
  comments: { by: string; initials: string; at: string; text: string }[];
  checklist?: { text: string; done: boolean }[];
};

export type Doc = {
  id: string;
  number: string;
  title: string;
  kind: DocKind;
  client: string;
  status: DocStatus;
  updated: string;
  version: string;
  pages: number;
  owner: string;
  createdAt: string;
  signedAt?: string;
  signer?: { name: string; role: string; email: string };
  history: { at: string; label: string; by: string; tone: Tone }[];
};

export type Member = {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: "Owner" | "Admin" | "Member";
  status: "Aktif" | "Menunggu" | "Nonaktif";
  lastActive: string;
  tasksDone: number;
  invoices: number;
  collected: number;
};

export const workspace = {
  name: "Santosa Studio",
  plan: "Paket Tim",
  planUsage: 8,
  planLimit: 20,
  id: "ws_santosa_0412",
  domain: "crm.santosatech.id",
  timezone: "Asia/Jakarta (WIB)",
  locale: "Bahasa Indonesia",
  currency: "IDR · Rupiah",
  invoicePrefix: "INV-{tahun}-{urut}",
  taxDefault: "11%",
  paymentTerm: "14 hari",
  storage: "2,4 / 10 GB",
};

export const members: Member[] = [
  { id: "member-Andi Rahmat", name: "Andi Rahmat", initials: "AR", email: "andi@santosa.id", role: "Owner", status: "Aktif", lastActive: "Sekarang", tasksDone: 38, invoices: 12, collected: 148_200_000 },
  { id: "member-Sari Wulandari", name: "Sari Wulandari", initials: "SW", email: "sari@santosa.id", role: "Admin", status: "Aktif", lastActive: "5 menit lalu", tasksDone: 52, invoices: 31, collected: 96_400_000 },
  { id: "member-Bagas Saputra", name: "Bagas Saputra", initials: "BS", email: "bagas@santosa.id", role: "Member", status: "Aktif", lastActive: "2 jam lalu", tasksDone: 41, invoices: 13, collected: 51_800_000 },
  { id: "member-Dewi Lestari", name: "Dewi Lestari", initials: "DL", email: "dewi@santosa.id", role: "Member", status: "Aktif", lastActive: "Kemarin", tasksDone: 27, invoices: 8, collected: 32_600_000 },
  { id: "member-Yoga Pratama", name: "Yoga Pratama", initials: "YP", email: "yoga@santosa.id", role: "Member", status: "Menunggu", lastActive: "Undangan 3 hari lalu", tasksDone: 0, invoices: 0, collected: 0 },
  { id: "member-Rizky Aditya", name: "Rizky Aditya", initials: "RA", email: "rizky@santosa.id", role: "Member", status: "Nonaktif", lastActive: "2 minggu lalu", tasksDone: 19, invoices: 0, collected: 0 },
];

export const clients: Client[] = [
  {
    id: "nusantara-studio",
    name: "Nusantara Studio",
    initials: "NS",
    industry: "Agensi",
    email: "halo@nusantarastudio.id",
    phone: "+62 21 5566 1122",
    address: "Jl. Senopati 41, Jakarta Selatan 12190",
    status: "Aktif",
    since: "Mar 2024",
    outstanding: 24_500_000,
    paid: 148_200_000,
    openInvoices: 1,
    openTasks: 4,
    lastActivity: "2 jam lalu",
    tags: ["Retainer", "Prioritas"],
    contacts: [
      { name: "Rina Prasetyo", role: "Marketing Director", email: "rina@nusantarastudio.id", phone: "+62 811 1222 333", primary: true },
      { name: "Tegar Nugroho", role: "Finance", email: "tegar@nusantarastudio.id", phone: "+62 811 4444 555" },
    ],
    notes: [
      { at: "Hari ini · 09.12", by: "Andi", text: "Telepon kickoff proyek 2027 — minta proposal revisi anggaran." },
      { at: "Kemarin · 16.40", by: "Sari", text: "Invoice termin 2 sudah dikirim. Menunggu konfirmasi finance." },
      { at: "24 Nov · 11.05", by: "Bagas", text: "Moodboard disetujui. Lanjut ke desain final." },
    ],
  },
  {
    id: "karya-arsitek",
    name: "Karya Arsitek",
    initials: "KA",
    industry: "Arsitektur",
    email: "studio@karyaarsitek.id",
    phone: "+62 21 7788 9900",
    address: "Jl. Kemang Raya 12, Jakarta Selatan",
    status: "Aktif",
    since: "Jan 2025",
    outstanding: 12_400_000,
    paid: 87_000_000,
    openInvoices: 1,
    openTasks: 3,
    lastActivity: "5 jam lalu",
    tags: ["Proyek"],
    contacts: [
      { name: "Dimas Prakoso", role: "Principal", email: "dimas@karyaarsitek.id", phone: "+62 812 3456 789", primary: true },
    ],
    notes: [
      { at: "Hari ini · 07.45", by: "Sari", text: "Jatuh tempo invoice termin 3 minggu ini." },
    ],
  },
  {
    id: "pasar-digital",
    name: "Pasar Digital",
    initials: "PD",
    industry: "E-commerce",
    email: "halo@pasardigital.id",
    phone: "+62 21 3344 5566",
    address: "Jl. Sudirman 88, Jakarta Pusat",
    status: "Aktif",
    since: "Jun 2025",
    outstanding: 8_750_000,
    paid: 64_300_000,
    openInvoices: 1,
    openTasks: 2,
    lastActivity: "Kemarin",
    tags: ["Retainer"],
    contacts: [
      { name: "Laras Ayu", role: "Head of Growth", email: "laras@pasardigital.id", phone: "+62 811 7654 321", primary: true },
    ],
    notes: [{ at: "Kemarin · 14.20", by: "Dewi", text: "Review desain kemasan — dua opsi disetujui." }],
  },
  {
    id: "rumah-kopi",
    name: "Rumah Kopi",
    initials: "RK",
    industry: "F&B",
    email: "halo@rumahkopi.id",
    phone: "+62 22 1122 3344",
    address: "Jl. Braga 21, Bandung",
    status: "Aktif",
    since: "Sep 2025",
    outstanding: 5_200_000,
    paid: 32_600_000,
    openInvoices: 1,
    openTasks: 1,
    lastActivity: "2 hari lalu",
    tags: ["Branding"],
    contacts: [
      { name: "Bima Santika", role: "Founder", email: "bima@rumahkopi.id", phone: "+62 813 2233 4455", primary: true },
    ],
    notes: [{ at: "2 hari lalu · 10.00", by: "Bagas", text: "BAST menunggu tanda tangan pemilik." }],
  },
  {
    id: "studio-cahaya",
    name: "Studio Cahaya",
    initials: "SC",
    industry: "Fotografi",
    email: "halo@studiocahaya.id",
    phone: "+62 21 9988 7766",
    address: "Jl. Bumi Serpong Damai, Tangerang",
    status: "Prospek",
    since: "Nov 2025",
    outstanding: 0,
    paid: 31_000_000,
    openInvoices: 0,
    openTasks: 1,
    lastActivity: "3 hari lalu",
    tags: ["Prospek"],
    contacts: [
      { name: "Nadia Pramesti", role: "Owner", email: "nadia@studiocahaya.id", phone: "+62 812 9988 776", primary: true },
    ],
    notes: [{ at: "3 hari lalu · 13.30", by: "Andi", text: "Diskusi paket identitas visual tahun depan." }],
  },
];

export const invoices: Invoice[] = [
  {
    id: "inv-0149",
    number: "INV-2026-0149",
    clientId: "nusantara-studio",
    client: "Nusantara Studio",
    issueDate: "20 Nov 2026",
    dueDate: "4 Des 2026",
    status: "Terkirim",
    total: 24_500_000,
    paid: 0,
    items: [
      { description: "Retainer kampanye akhir tahun — termin 2", qty: 1, price: 18_000_000 },
      { description: "Produksi aset sosial (12 aset)", qty: 12, price: 500_000 },
      { description: "Biaya rapat & transport", qty: 1, price: 500_000 },
    ],
    note: "Pembayaran ke BCA 1234567890 a.n. Santosa Studio.",
  },
  {
    id: "inv-0148",
    number: "INV-2026-0148",
    clientId: "nusantara-studio",
    client: "Nusantara Studio",
    issueDate: "1 Nov 2026",
    dueDate: "28 Nov 2026",
    status: "Lunas",
    total: 31_500_000,
    paid: 31_500_000,
    items: [{ description: "Retainer kampanye akhir tahun — termin 1", qty: 1, price: 31_500_000 }],
    payments: [{ date: "26 Nov 2026", amount: 31_500_000, method: "Transfer BCA" }],
  },
  {
    id: "inv-0147",
    number: "INV-2026-0147",
    clientId: "karya-arsitek",
    client: "Karya Arsitek",
    issueDate: "18 Nov 2026",
    dueDate: "28 Nov 2026",
    status: "Jatuh tempo",
    total: 12_400_000,
    paid: 0,
    items: [{ description: "Desain interior kantor — termin 3", qty: 1, price: 12_400_000 }],
  },
  {
    id: "inv-0146",
    number: "INV-2026-0146",
    clientId: "pasar-digital",
    client: "Pasar Digital",
    issueDate: "12 Nov 2026",
    dueDate: "28 Nov 2026",
    status: "Sebagian",
    total: 8_750_000,
    paid: 4_000_000,
    items: [{ description: "Review desain kemasan dan produksi", qty: 1, price: 8_750_000 }],
    payments: [{ date: "22 Nov 2026", amount: 4_000_000, method: "Transfer BCA" }],
  },
  {
    id: "inv-0145",
    number: "INV-2026-0145",
    clientId: "rumah-kopi",
    client: "Rumah Kopi",
    issueDate: "8 Nov 2026",
    dueDate: "28 Nov 2026",
    status: "Terkirim",
    total: 5_200_000,
    paid: 0,
    items: [{ description: "Fotografi produk — 20 foto", qty: 1, price: 5_200_000 }],
  },
  {
    id: "inv-0144",
    number: "INV-2026-0144",
    clientId: "studio-cahaya",
    client: "Studio Cahaya",
    issueDate: "1 Okt 2026",
    dueDate: "15 Okt 2026",
    status: "Lunas",
    total: 31_000_000,
    paid: 31_000_000,
    items: [{ description: "Paket retainer Q4", qty: 1, price: 31_000_000 }],
    payments: [{ date: "12 Okt 2026", amount: 31_000_000, method: "Transfer BCA" }],
  },
];

export const tasks: Task[] = [
  {
    id: "t-1",
    title: "Kirim invoice termin 2",
    client: "Nusantara Studio",
    clientId: "nusantara-studio",
    assignee: "Sari Wulandari",
    assigneeInitials: "SW",
    due: "Hari ini · 12.00",
    priority: "Tinggi",
    status: "todo",
    tags: ["Invoice"],
    description: "Kirim invoice termin 2 setelah kickoff dan lampirkan BAST digital.",
    comments: [],
  },
  {
    id: "t-2",
    title: "Review desain kemasan",
    client: "Pasar Digital",
    clientId: "pasar-digital",
    assignee: "Dewi Lestari",
    assigneeInitials: "DL",
    due: "Hari ini · 14.00",
    priority: "Sedang",
    status: "progress",
    tags: ["Desain"],
    description: "Review dua opsi kemasan bersama tim konten.",
    comments: [],
  },
  {
    id: "t-3",
    title: "Rapat kickoff proyek",
    client: "Karya Arsitek",
    clientId: "karya-arsitek",
    assignee: "Andi Rahmat",
    assigneeInitials: "AR",
    due: "Hari ini · 15.30",
    priority: "Sedang",
    status: "progress",
    tags: ["Rapat"],
    description: "Kickoff proyek interior kantor, bawa timeline dan volume pekerjaan.",
    comments: [],
  },
  {
    id: "t-4",
    title: "BAST & tanda tangan",
    client: "Rumah Kopi",
    clientId: "rumah-kopi",
    assignee: "Bagas Saputra",
    assigneeInitials: "BS",
    due: "Besok · 10.00",
    priority: "Tinggi",
    status: "todo",
    tags: ["Dokumen"],
    description: "BAST proyek branding menunggu tanda tangan pemilik.",
    comments: [],
  },
  {
    id: "t-5",
    title: "Update harga katalog",
    client: "Internal",
    assignee: "Andi Rahmat",
    assigneeInitials: "AR",
    due: "Besok",
    priority: "Rendah",
    status: "done",
    tags: ["Internal"],
    description: "Naikkan harga katalog untuk paket retainer tahun depan.",
    comments: [],
  },
  {
    id: "t-6",
    title: "Moodboard kemasan",
    client: "Pasar Digital",
    clientId: "pasar-digital",
    assignee: "Dewi Lestari",
    assigneeInitials: "DL",
    due: "Selesai · 27 Nov",
    priority: "Sedang",
    status: "done",
    tags: ["Desain"],
    description: "Moodboard disetujui; lanjut ke desain final.",
    comments: [],
  },
  {
    id: "t-7",
    title: "Foto produk sesi 2",
    client: "Rumah Kopi",
    clientId: "rumah-kopi",
    assignee: "Bagas Saputra",
    assigneeInitials: "BS",
    due: "1 Des · 09.00",
    priority: "Sedang",
    status: "todo",
    tags: ["Produksi"],
    description: "Sesi foto produk kedua di studio Bandung.",
    comments: [],
  },
  {
    id: "t-8",
    title: "Proposal identitas visual",
    client: "Studio Cahaya",
    clientId: "studio-cahaya",
    assignee: "Andi Rahmat",
    assigneeInitials: "AR",
    due: "2 Des",
    priority: "Rendah",
    status: "todo",
    tags: ["Proposal"],
    description: "Susun proposal identitas visual untuk tindak lanjut prospek.",
    comments: [],
  },
  {
    id: "t-9",
    title: "Rekonsiliasi pembayaran Q4",
    client: "Internal",
    assignee: "Sari Wulandari",
    assigneeInitials: "SW",
    due: "3 Des",
    priority: "Tinggi",
    status: "progress",
    tags: ["Keuangan"],
    description: "Cocokkan pembayaran masuk dengan invoice terkirim.",
    comments: [],
  },
  {
    id: "t-10",
    title: "Update portofolio 2026",
    client: "Internal",
    assignee: "Rizky Aditya",
    assigneeInitials: "RA",
    due: "Selesai · 20 Nov",
    priority: "Rendah",
    status: "done",
    tags: ["Marketing"],
    description: "Tambahkan tiga proyek terbaru ke portofolio.",
    comments: [],
  },
];

export const docs: Doc[] = [
  {
    id: "doc-0183",
    number: "DOC-2026-0183",
    title: "Perjanjian Kerja Sama 2027",
    kind: "Perjanjian",
    client: "Arsitama Group",
    status: "Menunggu",
    updated: "26 Nov 2026",
    version: "versi 1.2",
    pages: 4,
    owner: "Andi",
    createdAt: "22 Nov 2026",
    history: [{ at: "26 Nov · 10.12", label: "Dikirim ke klien", by: "Andi", tone: "blue" }],
  },
  {
    id: "doc-0182",
    number: "DOC-2026-0182",
    title: "Proposal Redesain Kemasan",
    kind: "Proposal",
    client: "Pasar Digital",
    status: "Ditandatangani",
    updated: "24 Nov 2026",
    version: "versi 2.0",
    pages: 6,
    owner: "Sari",
    createdAt: "18 Nov 2026",
    signedAt: "24 Nov 2026",
    signer: { name: "Laras Ayu", role: "Head of Growth", email: "laras@pasardigital.id" },
    history: [{ at: "24 Nov · 15.40", label: "Ditandatangani klien", by: "Laras Ayu", tone: "green" }],
  },
  {
    id: "doc-0181",
    number: "DOC-2026-0181",
    title: "Berita Acara Serah Terima",
    kind: "Berita acara",
    client: "Rumah Kopi",
    status: "Draf",
    updated: "23 Nov 2026",
    version: "versi 0.3",
    pages: 2,
    owner: "Bagas",
    createdAt: "23 Nov 2026",
    history: [{ at: "23 Nov · 09.05", label: "Draf pertama", by: "Bagas", tone: "gray" }],
  },
];

export const taskColumns: { status: TaskStatus; title: string }[] = [
  { status: "todo", title: "To Do" },
  { status: "progress", title: "Progress" },
  { status: "done", title: "Selesai" },
];

export function getClient(id: string) {
  return clients.find((c) => c.id === id);
}

export function getInvoice(id: string) {
  return invoices.find((c) => c.id === id);
}

export function getTask(id: string) {
  return tasks.find((c) => c.id === id);
}

export function getDoc(id: string) {
  return docs.find((c) => c.id === id);
}

export function priorityTone(priority: Priority): Tone {
  return priority === "Tinggi" ? "red" : priority === "Sedang" ? "amber" : "gray";
}

export function invoiceTone(status: InvoiceStatus): Tone {
  switch (status) {
    case "Lunas":
      return "green";
    case "Jatuh tempo":
      return "red";
    case "Sebagian":
      return "blue";
    case "Dibatalkan":
      return "gray";
    default:
      return "amber";
  }
}

export function docTone(status: DocStatus): Tone {
  switch (status) {
    case "Ditandatangani":
      return "green";
    case "Menunggu":
      return "amber";
    case "Kedaluwarsa":
      return "red";
    default:
      return "gray";
  }
}

export function idr(value: number): string {
  return `Rp ${new Intl.NumberFormat("id-ID").format(value)}`;
}

export function idrShort(value: number): string {
  if (value >= 1_000_000_000) return `Rp ${(value / 1_000_000_000).toFixed(1).replace(".", ",")} M`;
  if (value >= 1_000_000) return `Rp ${(value / 1_000_000).toFixed(1).replace(".", ",")} jt`;
  if (value >= 1_000) return `Rp ${(value / 1_000).toFixed(0)} rb`;
  return `Rp ${value}`;
}

export const clientGroups = [
  { label: "Semua", value: clients.length },
  { label: "Aktif", value: clients.filter((c) => c.status === "Aktif").length },
  { label: "Prospek", value: clients.filter((c) => c.status === "Prospek").length },
  { label: "Tidak aktif", value: clients.filter((c) => c.status === "Tidak aktif").length },
];

export const activities = [
  { title: "Invoice INV-2026-0148 dibayar lunas", meta: "Nusantara Studio · 2 jam lalu", tone: "green" as Tone },
  { title: "Tugas “Review desain kemasan” dipindah ke Progress", meta: "Pasar Digital · 4 jam lalu", tone: "blue" as Tone },
  { title: "Proposal Redesain Kemasan ditandatangani klien", meta: "Pasar Digital · kemarin", tone: "green" as Tone },
  { title: "Klien baru: Studio Cahaya ditambahkan", meta: "Andi · 3 hari lalu", tone: "violet" as Tone },
  { title: "Invoice INV-2026-0147 jatuh tempo", meta: "Karya Arsitek · hari ini", tone: "red" as Tone },
];

export const invoiceStatusBreakdown = [
  { label: "Lunas", tone: "green" as Tone, count: 21, value: 428_500_000 },
  { label: "Terkirim", tone: "blue" as Tone, count: 14, value: 196_400_000 },
  { label: "Sebagian", tone: "amber" as Tone, count: 6, value: 84_500_000 },
  { label: "Jatuh tempo", tone: "red" as Tone, count: 3, value: 12_400_000 },
  { label: "Draft", tone: "gray" as Tone, count: 12, value: 54_300_000 },
];

export const revenue = [
  { month: "Jun", current: 32, prior: 24 },
  { month: "Jul", current: 38, prior: 29 },
  { month: "Agu", current: 35, prior: 31 },
  { month: "Sep", current: 44, prior: 33 },
  { month: "Okt", current: 48, prior: 36 },
  { month: "Nov", current: 52, prior: 41 },
];

export function taskStatusLabel(status: TaskStatus): string {
  return status === "done" ? "Selesai" : status === "progress" ? "Progress" : "To Do";
}

export function taskTone(status: TaskStatus): Tone {
  return status === "done" ? "green" : status === "progress" ? "blue" : "gray";
}

export function getClientInvoices(clientId: string) {
  return invoices.filter((invoice) => invoice.clientId === clientId);
}

export function getClientTasks(clientId: string) {
  return tasks.filter((task) => task.clientId === clientId);
}
