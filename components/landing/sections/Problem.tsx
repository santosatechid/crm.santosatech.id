import { GAINS, PROBLEMS } from "@/components/landing/content";
import { CompareCard } from "@/components/landing/ui/CompareCard";
import { Section } from "@/components/landing/ui/Section";
import { SectionHeading } from "@/components/landing/ui/SectionHeading";

/** Before/after comparison. */
export function Problem() {
  return (
    <Section className="flex flex-col gap-10">
      <SectionHeading
        eyebrow="MASALAHNYA"
        title="Berhenti berpindah antara Excel, WhatsApp, dan Word."
        lede="Kantor jasa kecil menjalankan operasional dengan campuran spreadsheet, chat, dan dokumen terpisah. Data klien tidak mutakhir, invoice sulit dilacak, dan tugas tim tercecer."
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <CompareCard
          title="Sebelum Santosa"
          note="4 hal yang bikin lambat"
          items={PROBLEMS}
        />
        <CompareCard
          title="Dengan Santosa"
          note="Satu siklus, satu tempat"
          items={GAINS}
          variant="highlight"
        />
      </div>
    </Section>
  );
}
