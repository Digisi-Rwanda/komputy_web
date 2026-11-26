import type { Metadata } from "next";
import { Reports } from "@/components/komputy/ecl-run/reports";
import { PageShell } from "@/components/komputy/shared/page-shell";

export const metadata: Metadata = { title: "Reports" };

// Reports and exports (R13/R14).
export default function ReportsPage() {
  return (
    <PageShell title="Reports" description="Disclosure ready packs per signed off run." breadcrumbs={[{ name: "Expected Credit Loss", href: "/ecl" }, { name: "Reports" }]}>
      <Reports />
    </PageShell>
  );
}
