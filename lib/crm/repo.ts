import "server-only";

import { prisma } from "@/services/prisma";
import {
  type Client,
  type Doc,
  type DocStatus,
  type Invoice,
  type InvoiceStatus,
  type Member,
  type Priority,
  type Task,
  type TaskStatus,
  type Tone,
} from "@/lib/crm/data";
import { formatDate, formatDay, formatRelative } from "./format";

const TASK_STATUSES = ["todo", "progress", "done"] as const;

const invoicePaid = (invoice: { items: unknown; payments: { amount: number }[] }) => {
  void invoice.items;
  return invoice.payments.reduce((sum, payment) => sum + payment.amount, 0);
};

const itemTotal = (items: unknown) => {
  if (!Array.isArray(items)) return 0;
  return (items as { qty: number; price: number }[]).reduce(
    (sum, item) => sum + item.qty * item.price,
    0,
  );
};

export async function listTasks(workspaceId: string): Promise<Task[]> {
  const rows = await prisma.task.findMany({
    where: { workspaceId },
    include: {
      customer: { select: { id: true, name: true } },
      comments: { orderBy: { createdAt: "asc" } },
    },
    orderBy: [{ status: "asc" }, { position: "asc" }],
  });

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    client: row.customer?.name ?? "Internal",
    clientId: row.customerId ?? undefined,
    assignee: row.assignee,
    assigneeInitials: row.assigneeInitials,
    due: row.due || formatDay(row.dueDate),
    priority: row.priority as Priority,
    status: (TASK_STATUSES.includes(row.status as (typeof TASK_STATUSES)[number])
      ? row.status
      : "todo") as TaskStatus,
    tags: row.tags,
    description: row.description,
    comments: row.comments.map((comment) => ({
      by: comment.author,
      initials: comment.initials,
      at: formatRelative(comment.createdAt),
      text: comment.body,
    })),
  }));
}

export async function getTaskDetail(workspaceId: string, id: string) {
  const tasks = await listTasks(workspaceId);
  return tasks.find((task) => task.id === id) ?? null;
}

export async function listInvoices(workspaceId: string): Promise<Invoice[]> {
  const rows = await prisma.invoice.findMany({
    where: { workspaceId },
    include: { customer: { select: { id: true, name: true } }, payments: true },
    orderBy: { issueDate: "desc" },
  });

  return rows.map((row) => {
    const total = itemTotal(row.items);
    const paid = invoicePaid(row);
    return {
      id: row.id,
      number: row.number,
      clientId: row.customerId,
      client: row.customer.name,
      issueDate: formatDate(row.issueDate),
      dueDate: formatDate(row.dueDate),
      status: row.status as InvoiceStatus,
      total,
      paid,
      items: (row.items as Invoice["items"]) ?? [],
      note: row.note ?? undefined,
      payments: row.payments.map((payment) => ({
        date: formatDate(payment.date),
        amount: payment.amount,
        method: payment.method,
        note: payment.note ?? undefined,
      })),
    };
  });
}

export async function getInvoiceDetail(workspaceId: string, id: string) {
  const invoices = await listInvoices(workspaceId);
  return invoices.find((invoice) => invoice.id === id) ?? null;
}

export async function listCustomers(workspaceId: string): Promise<Client[]> {
  const rows = await prisma.customer.findMany({
    where: { workspaceId },
    include: {
      contacts: { orderBy: { isPrimary: "desc" } },
      activities: { orderBy: { at: "desc" }, take: 5 },
      invoices: { include: { payments: true } },
      _count: { select: { tasks: true } },
    },
    orderBy: { name: "asc" },
  });

  return rows.map((row) => {
    const openInvoices = row.invoices.filter((invoice) => invoice.status !== "Lunas" && invoice.status !== "Dibatalkan");
    const paid = row.invoices.reduce((sum, invoice) => sum + invoicePaid(invoice), 0);
    const outstanding = openInvoices.reduce(
      (sum, invoice) => sum + itemTotal(invoice.items) - invoicePaid(invoice),
      0,
    );
    return {
      id: row.id,
      name: row.name,
      initials: row.initials,
      industry: row.industry ?? "—",
      email: row.email ?? "—",
      phone: row.phone ?? "—",
      address: row.address ?? "—",
      status: row.status as Client["status"],
      since: row.since ?? formatDate(row.createdAt),
      outstanding,
      paid,
      openInvoices: openInvoices.length,
      openTasks: row._count.tasks,
      lastActivity: formatRelative(row.activities[0]?.at),
      tags: row.tags,
      contacts: row.contacts.map((contact) => ({
        name: contact.name,
        role: contact.role ?? "—",
        email: contact.email ?? "—",
        phone: contact.phone ?? "—",
        primary: contact.isPrimary,
      })),
      notes: row.activities.map((activity) => ({
        at: formatRelative(activity.at),
        by: activity.author,
        text: activity.text,
      })),
    };
  });
}

export async function getCustomerDetail(workspaceId: string, id: string) {
  const customers = await listCustomers(workspaceId);
  return customers.find((customer) => customer.id === id) ?? null;
}

const DOC_TONES: Record<string, Tone> = {
  Ditandatangani: "green",
  Menunggu: "amber",
  Kedaluwarsa: "red",
  Draf: "gray",
};

