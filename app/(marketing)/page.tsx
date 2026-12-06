import { Hero } from "@/components/organisms/Hero";
import { Problem } from "@/components/organisms/Problem";
import { Products } from "@/components/organisms/Products";
import { AuditorFeatures } from "@/components/organisms/AuditorFeatures";
import { Proof } from "@/components/organisms/Proof";
import { CtaBand } from "@/components/organisms/CtaBand";

export default function Home() {
  return (
    <>
      <Hero />
      <Problem />
      <Products />
      <AuditorFeatures />
      <Proof />
      <CtaBand />
    </>
  );
}
