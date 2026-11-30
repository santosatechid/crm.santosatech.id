"use client";

import { useState } from "react";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { btnPrimary, fieldCls } from "@/components/crm/primitives";

/** Invites a member by email; the invite email goes out through Resend. */
export function InviteDialog() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Member");
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/workspace/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role }),
      });
      const body = await res.json();
      if (!res.ok || !body.success) {
        toast.error(body.message ?? "Gagal mengirim undangan.");
        return;
      }
      toast.success(`Undangan dikirim ke ${email}.`);
      setOpen(false);
      setEmail("");
      setRole("Member");
    } catch {
      toast.error("Gagal terhubung ke server.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={btnPrimary}>
        <UserPlus className="size-3.5" />
        Undang anggota
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="crm sm:max-w-[380px]">
          <DialogHeader>
            <DialogTitle>Undang anggota baru</DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-3">
            <label className="block">
              <span className="mb-1 block text-[11px] font-medium text-white/60">Email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nama@kantor.id"
                className={fieldCls}
                required
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-medium text-white/60">Peran</span>
              <select value={role} onChange={(event) => setRole(event.target.value)} className={fieldCls}>
                <option value="Member">Member</option>
                <option value="Admin">Admin</option>
                <option value="Owner">Owner</option>
              </select>
            </label>
            <p className="text-[10px] leading-relaxed text-white/35">
              Email berisi tautan penerimaan. Sebelum bergabung, calon anggota harus
              memverifikasi emailnya dengan kode OTP.
            </p>
            <button type="submit" disabled={busy} className={btnPrimary}>
              {busy ? <Loader2 className="size-3.5 animate-spin" /> : null}
              Kirim undangan
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
