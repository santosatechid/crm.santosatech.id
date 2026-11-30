import { Suspense } from "react";

import { VerifyForm } from "@/components/entry/VerifyForm";

export const metadata = {
  title: "Verifikasi kode — Santosa",
};

export default function VerifyPage() {
  return (
    <Suspense fallback={null}>
      <VerifyForm />
    </Suspense>
  );
}
