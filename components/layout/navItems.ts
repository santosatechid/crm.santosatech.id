import {
  CalendarDays,
  FileText,
  LayoutDashboard,
  ReceiptText,
  Settings,
  TrendingUp,
  Users,
  ListChecks,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  /** Longer than `/dashboard`; matched as a prefix for the active state. */
  match?: string;
};

export const mainNav: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Klien", href: "/dashboard/clients", icon: Users },
  { label: "Invoice", href: "/dashboard/invoices", icon: ReceiptText },
  { label: "Tugas", href: "/dashboard/tasks", icon: ListChecks },
  { label: "Dokumen", href: "/dashboard/documents", icon: FileText },
  { label: "Kalender", href: "/dashboard/calendar", icon: CalendarDays },
];

export const otherNav: NavItem[] = [
  { label: "Laporan", href: "/dashboard/reports", icon: TrendingUp },
  { label: "Pengaturan", href: "/dashboard/settings", icon: Settings },
];

export const allNav = [...mainNav, ...otherNav];

export const taskTabs = [
  { label: "Papan", href: "/dashboard/tasks" },
  { label: "Daftar", href: "/dashboard/tasks/list" },
  { label: "Saya", href: "/dashboard/tasks/mine" },
  { label: "Scrum", href: "/dashboard/tasks/scrum" },
];

/** Topbar labels. The longest matching prefix wins. */
export const pageLabels: { prefix: string; label: string }[] = [
  { prefix: "/dashboard/invoices/board", label: "Invoice · Papan" },
  { prefix: "/dashboard/invoices/new", label: "Buat invoice" },
  { prefix: "/dashboard/invoices", label: "Invoice" },
  { prefix: "/dashboard/clients", label: "Klien" },
  { prefix: "/dashboard/tasks/papan", label: "Tugas · Papan" },
  { prefix: "/dashboard/tasks/list", label: "Tugas · Daftar" },
  { prefix: "/dashboard/tasks/mine", label: "Tugas saya" },
  { prefix: "/dashboard/tasks/scrum", label: "Tugas · Scrum" },
  { prefix: "/dashboard/tasks", label: "Tugas" },
  { prefix: "/dashboard/documents/feature-requests", label: "Dokumen · Permintaan fitur" },
  { prefix: "/dashboard/documents/perjanjian", label: "Dokumen · Legalitas" },
  { prefix: "/dashboard/documents", label: "Dokumen" },
  { prefix: "/dashboard/calendar", label: "Kalender" },
  { prefix: "/dashboard/reports", label: "Laporan" },
  { prefix: "/dashboard/settings/office-profile", label: "Pengaturan · Profil kantor" },
  { prefix: "/dashboard/settings", label: "Pengaturan" },
  { prefix: "/dashboard/members", label: "Dashboard member" },
  { prefix: "/dashboard", label: "Dashboard" },
];
