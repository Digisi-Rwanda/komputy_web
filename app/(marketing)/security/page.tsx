import type { Metadata } from "next";
import { SecurityHero, Principles, Controls, AiContracts, DataResidency, ComplianceDisclosure, SecurityCta } from "@/components/security/SecuritySections";

export const metadata: Metadata = {
  title: "Security · Komputy",
  description: "How Komputy keeps your numbers isolated, encrypted and logged: controls, AI use, subprocessors, compliance status and responsible disclosure.",
};

export default function SecurityPage() {
  return (
    <>
      <SecurityHero />
      <Principles />
      <Controls />
      <AiContracts />
      <DataResidency />
      <ComplianceDisclosure />
      <SecurityCta />
    </>
  );
}
