import { Hero } from "@/components/organisms/Hero";
import { TrustStrip } from "@/components/organisms/TrustStrip";
import { Problem } from "@/components/organisms/Problem";
import { Products } from "@/components/organisms/Products";
import { HowItWorks } from "@/components/organisms/HowItWorks";
import { AuditorFeatures } from "@/components/organisms/AuditorFeatures";
import { Proof } from "@/components/organisms/Proof";
import { Comparison } from "@/components/organisms/Comparison";
import { Testimonials } from "@/components/organisms/Testimonials";
import { Security } from "@/components/organisms/Security";
import { CtaBand } from "@/components/organisms/CtaBand";

export default function Home() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <Problem />
      <Products />
      <HowItWorks />
      <AuditorFeatures />
      <Proof />
      <Comparison />
      <Testimonials />
      <Security />
      <CtaBand />
    </>
  );
}
