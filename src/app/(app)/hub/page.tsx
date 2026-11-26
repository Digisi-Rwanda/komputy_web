import type { Metadata } from "next";
import { ProductHub } from "@/components/komputy/workspace/hub/product-hub";

export const metadata: Metadata = { title: "Product Hub" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

// `?scenario=trial|new` previews other workspaces, `?welcome=1` forces the welcome modal, `?tour=1` starts the tour.
export default async function ProductHubPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  return <ProductHub scenario={one(sp.scenario)} tour={Boolean(one(sp.tour))} welcome={Boolean(one(sp.welcome))} />;
}