export async function listDocuments(workspaceId: string): Promise<Doc[]> {
  const rows = await prisma.document.findMany({
    where: { workspaceId },
    include: { customer: { select: { name: true } } },
    orderBy: { updatedAt: "desc" },
  });

  return rows.map((row) => ({
    id: row.id,
    number: row.number,
    title: row.title,
    kind: row.kind as Doc["kind"],
    client: row.customer?.name ?? "Internal",
    status: row.status as DocStatus,
    updated: formatDate(row.updatedAt),
    version: "versi 1.0",
    pages: 1,
    owner: "—",
    createdAt: formatDate(row.createdAt),
    history: [
      {
        at: formatDate(row.updatedAt),
        label: `Status: ${row.status}`,
        by: "Sistem",
        tone: DOC_TONES[row.status] ?? "gray",
      },
    ],
  }));
}

export async function getDocumentDetail(workspaceId: string, id: string) {
  const rows = await listDocuments(workspaceId);
  return rows.find((doc) => doc.id === id) ?? null;
}

export async function listMembers(workspaceId: string): Promise<Member[]> {
  const rows = await prisma.userData.findMany({
    where: { clientId: workspaceId },
    include: { role: { select: { name: true } } },
    orderBy: { createdAt: "asc" },
  });

  const users = await prisma.user.findMany({
    where: { clientId: workspaceId },
    select: { id: true, name: true, email: true },
  });

  const byName = new Map(users.map((user) => [user.name, user]));

  return rows.map((row) => {
    const user = byName.get(row.name);
    return {
      id: row.id,
      name: row.name,
      initials: row.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
      email: row.email ?? user?.email ?? "—",
      role: (row.role?.name as Member["role"]) ?? "Member",
      status: row.isActive ? "Aktif" : "Nonaktif",
      lastActive: formatRelative(row.updatedAt),
      tasksDone: 0,
      invoices: 0,
      collected: 0,
    };
  });
}

export async function getWorkspaceSettings(workspaceId: string) {
  const workspace = await prisma.client.findUnique({
    where: { id: workspaceId },
    select: {
      name: true,
      slug: true,
      email: true,
      phone: true,
      address: true,
      logoUrl: true,
      signatureUrl: true,
      signerName: true,
      signerTitle: true,
      invoiceColor: true,
      bank: true,
      accountNumber: true,
      accountName: true,
      branch: true,
      invoicePrefix: true,
      taxDefault: true,
      paymentTerm: true,
      isActive: true,
    },
  });
  if (!workspace) return null;
  return {
    name: workspace.name,
    domain: `crm.santosatech.id/${workspace.slug}`,
    email: workspace.email ?? "—",
    phone: workspace.phone ?? "—",
    address: workspace.address ?? "—",
    logoUrl: workspace.logoUrl,
    signatureUrl: workspace.signatureUrl,
    signerName: workspace.signerName ?? "",
    signerTitle: workspace.signerTitle ?? "",
    invoiceColor: workspace.invoiceColor ?? "#0A84FF",
    bank: workspace.bank ?? "",
    accountNumber: workspace.accountNumber ?? "",
    accountName: workspace.accountName ?? "",
    branch: workspace.branch ?? "",
    invoicePrefix: workspace.invoicePrefix ?? "INV-{tahun}-{urut}",
    taxDefault: workspace.taxDefault ?? "11%",
    paymentTerm: workspace.paymentTerm ?? "14 hari",
    isActive: workspace.isActive,
  };
}

export async function getTasksForCalendar(workspaceId: string) {
  return prisma.task.findMany({
    where: { workspaceId, dueDate: { not: null } },
    include: { customer: { select: { name: true } } },
    orderBy: { dueDate: "asc" },
  });
}

export async function getDueInvoices(workspaceId: string) {
  return prisma.invoice.findMany({
    where: { workspaceId, status: { in: ["Terkirim", "Sebagian", "Jatuh tempo"] } },
    include: { customer: { select: { name: true } }, payments: true },
    orderBy: { dueDate: "asc" },
  });
}

/** Counters for the task screens, computed against real due dates. */
export async function taskCounts(workspaceId: string) {
  const now = new Date();
  const [total, active, done, overdue] = await Promise.all([
    prisma.task.count({ where: { workspaceId } }),
    prisma.task.count({ where: { workspaceId, status: { not: "done" } } }),
    prisma.task.count({ where: { workspaceId, status: "done" } }),
    prisma.task.count({
      where: { workspaceId, status: { not: "done" }, dueDate: { lt: now } },
    }),
  ]);
  return { total, active, done, overdue, members: 0 };
}

export async function listCustomersLite(workspaceId: string) {
  return prisma.customer.findMany({
    where: { workspaceId },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });
}

/** Public signing URL for a document, or null when no token exists. */
export async function getDocumentLink(workspaceId: string, id: string) {
  const document = await prisma.document.findFirst({
    where: { id, workspaceId },
    select: { linkToken: true },
  });
  if (!document?.linkToken) return null;
  return `${process.env.NEXT_PUBLIC_APP_URL ?? "https://crm.santosatech.id"}/sign/${document.linkToken}`;
}

/** Six-month revenue series (millions) for the report chart. */
export async function monthlyRevenue(workspaceId: string) {
  const since = new Date();
  since.setMonth(since.getMonth() - 5, 1);
  since.setHours(0, 0, 0, 0);

  const payments = await prisma.payment.findMany({
    where: { invoice: { workspaceId }, date: { gte: since } },
    select: { amount: true, date: true },
  });

  return Array.from({ length: 6 }, (_, index) => {
    const month = new Date(since);
    month.setMonth(since.getMonth() + index);
    const current = payments
      .filter((payment) => payment.date.getMonth() === month.getMonth())
      .reduce((sum, payment) => sum + payment.amount, 0);
    return {
      month: new Intl.DateTimeFormat("id-ID", { month: "short" }).format(month),
      current: Math.round(current / 1_000_000),
      prior: 0,
    };
  });
}
