"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { GlassField, glassControlClass } from "@/components/ui/glassField";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/types";
import { useCreateClient } from "@/hooks/clients/useClients";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Single-step workspace setup: name, contact, address. */
export function OnboardingForm({
  defaultName,
  defaultEmail,
}: {
  defaultName: string;
  defaultEmail: string;
}) {
  const router = useRouter();
  const createClient = useCreateClient();
  const [form, setForm] = useState({
    name: defaultName ? `${defaultName}'s Workspace` : "",
    email: defaultEmail,
    phone: "",
    address: "",
  });
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const update = (patch: Partial<typeof form>) => {
    setForm((current) => ({ ...current, ...patch }));
    setErrors({});
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const nextErrors: { name?: string; email?: string } = {};
    if (form.name.trim().length < 2) {
      nextErrors.name = "Nama workspace minimal 2 karakter.";
    }
    if (form.email.trim() && !EMAIL_PATTERN.test(form.email.trim())) {
      nextErrors.email = "Format email belum benar.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    try {
      await createClient.mutateAsync({
        name: form.name.trim(),
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        address: form.address.trim() || undefined,
      });
      toast.success("Workspace berhasil dibuat.");
      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <GlassField
        id="client-name"
        label="Nama workspace"
        hint="Nama ini muncul di invoice dan halaman tanda tangan klien."
        error={errors.name}
      >
        <input
          id="client-name"
          value={form.name}
          onChange={(event) => update({ name: event.target.value })}
          placeholder="PT Contoh Indonesia"
          autoFocus
          className={glassControlClass}
        />
      </GlassField>

      <GlassField id="client-email" label="Email kantor" error={errors.email}>
        <input
          id="client-email"
          type="email"
          value={form.email}
          onChange={(event) => update({ email: event.target.value })}
          placeholder="halo@kantor.id"
          className={glassControlClass}
        />
      </GlassField>

      <div className="grid gap-4 sm:grid-cols-2">
        <GlassField id="client-phone" label="Telepon" optional>
          <input
            id="client-phone"
            value={form.phone}
            onChange={(event) => update({ phone: event.target.value })}
            placeholder="08xxxxxxxxxx"
            className={glassControlClass}
          />
        </GlassField>
        <GlassField id="client-address" label="Kota" optional>
          <input
            id="client-address"
            value={form.address}
            onChange={(event) => update({ address: event.target.value })}
            placeholder="Jakarta Selatan"
            className={glassControlClass}
          />
        </GlassField>
      </div>

      <Button
        type="submit"
        disabled={createClient.isPending}
        className="mt-2 h-12 w-full rounded-full bg-[#0A84FF] text-[15px] font-semibold text-white shadow-[0_10px_30px_rgba(10,132,255,0.35),inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-[#2B95FF]"
      >
        {createClient.isPending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Membuat workspace…
          </>
        ) : (
          <>
            Buat workspace
            <ArrowRight className="size-4" />
          </>
        )}
      </Button>
    </form>
  );
}
