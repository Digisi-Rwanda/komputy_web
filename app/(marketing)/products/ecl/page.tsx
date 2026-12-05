import type { Metadata } from "next";
import { ProductPage } from "@/components/product/ProductPage";
import { EclMethodology, EclScreen, eclPanels, eclReports } from "@/components/product/EclUi";
import { ecl } from "@/lib/content/products/ecl";

export const metadata: Metadata = {
  title: "IFRS 9 ECL software | Komputy",
  description: "Expected credit loss, computed and explained: staging, PD, LGD and EAD, scenarios and overlays, with an audit trail your auditors can follow.",
};

export default function EclPage() {
  return <ProductPage p={ecl} crumb="ECL · IFRS 9" screen={<EclScreen />} special={<EclMethodology />} panels={eclPanels} reports={eclReports} />;
}
