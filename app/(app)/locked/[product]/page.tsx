import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SoonProduct } from "@/components/app/screens/locked/SoonProduct";
import { PRODUCTS, SOON, type SoonId } from "@/lib/app/adapters/shell";

export const generateStaticParams = () => Object.keys(SOON).map((product) => ({ product }));

export async function generateMetadata({ params }: PageProps<"/locked/[product]">): Promise<Metadata> {
  const id = (await params).product;
  return { title: `${PRODUCTS.find((p) => p.id === id)?.name ?? "Not found"} · Coming soon · Komputy`, robots: { index: false } };
}

export default async function Page({ params }: PageProps<"/locked/[product]">) {
  const id = (await params).product;
  if (!(id in SOON)) notFound();
  return <SoonProduct id={id as SoonId} />;
}
