import { PLANS } from "@/components/landing/content";
import { PlanCard } from "@/components/landing/ui/PlanCard";
import { Section } from "@/components/landing/ui/Section";
import { SectionHeading } from "@/components/landing/ui/SectionHeading";

/** Two plans, one workspace. */
export function Pricing() {
  return (
    <Section id="harga" className="flex flex-col gap-10">
      <SectionHeading
        eyebrow="HARGA"
        title="Satu langganan per workspace."
        lede="Uji coba 14 hari tanpa kartu kredit. Paket dibatasi jumlah pengguna, bukan jumlah klien atau invoice."
        className="gap-3.5"
      />
      <div className="grid gap-5 lg:grid-cols-2">
        {PLANS.map((plan) => (
          <PlanCard
            key={plan.name}
            name={plan.name}
            who={plan.who}
            badge={"badge" in plan ? plan.badge : undefined}
            features={plan.features}
            cta={plan.cta}
            highlight={plan.highlight}
          />
        ))}
      </div>
    </Section>
  );
}
