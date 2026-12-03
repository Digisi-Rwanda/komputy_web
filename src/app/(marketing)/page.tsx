import { LandingPage } from "@/components/marketing/templates/landing-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Komputy | IFRS 9 ECL and IFRS 16 lease accounting",
  description:
    "Automate complex calculations, simplify reporting and manage key financial processes in one secure platform.",
  alternates: { canonical: "/" },
};

export default function Page() {
  return <LandingPage />;
}
