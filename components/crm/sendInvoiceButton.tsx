"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";

import { btnGhost } from "@/components/crm/primitives";
import { crmRequest } from "@/lib/crm/client";
import { cn } from "@/lib/shadcn/utils";

/** Emails the invoice through Resend and refreshes the detail page. */
export function SendInvoiceButton({
  invoiceId,
  label = "Kirim invoice",
}: {
  invoiceId: string;
  label?: string;
}) {
  const router = useRouter();
  const [sending, setSending] = useState(false);

  const send = async () => {
    setSending(true);
    try {
      const result = await crmRequest<{ sentTo: string }>(`/api/invoices/${invoiceId}/send`, "POST");
      toast.success(`Invoice dikirim ke ${result.sentTo}.`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal mengirim invoice.");
    } finally {
      setSending(false);
    }
  };

  return (
    <button type="button" onClick={send} disabled={sending} className={cn(btnGhost, "gap-1.5")}>
      {sending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
      {label}
    </button>
  );
}
