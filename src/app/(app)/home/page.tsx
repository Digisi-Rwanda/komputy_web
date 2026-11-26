import { redirect } from "next/navigation";

// The signed in landing page is the Product Hub; old links (/home, /home?welcome=1) keep working.
export default async function HomeRedirect({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = new URLSearchParams(Object.entries(await searchParams).flatMap(([k, v]) => (v === undefined ? [] : [[k, String(v)]]))).toString();
  redirect(q ? `/hub?${q}` : "/hub");
}
