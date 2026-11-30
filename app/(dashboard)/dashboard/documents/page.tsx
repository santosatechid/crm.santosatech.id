import Link from "next/link";
import { Plus, Upload } from "lucide-react";
import { redirect } from "next/navigation";

import { DocsTable } from "@/components/crm/docsTable";
import { PageHeader, btnGhost, btnPrimary } from "@/components/crm/primitives";
import { listDocuments } from "@/lib/crm/repo";
import { getWorkspace } from "@/lib/crm/workspace";

export const dynamic = "force-dynamic";

export default async function DocumentsPage() {
  const workspace = await getWorkspace();
  if (!workspace) redirect("/auth");

  const docs = await listDocuments(workspace.clientId);
  const waiting = docs.filter((doc) => doc.status === "Menunggu").length;
  const signed = docs.filter((doc) => doc.status === "Ditandatangani").length;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="Dokumen · Tanda tangan"
        title="Dokumen"
        description={`${docs.length} dokumen · ${waiting} menunggu tanda tangan · ${signed} ditandatangani.`}
        actions={
          <>
            <button type="button" className={btnGhost}>
              <Upload className="size-3.5" />
              Unggah dokumen
            </button>
            <Link href="/dashboard/documents/feature-requests" className={btnPrimary}>
              <Plus className="size-3.5" />
              Minta tanda tangan
            </Link>
          </>
        }
      />
      <DocsTable docs={docs} />
    </div>
  );
}
