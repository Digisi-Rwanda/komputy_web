"use client";
import { SectionError } from "@/components/app/screens/admin/Section";

export default function Error({ reset }: { reset: () => void }) {
  return <SectionError reset={reset} />;
}
