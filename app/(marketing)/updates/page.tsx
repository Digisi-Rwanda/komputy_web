import { Suspense } from "react";
import type { Metadata } from "next";
import { PageIntro } from "@/components/organisms/PageIntro";
import { Hl } from "@/components/atoms/Hl";
import { UpdatesIndex, UpdatesIndexFromQuery } from "@/components/updates/UpdatesIndex";

export const metadata: Metadata = {
  title: "Updates",
  description: "Product releases, methodology notes and regulation changes from Komputy, as they happen.",
};

export default function UpdatesPage() {
  return (
    <>
      <PageIntro eyebrow="Updates" title={<>What&apos;s new in <Hl>Komputy.</Hl></>} intro="Product releases, methodology notes and regulation changes, as they happen." />
      <section aria-label="All updates" className="relative border-b border-line">
        <Suspense fallback={<UpdatesIndex />}>
          <UpdatesIndexFromQuery />
        </Suspense>
      </section>
    </>
  );
}
