"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";

import { Initials } from "@/components/crm/primitives";
import { crmRequest } from "@/lib/crm/client";
import { cn } from "@/lib/shadcn/utils";

type Comment = { by: string; initials: string; at: string; text: string };

/** Comment thread persisted through /api/tasks/[id]/comments. */
export function TaskComments({ taskId, initial }: { taskId: string; initial: Comment[] }) {
  const router = useRouter();
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;

    setSending(true);
    try {
      await crmRequest(`/api/tasks/${taskId}/comments`, "POST", {
        body: text,
        author: "Anda",
        initials: "AN",
      });
      setDraft("");
      toast.success("Komentar dikirim.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal mengirim komentar.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="px-4 pb-3">
      {initial.map((comment, index) => (
        <div
          key={`${comment.by}-${index}`}
          className="flex items-start gap-2.5 border-t border-white/[0.05] py-2.5 first:border-t-0"
        >
          <Initials text={comment.initials} className="size-6 rounded-full text-[8.5px]" />
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
              <span className="font-medium text-white/85">{comment.by}</span>
              <span className="text-white/25">· {comment.at}</span>
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-white/55">{comment.text}</p>
          </div>
        </div>
      ))}

      <form
        className="mt-1 flex items-center gap-2 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1.5 focus-within:border-primary/50"
        onSubmit={submit}
      >
        <Initials text="AN" className="size-5 rounded-full text-[8px]" />
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Tulis komentar…"
          aria-label="Tulis komentar"
          className="h-6 flex-1 bg-transparent text-[11px] text-white placeholder:text-white/25 outline-none"
        />
        <button
          type="submit"
          aria-label="Kirim komentar"
          disabled={sending}
          className={cn("text-white/30", draft.trim() && "text-primary")}
        >
          {sending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
        </button>
      </form>
    </div>
  );
}
