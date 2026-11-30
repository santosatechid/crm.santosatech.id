import { LandingBackground } from "@/components/landing/LandingBackground";
import { Faq } from "@/components/landing/sections/Faq";
import { FinalCta } from "@/components/landing/sections/FinalCta";
import { Footer } from "@/components/landing/sections/Footer";
import { Hero } from "@/components/landing/sections/Hero";
import { Modules } from "@/components/landing/sections/Modules";
import { Nav } from "@/components/landing/sections/Nav";
import { Pricing } from "@/components/landing/sections/Pricing";
import { Problem } from "@/components/landing/sections/Problem";
import { SignatureSection } from "@/components/landing/sections/SignatureSection";
import { Stats } from "@/components/landing/sections/Stats";
import { Workflow } from "@/components/landing/sections/Workflow";

/** The public landing page: section order only. */
export default function SantosaLanding() {
  return (
    <div className="landing relative min-h-svh">
      <LandingBackground />

      <div className="relative z-10">
        <div className="landing-canvas relative overflow-hidden">
          <Nav />
          <Hero />
        </div>

        <Stats />
        <Problem />
        <Modules />
        <SignatureSection />
        <Workflow />
        <Pricing />
        <Faq />
        <FinalCta />
        <Footer />
      </div>
    </div>
  );
}
