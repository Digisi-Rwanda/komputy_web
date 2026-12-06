import type { Metadata } from "next";
import { AboutHero, Story, Values, Team } from "@/components/about/AboutSections";
import { CtaBand } from "@/components/organisms/CtaBand";

export const metadata: Metadata = {
  title: "About · Komputy",
  description: "Komputy is built in Kigali by IFRS and risk practitioners at FSC (Rwanda) Limited. Our mission, story, values and team.",
};

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <Story />
      <Values />
      <Team />
      <CtaBand title="Let's close the next quarter together." />
    </>
  );
}
