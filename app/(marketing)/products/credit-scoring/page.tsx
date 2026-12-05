import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/coming-soon/ComingSoonPage";
import { comingSoon } from "@/lib/content/coming-soon";

const page = comingSoon["credit-scoring"];
export const metadata: Metadata = { title: page.title, description: page.description };

export default function Page() {
  return <ComingSoonPage page={page} />;
}
