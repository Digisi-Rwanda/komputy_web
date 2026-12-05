import { redirect } from "next/navigation";

// The breadcrumb links here; loans are listed per segment, so send people to the results overview.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  redirect(`/ecl/runs/${(await params).id}/results`);
}
