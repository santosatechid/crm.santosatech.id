import { Resend } from "resend";

import { formatRupiah } from "@/lib/crm/format";

/**
 * Resend hanya menerima pengirim dari domain yang terverifikasi di akun ini.
 * `santosatech.id` sudah verified; subdomain `crm.` tidak, jadi jangan dipakai
 * sampai ditambahkan di resend.com/domains.
 */
const FROM = "Santosa <noreply@santosatech.id>";

export type SentInvite = { ok: true; id: string } | { ok: false; error: string };

/** Sends an auth OTP email through Resend; logs to console in local dev. */
export async function sendOtpEmail({
  to,
  otp,
  type,
}: {
  to: string;
  otp: string;
  type: string;
}): Promise<SentInvite> {
  if (!process.env.RESEND_API_KEY) {
    console.info(`[mail] OTP (${type}) untuk ${to}: ${otp}`);
    return { ok: true, id: "dev-log" };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({
    from: FROM,
    to: [to],
    subject: `Kode verifikasi Santosa: ${otp}`,
    text: `Kode verifikasi Anda untuk "${type}" adalah ${otp}. Kode berlaku 10 menit dan hanya untuk Anda.`,
  });
  if (error) {
    console.error("[mail] Resend OTP gagal:", error);
    return { ok: false, error: error.message };
  }
  return { ok: true, id: data?.id ?? "sent" };
}

/**
 * Sends the workspace invitation email through Resend. Without an API key
 * (local dev) the link is logged to the server console and reported as sent
 * so the flow can be tested end to end.
 */
export async function sendInviteEmail({
  to,
  workspaceName,
  inviteUrl,
}: {
  to: string;
  workspaceName: string;
  inviteUrl: string;
}): Promise<SentInvite> {
  if (!process.env.RESEND_API_KEY) {
    console.info(`[mail] RESEND_API_KEY kosong — tautan undangan ${workspaceName}: ${inviteUrl}`);
    return { ok: true, id: "dev-log" };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({
    from: FROM,
    to: [to],
    subject: `Undangan bergabung ke ${workspaceName}`,
    text: `Anda diundang bergabung ke workspace "${workspaceName}" di Santosa.\n\nBuka tautan ini untuk menerima undangan (diperlukan verifikasi kode OTP):\n${inviteUrl}\n\nUndangan berlaku 7 hari.`,
  });
  if (error) {
    console.error("[mail] Resend gagal:", error);
    return { ok: false, error: error.message };
  }
  return { ok: true, id: data?.id ?? "sent" };
}

/** Sends the invoice email to the billing contact with its public link. */
export async function sendInvoiceEmail({
  to,
  customerName,
  workspaceName,
  number,
  total,
  dueDate,
  url,
}: {
  to: string;
  customerName: string;
  workspaceName: string;
  number: string;
  total: number;
  dueDate: string;
  url: string;
}): Promise<SentInvite> {
  const amount = formatRupiah(total);

  if (!process.env.RESEND_API_KEY) {
    console.info(`[mail] RESEND_API_KEY kosong — invoice ${number} untuk ${to}: ${url}`);
    return { ok: true, id: "dev-log" };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({
    from: FROM,
    to: [to],
    subject: `Invoice ${number} dari ${workspaceName}`,
    text: `Halo ${customerName},\n\nInvoice ${number} sebesar ${amount} sudah diterbitkan ${workspaceName}. Jatuh tempo ${dueDate}.\n\nLihat dan simpan invoice sebagai PDF:\n${url}\n\nTerima kasih.`,
    html: `<p>Halo ${customerName},</p><p>Invoice <strong>${number}</strong> sebesar <strong>${amount}</strong> sudah diterbitkan ${workspaceName}. Jatuh tempo <strong>${dueDate}</strong>.</p><p><a href="${url}">Lihat dan simpan invoice sebagai PDF</a></p><p>Terima kasih.</p>`,
  });
  if (error) {
    console.error("[mail] Resend invoice gagal:", error);
    return { ok: false, error: error.message };
  }
  return { ok: true, id: data?.id ?? "sent" };
}
