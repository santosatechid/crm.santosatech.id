import {
  BadgeCheck,
  Columns3,
  ListChecks,
  ReceiptText,
  UserPlus,
  Users,
} from "lucide-react";

/** All landing copy in one place so sections stay presentation-only. */

export const NAV_LINKS = [
  { label: "Fitur", href: "#modul" },
  { label: "Alur kerja", href: "#alur-kerja" },
  { label: "Harga", href: "#harga" },
  { label: "FAQ", href: "#faq" },
];

export const STATS = [
  { value: "2 menit", label: "Median membuat invoice" },
  { value: "< 15 menit", label: "Onboarding tanpa pelatihan" },
  { value: "Tanpa akun", label: "Klien menandatangani via link" },
  { value: "99,5%", label: "Target ketersediaan layanan" },
];

export const PROBLEMS = [
  {
    title: "Data klien tersebar di banyak spreadsheet",
    detail: "Tidak ada versi yang benar-benar mutakhir.",
  },
  {
    title: "Invoice dibuat manual dari template Word",
    detail: "Sulit tahu mana yang sudah dibayar atau lewat jatuh tempo.",
  },
  {
    title: "Tugas tim tercecer di chat",
    detail: "Tidak jelas siapa mengerjakan apa dan kapan tenggatnya.",
  },
  {
    title: "Persetujuan lewat cetak, scan, kirim balik",
    detail: "Lambat, dan dokumen mudah hilang.",
  },
];

export const GAINS = [
  {
    title: "Satu catatan klien, kontak, dan timeline",
    detail: "Semua interaksi tercatat dengan tanggal dan penulisnya.",
  },
  {
    title: "Status invoice otomatis",
    detail: "Draft, terkirim, sebagian, lunas, jatuh tempo — tanpa hitung manual.",
  },
  {
    title: "Papan Kanban dan Tugas Saya",
    detail: "Tiap anggota tim tahu prioritas hari ini tanpa bertanya di chat.",
  },
  {
    title: "Klien menandatangani dari satu link",
    detail: "Tanpa akun, tanpa login, dengan bukti audit di baliknya.",
  },
];

export const MODULES = [
  {
    id: "crm",
    icon: Users,
    tag: "CRM",
    title: "Klien & kontak",
    desc: "Satu halaman detail klien: info perusahaan, banyak kontak PIC, catatan dan timeline interaksi, tugas serta invoice terkait, dan total tagihan yang belum dibayar.",
  },
  {
    id: "invoice",
    icon: ReceiptText,
    tag: "INVOICING",
    title: "Invoice & pembayaran",
    desc: "Nomor otomatis (INV-2026-0001), pajak dan diskon yang dapat diatur, PDF berlogo kantor, kirim lewat email, serta pencatatan pembayaran sebagian.",
  },
  {
    id: "tugas",
    icon: Columns3,
    tag: "TUGAS",
    title: "Task management",
    desc: "Tenggat, prioritas, penanggung jawab, dan komentar. Dua tampilan — daftar dan papan Kanban — plus Tugas Saya yang selalu urut berdasarkan tenggat.",
  },
];

export const SIGN_STEPS = [
  {
    step: "01",
    title: "Buat link dari invoice terkirim",
    detail: "Hanya satu link aktif per invoice. Token 256-bit disimpan sebagai hash.",
  },
  {
    step: "02",
    title: "Klien membuka tanpa login",
    detail: "Halaman publik hanya menampilkan invoice tersebut, tidak diindeks mesin pencari.",
  },
  {
    step: "03",
    title: "Tanda tangan & PDF final",
    detail: "Nama, waktu, IP, dan hash dokumen tercatat sebagai bukti audit.",
  },
];

export const WORKFLOW = [
  {
    step: "01",
    icon: UserPlus,
    title: "Klien",
    desc: "Tambah klien dan kontak PIC. Tandai sebagai prospek, aktif, atau tidak aktif.",
  },
  {
    step: "02",
    icon: ListChecks,
    title: "Pekerjaan",
    desc: "Buat tugas, tautkan ke klien, tetapkan penanggung jawab dan tenggat.",
  },
  {
    step: "03",
    icon: ReceiptText,
    title: "Tagihan",
    desc: "Buat invoice dari tugas atau dari halaman klien, lalu kirim dan minta tanda tangan.",
  },
  {
    step: "04",
    icon: BadgeCheck,
    title: "Pembayaran",
    desc: "Catat pembayaran penuh atau sebagian — status Lunas berubah otomatis.",
  },
];

export const PLANS = [
  {
    name: "Paket Kecil",
    who: "Kantor 3–5 orang",
    features: [
      "CRM: klien, kontak PIC, timeline",
      "Invoice, PDF berlogo, email",
      "Tugas, Kanban, dan Tugas Saya",
      "Tanda tangan invoice via link",
      "Hingga 5 pengguna",
    ],
    cta: "Mulai uji coba",
    highlight: false,
  },
  {
    name: "Paket Tim",
    who: "Kantor 6–20 orang",
    badge: "Paling pas",
    features: [
      "Semua isi Paket Kecil",
      "Peran Owner, Admin, Member",
      "Dashboard Owner & ringkasan tim",
      "Bukti audit tanda tangan",
      "Hingga 20 pengguna",
    ],
    cta: "Gabung beta tertutup",
    highlight: true,
  },
];

export const FAQS = [
  {
    q: "Apakah Santosa software akuntansi?",
    a: "Bukan. Santosa mencatat invoice dan pembayaran, lalu menampilkan sisa tagihan. Jurnal, laporan keuangan, dan rekonsiliasi bank berada di luar cakupan MVP.",
  },
  {
    q: "Apakah klien perlu akun untuk menandatangani?",
    a: "Tidak perlu. Klien membuka satu link, memeriksa invoice, mengisi nama dan tanda tangan, mencentang pernyataan persetujuan, lalu mengunduh PDF final.",
  },
  {
    q: "Bisakah satu tugas menghasilkan beberapa invoice?",
    a: "Bisa. Setiap invoice dari tugas tersimpan sebagai draft dengan tautan ke tugas asal — cocok untuk penagihan bertahap pada proyek panjang.",
  },
  {
    q: "Bagaimana keabsahan tanda tangannya?",
    a: "Tanda tangan elektronik sederhana dengan bukti audit: waktu, IP, user-agent, dan hash dokumen. Sertifikasi PSrE direncanakan pada fase berikutnya.",
  },
  {
    q: "Bagaimana data antar kantor dipisahkan?",
    a: "Setiap tabel membawa workspace_id dan akses lintas workspace tidak dimungkinkan. Halaman tanda tangan publik hanya diakses lewat token acak yang disimpan sebagai hash.",
  },
];

export const FOOTER_COLUMNS = [
  {
    title: "Produk",
    links: [
      { label: "Fitur", href: "#modul" },
      { label: "Alur kerja", href: "#alur-kerja" },
      { label: "Harga", href: "#harga" },
      { label: "Pembaruan", href: "#" },
    ],
  },
  {
    title: "Perusahaan",
    links: [
      { label: "Tentang", href: "#" },
      { label: "Kontak", href: "mailto:halo@santosa.id" },
      { label: "Karier", href: "#" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Kebijakan privasi", href: "#" },
      { label: "Syarat layanan", href: "#" },
      { label: "UU PDP", href: "#" },
    ],
  },
];

export const CONTACT_EMAIL = "halo@santosa.id";
