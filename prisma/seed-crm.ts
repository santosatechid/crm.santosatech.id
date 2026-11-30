/**
 * Seeds the CRM demo workspace from the fixtures in `lib/crm/data.ts`.
 * Idempotent: safe to run after every migration.
 *
 *   bun prisma/seed-crm.ts
 */
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../prisma/generated/client";
import { clients, docs, invoices, tasks } from "../lib/crm/data";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const MONTHS: Record<string, number> = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, Mei: 4, Jun: 5,
  Jul: 6, Agu: 7, Sep: 8, Okt: 9, Nov: 10, Des: 11,
};

/** "28 Nov 2026" | "Hari ini · 12.00" -> Date, falling back to now. */
function parseDate(label: string | undefined, fallbackDays = 0): Date {
  if (!label) return new Date(Date.now() + fallbackDays * 86_400_000);
  const match = label.match(/(\d{1,2})\s+([A-Za-z]{3})\w*\s+(\d{4})/);
  if (match) {
    return new Date(Number(match[3]), MONTHS[match[2]] ?? 10, Number(match[1]), 12);
  }
  if (label.startsWith("Hari ini")) return new Date();
  if (label.startsWith("Besok")) return new Date(Date.now() + 86_400_000);
  return new Date(Date.now() + fallbackDays * 86_400_000);
}

async function main() {
  const user = await prisma.user.findFirst({
    where: { clientId: { not: null } },
    select: { clientId: true },
    orderBy: { createdAt: "asc" },
  });
  const workspaceId = process.env.WORKSPACE_CLIENT_ID ?? user?.clientId;
  if (!workspaceId) {
    throw new Error("Tidak ada workspace (clientId) untuk di-seed.");
  }

  for (const customer of clients) {
    await prisma.customer.upsert({
      where: { id: customer.id },
      create: {
        id: customer.id,
        workspaceId,
        name: customer.name,
        initials: customer.initials,
        industry: customer.industry,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        status: customer.status,
        since: customer.since,
        tags: customer.tags,
      },
      update: {
        name: customer.name,
        status: customer.status,
        tags: customer.tags,
      },
    });

    const contactCount = await prisma.contact.count({ where: { customerId: customer.id } });
    if (contactCount === 0) {
      await prisma.contact.createMany({
        data: customer.contacts.map((contact) => ({
          customerId: customer.id,
          name: contact.name,
          role: contact.role,
          email: contact.email,
          phone: contact.phone,
          isPrimary: Boolean(contact.primary),
        })),
      });
    }

    const activityCount = await prisma.activity.count({ where: { customerId: customer.id } });
    if (activityCount === 0) {
      await prisma.activity.createMany({
        data: customer.notes.map((note, index) => ({
          customerId: customer.id,
          kind: "note",
          author: note.by,
          text: note.text,
          at: new Date(Date.now() - index * 86_400_000),
        })),
      });
    }
  }

  for (const invoice of invoices) {
    const dbInvoice = await prisma.invoice.upsert({
      where: { id: invoice.id },
      create: {
        id: invoice.id,
        workspaceId,
        customerId: invoice.clientId,
        number: invoice.number,
        issueDate: parseDate(invoice.issueDate, -20),
        dueDate: parseDate(invoice.dueDate, 7),
        status: invoice.status,
        note: invoice.note,
        items: invoice.items,
      },
      update: {
        status: invoice.status,
        items: invoice.items,
        dueDate: parseDate(invoice.dueDate, 7),
      },
    });

    const paymentCount = await prisma.payment.count({ where: { invoiceId: dbInvoice.id } });
    if (paymentCount === 0) {
      const payments = invoice.payments ?? (invoice.paid > 0 ? [{ date: invoice.dueDate, amount: invoice.paid, method: "Transfer BCA" }] : []);
      for (const payment of payments) {
        await prisma.payment.create({
          data: {
            invoiceId: dbInvoice.id,
            amount: payment.amount,
            method: payment.method,
            date: parseDate(payment.date, -5),
          },
        });
      }
    }
  }

  const positions: Record<string, number> = {};
  for (const task of tasks) {
    positions[task.status] = (positions[task.status] ?? 0) + 1;
    await prisma.task.upsert({
      where: { id: task.id },
      create: {
        id: task.id,
        workspaceId,
        customerId: task.clientId ?? null,
        title: task.title,
        assignee: task.assignee,
        assigneeInitials: task.assigneeInitials,
        due: task.due,
        dueDate: parseDate(task.due, positions[task.status]),
        priority: task.priority,
        status: task.status,
        position: positions[task.status],
        tags: task.tags,
        description: task.description,
      },
      update: {
        title: task.title,
        status: task.status,
        position: positions[task.status],
      },
    });
  }

  for (const doc of docs) {
    const customer = clients.find((client) => client.name === doc.client);
    await prisma.document.upsert({
      where: { id: doc.id },
      create: {
        id: doc.id,
        workspaceId,
        customerId: customer?.id ?? null,
        number: doc.number,
        title: doc.title,
        kind: doc.kind,
        status: doc.status,
        linkToken: crypto.randomUUID(),
      },
      update: { title: doc.title, status: doc.status },
    });
  }

  const counts = {
    customers: await prisma.customer.count({ where: { workspaceId } }),
    invoices: await prisma.invoice.count({ where: { workspaceId } }),
    tasks: await prisma.task.count({ where: { workspaceId } }),
    documents: await prisma.document.count({ where: { workspaceId } }),
  };
  console.log("Seed selesai:", counts);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
